import { create } from "zustand";
import { usersApi, type CreateUserPayload } from "../api/user.api";
import { authApi, type LoginPayload } from "../api/auth.api";
import { chatSocket, connectChatSocket } from "../socket/socket";
import type { ApiError, User } from "../interfaces/index";

interface UserStore {
  items: User[];
  loading: boolean;
  error: string | null;

  current: User | null;
  authLoading: boolean;
  authError: string | null;
  initialized: boolean;

  fetchAll: () => Promise<void>;
  fetchById: (id: number) => Promise<User | null>;
  create: (payload: CreateUserPayload) => Promise<User | null>;
  update: (
    id: number,
    payload: Partial<CreateUserPayload>,
  ) => Promise<User | null>;
  remove: (id: number) => Promise<boolean>;

  auth: (payload: LoginPayload) => Promise<User | null>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;

  clearError: () => void;
  reset: () => void;
}

export const useUserStore = create<UserStore>((set, get) => ({
  items: [],
  loading: false,
  error: null,

  current: null,
  authLoading: false,
  authError: null,
  initialized: false,

  async fetchAll() {
    set({ loading: true, error: null });
    try {
      const items = await usersApi.list();
      set({ items, loading: false });
    } catch (e) {
      set({ error: (e as ApiError).message, loading: false });
    }
  },

  async fetchById(id) {
    set({ loading: true, error: null });
    try {
      const user = await usersApi.getById(id);
      set({ loading: false });
      return user;
    } catch (e) {
      set({ error: (e as ApiError).message, loading: false });
      return null;
    }
  },

  async create(payload) {
    set({ authError: null });
    try {
      const user = await authApi.create(payload);
      set({ items: [user, ...get().items] });
      return user;
    } catch (e) {
      set({ authError: (e as ApiError).message });
      return null;
    }
  },

  async update(id, payload) {
    set({ error: null });
    try {
      const updated = await usersApi.update(id, payload);
      set({
        items: get().items.map((u) => (u.id === id ? updated : u)),
        current: get().current?.id === id ? updated : get().current,
      });
      return updated;
    } catch (e) {
      set({ error: (e as ApiError).message });
      return null;
    }
  },

  async remove(id) {
    set({ error: null });
    try {
      await usersApi.remove(id);
      set({ items: get().items.filter((u) => u.id !== id) });
      return true;
    } catch (e) {
      set({ error: (e as ApiError).message });
      return false;
    }
  },

  async auth(payload) {
    set({ authLoading: true, authError: null });
    try {
      const { user } = await authApi.login(payload);
      set({ current: user, authLoading: false });

      // переподключаем сокет с новой кукой
      chatSocket.disconnect();
      await connectChatSocket();

      return user;
    } catch (e) {
      set({ authError: (e as ApiError).message, authLoading: false });
      return null;
    }
  },

  async logout() {
    try {
      await authApi.logout();
    } finally {
      chatSocket.disconnect();
      set({ current: null, authError: null });
    }
  },

  async restoreSession() {
    set({ authLoading: true });
    try {
      const { user } = await authApi.me();
      set({ current: user, authLoading: false, initialized: true });
      // сокет подключится при монтировании страниц (MainChat/TopicPage)
    } catch {
      set({ current: null, authLoading: false, initialized: true });
    }
  },

  clearError() {
    set({ error: null, authError: null });
  },

  reset() {
    chatSocket.disconnect();
    set({
      items: [],
      loading: false,
      error: null,
      current: null,
      authLoading: false,
      authError: null,
      initialized: false,
    });
  },
}));

export const useUsers = () => {
  const { items, loading, error, fetchAll, create, update, remove } =
    useUserStore();
  return { items, loading, error, fetchAll, create, update, remove };
};

export const useAuth = () => {
  const {
    current,
    authLoading,
    authError,
    initialized,
    auth,
    logout,
    restoreSession,
    clearError,
  } = useUserStore();
  return {
    current,
    authLoading,
    authError,
    initialized,
    auth,
    logout,
    restoreSession,
    clearError,
  };
};
