import { create } from "zustand";
import { topicsApi } from "../api/topic.api";
import type {
  ApiError,
  Message,
  Topic,
  CreateTopicPayload,
  CreateMessagePayload,
} from "../interfaces/index";
import { emitWithAck } from "../socket/socket";

interface TopicStore {
  items: Topic[];
  loading: boolean;
  error: string | null;

  messagesByTopic: Record<number, Message[]>;
  messagesLoading: boolean;
  messagesError: string | null;

  hasMore: boolean;
  fetchHistory: (
    topicId: number,
    payload?: { beforeId?: number | null; limit?: number },
  ) => Promise<{
    messages: Message[];
    hasMore: boolean;
    beforeId: number | null;
  }>;

  updateMessage: (
    topicId: number,
    id: number,
    content: string,
  ) => Promise<Message | null>;
  removeMessage: (topicId: number, id: number) => Promise<boolean>;

  upsertTopicMessage: (topicId: number, message: Message) => void;
  updateTopicMessage: (topicId: number, message: Message) => void;
  removeTopicMessage: (topicId: number, messageId: number) => void;

  fetchAll: () => Promise<void>;
  fetchById: (id: number) => Promise<Topic | null>;
  create: (payload: CreateTopicPayload) => Promise<Topic | null>;
  update: (
    id: number,
    payload: Partial<CreateTopicPayload>,
  ) => Promise<Topic | null>;
  remove: (id: number) => Promise<boolean>;

  fetchMessages: (topicId: number) => Promise<void>;
  createMessage: (
    topicId: number,
    payload: CreateMessagePayload,
  ) => Promise<Message | null>;

  clearError: () => void;
  reset: () => void;
}

