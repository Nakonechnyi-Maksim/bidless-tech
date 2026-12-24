import { create } from "zustand";
import { messagesApi, type CreateMessagePayload } from "../api/message.api";
import type {
  ApiError,
  Message,
  ListMessagesParams,
} from "../interfaces/index";

interface MessageStore {
  items: Message[];
  loading: boolean;
  error: string | null;

  fetchAll: (params?: ListMessagesParams) => Promise<void>;
  fetchById: (id: number) => Promise<Message | null>;
  create: (payload: CreateMessagePayload) => Promise<Message | null>;
  update: (
    id: number,
    payload: Partial<CreateMessagePayload>,
  ) => Promise<Message | null>;
  remove: (id: number) => Promise<boolean>;
  clearError: () => void;
  reset: () => void;
}

export const useMessageStore = create<MessageStore>((set, get) => ({
  items: [],
  loading: false,
  error: null,

  async fetchAll(params) {
    set({ loading: true, error: null });
    try {
      const items = await messagesApi.list(params);
      set({ items, loading: false });
    } catch (e) {
      set({ error: (e as ApiError).message, loading: false });
    }
  },

  async fetchById(id) {
    set({ loading: true, error: null });
    try {
      const msg = await messagesApi.getById(id);
      set({ loading: false });
      return msg;
    } catch (e) {
      set({ error: (e as ApiError).message, loading: false });
      return null;
    }
  },
  async create(payload: CreateMessagePayload) {
    set({ error: null });
    try {
      const msg = await messagesApi.create(payload);
      set({ items: [...get().items, msg] });
      return msg;
    } catch (e) {
      set({ error: (e as ApiError).message });
      return null;
    }
  },

  async update(id, payload) {
    set({ error: null });
    try {
      const updated = await messagesApi.update(id, payload);
      set({
        items: get().items.map((m) => (m.id === id ? updated : m)),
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
      await messagesApi.remove(id);
      set({ items: get().items.filter((m) => m.id !== id) });
      return true;
    } catch (e) {
      set({ error: (e as ApiError).message });
      return false;
    }
  },

  clearError() {
    set({ error: null });
  },

  reset() {
    set({ items: [], loading: false, error: null });
  },
}));

/** Удобный хук для компонентов */
export const useMessages = () => {
  const {
    items,
    loading,
    error,
    fetchAll,
    create,
    update,
    remove,
    clearError,
  } = useMessageStore();

  return {
    items,
    loading,
    error,
    fetchAll,
    create,
    update,
    remove,
    clearError,
  };
};
