import { create } from "zustand";
import { messagesApi, type CreateMessagePayload } from "../api/message.api";
import { emitWithAck } from "../socket/socket";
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

  upsert: (message: Message) => void;
  applyUpdate: (message: Message) => void;
  removeLocal: (id: number) => void;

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
      set({
        error: (e as ApiError).message,
        loading: false,
      });
    }
  },

  async fetchById(id) {
    set({ loading: true, error: null });

    try {
      const msg = await messagesApi.getById(id);
      set({ loading: false });
      return msg;
    } catch (e) {
      set({
        error: (e as ApiError).message,
        loading: false,
      });
      return null;
    }
  },

  async create(payload) {
    set({ error: null });

    try {
      const msg = await emitWithAck<Message>("message:send", {
        content: payload.content,
        topicId: null,
      });

      get().upsert(msg);
      return msg;
    } catch (e) {
      set({ error: (e as Error).message });
      return null;
    }
  },

  async update(id, payload) {
    set({ error: null });

    try {
      if (!payload.content?.trim()) {
        throw new Error("Текст сообщения не может быть пустым");
      }

      const updated = await emitWithAck<Message>("message:update", {
        id,
        content: payload.content,
      });

      get().applyUpdate(updated);
      return updated;
    } catch (e) {
      set({ error: (e as Error).message });
      return null;
    }
  },

  async remove(id) {
    set({ error: null });

    try {
      await emitWithAck<{ id: number }>("message:delete", { id });
      get().removeLocal(id);
      return true;
    } catch (e) {
      set({ error: (e as Error).message });
      return false;
    }
  },

  upsert(message) {
    const items = get().items;
    const exists = items.some((m) => m.id === message.id);

    set({
      items: exists
        ? items.map((m) => (m.id === message.id ? message : m))
        : [...items, message].sort((a, b) => a.id - b.id),
    });
  },

  applyUpdate(message) {
    set({
      items: get().items.map((m) => (m.id === message.id ? message : m)),
    });
  },

  removeLocal(id) {
    set({
      items: get().items.filter((m) => m.id !== id),
    });
  },

  clearError() {
    set({ error: null });
  },

  reset() {
    set({ items: [], loading: false, error: null });
  },
}));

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