export const useTopicStore = create<TopicStore>((set, get) => ({
  items: [],
  loading: false,
  error: null,

  messagesByTopic: {},
  messagesLoading: false,
  messagesError: null,
  hasMore: true,
  async fetchHistory(topicId, payload) {
    set({ messagesError: null });

    try {
      const res = await emitWithAck<{
        messages: Message[];
        hasMore: boolean;
        beforeId: number | null;
      }>("messages:history", {
        topicId,
        beforeId: payload?.beforeId ?? null,
        limit: payload?.limit,
      });

      if (!payload?.beforeId) {
        // первая страница — заменяем список
        set({
          messagesByTopic: {
            ...get().messagesByTopic,
            [topicId]: res.messages,
          },
          hasMore: res.hasMore,
        });
      } else {
        // догрузка — добавляем старые без дублей
        const existing = get().messagesByTopic[topicId] ?? [];
        const ids = new Set(existing.map((m) => m.id));
        const fresh = res.messages.filter((m) => !ids.has(m.id));

        set({
          messagesByTopic: {
            ...get().messagesByTopic,
            [topicId]: [...fresh, ...existing].sort((a, b) => a.id - b.id),
          },
          hasMore: res.hasMore,
        });
      }

      return res;
    } catch (e) {
      set({ messagesError: (e as Error).message });
      return { messages: [], hasMore: false, beforeId: null };
    }
  },
  upsertTopicMessage(topicId, message) {
    const current = get().messagesByTopic[topicId] ?? [];

    const exists = current.some((m) => m.id === message.id);

    set({
      messagesByTopic: {
        ...get().messagesByTopic,
        [topicId]: (exists
          ? current.map((m) => (m.id === message.id ? message : m))
          : [...current, message]
        ).sort((a, b) => a.id - b.id),
      },
    });
  },

  updateTopicMessage(topicId, message) {
    const current = get().messagesByTopic[topicId] ?? [];

    set({
      messagesByTopic: {
        ...get().messagesByTopic,
        [topicId]: current.map((m) => (m.id === message.id ? message : m)),
      },
    });
  },

  removeTopicMessage(topicId, messageId) {
    const current = get().messagesByTopic[topicId] ?? [];

    set({
      messagesByTopic: {
        ...get().messagesByTopic,
        [topicId]: current.filter((m) => m.id !== messageId),
      },
    });
  },

  async updateMessage(topicId, id, content) {
    set({ messagesError: null });
    try {
      const updated = await emitWithAck<Message>("message:update", {
        id,
        content: content.trim(),
      });

      get().updateTopicMessage(topicId, updated);
      return updated;
    } catch (e) {
      set({ messagesError: (e as Error).message });
      return null;
    }
  },

  async removeMessage(topicId, id) {
    set({ messagesError: null });
    try {
      await emitWithAck<{ id: number }>("message:delete", { id });
      get().removeTopicMessage(topicId, id);
      return true;
    } catch (e) {
      set({ messagesError: (e as Error).message });
      return false;
    }
  },

  async fetchAll() {
    set({ loading: true, error: null });
    try {
      const items = await topicsApi.list();
      set({ items, loading: false });
    } catch (e) {
      set({ error: (e as ApiError).message, loading: false });
    }
  },

  async fetchById(id) {
    set({ loading: true, error: null });
    try {
      const topic = await topicsApi.getById(id);
      set({
        items: get().items.some((t) => t.id === id)
          ? get().items.map((t) => (t.id === id ? topic : t))
          : [...get().items, topic],
        loading: false,
      });
      return topic;
    } catch (e) {
      set({ error: (e as ApiError).message, loading: false });
      return null;
    }
  },

  async create(payload) {
    set({ error: null });
    try {
      const topic = await topicsApi.create(payload);
      set({ items: [topic, ...get().items] });
      return topic;
    } catch (e) {
      set({ error: (e as ApiError).message });
      return null;
    }
  },

  async update(id, payload) {
    set({ error: null });
    try {
      const updated = await topicsApi.update(id, payload);
      set({ items: get().items.map((t) => (t.id === id ? updated : t)) });
      return updated;
    } catch (e) {
      set({ error: (e as ApiError).message });
      return null;
    }
  },

  async remove(id) {
    set({ error: null });
    try {
      await topicsApi.remove(id);
      set({ items: get().items.filter((t) => t.id !== id) });
      return true;
    } catch (e) {
      set({ error: (e as ApiError).message });
      return false;
    }
  },

  async fetchMessages(topicId) {
    set({ messagesLoading: true, messagesError: null });
    try {
      const list = await topicsApi.listMessages(topicId);
      list.sort((a, b) => a.id - b.id);
      set({
        messagesByTopic: { ...get().messagesByTopic, [topicId]: list },
        messagesLoading: false,
      });
    } catch (e) {
      set({ messagesError: (e as ApiError).message, messagesLoading: false });
    }
  },

  async createMessage(topicId, payload) {
    set({ messagesError: null });

    try {
      const msg = await emitWithAck<Message>("message:send", {
        content: payload.content,
        topicId,
      });

      get().upsertTopicMessage(topicId, msg);
      return msg;
    } catch (e) {
      set({ messagesError: (e as Error).message });
      return null;
    }
  },

  clearError() {
    set({ error: null, messagesError: null });
  },

  reset() {
    set({
      hasMore: true,
      items: [],
      loading: false,
      error: null,
      messagesByTopic: {},
      messagesLoading: false,
      messagesError: null,
    });
  },
}));

/** Удобный хук для списка топиков */
export const useTopics = () => {
  const {
    items,
    loading,
    error,
    fetchAll,
    fetchById,
    create,
    update,
    remove,
    clearError,
  } = useTopicStore();
  return {
    items,
    loading,
    error,
    fetchAll,
    fetchById,
    create,
    update,
    remove,
    clearError,
  };
};

const EMPTY_MESSAGES: Message[] = [];

export const useTopicMessages = (topicId: number) => {
  const messages = useTopicStore(
    (s) => s.messagesByTopic[topicId] ?? EMPTY_MESSAGES,
  );
  const messagesLoading = useTopicStore((s) => s.messagesLoading);
  const messagesError = useTopicStore((s) => s.messagesError);
  const hasMore = useTopicStore((s) => s.hasMore);
  const fetchHistory = useTopicStore((s) => s.fetchHistory);
  const fetchMessages = useTopicStore((s) => s.fetchMessages);
  const createMessage = useTopicStore((s) => s.createMessage);
  const updateMessage = useTopicStore((s) => s.updateMessage);
  const removeMessage = useTopicStore((s) => s.removeMessage);

  return {
    messages,
    messagesLoading,
    messagesError,
    hasMore,
    fetchMessages,
    fetchHistory,
    createMessage,
    updateMessage,
    removeMessage,
  };
};
