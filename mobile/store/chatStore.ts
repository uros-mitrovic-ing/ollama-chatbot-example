import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface Settings {
  serverUrl: string;
  hapticFeedback: boolean;
}

interface ChatStore {
  conversations: Conversation[];
  currentConversationId: string | null;
  isLoading: boolean;
  isStreaming: boolean;
  error: string | null;
  settings: Settings;

  createConversation: () => string;
  deleteConversation: (id: string) => void;
  setCurrentConversation: (id: string | null) => void;
  getCurrentConversation: () => Conversation | null;

  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => string;
  updateMessage: (messageId: string, content: string) => void;
  setMessageStreaming: (messageId: string, isStreaming: boolean) => void;

  setLoading: (loading: boolean) => void;
  setStreaming: (streaming: boolean) => void;
  setError: (error: string | null) => void;
  updateSettings: (settings: Partial<Settings>) => void;
}

const DEFAULT_SETTINGS: Settings = {
  serverUrl: 'http://10.0.2.2:3001',
  hapticFeedback: true,
};

function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      conversations: [],
      currentConversationId: null,
      isLoading: false,
      isStreaming: false,
      error: null,
      settings: DEFAULT_SETTINGS,

      createConversation: () => {
        const id = generateId();
        const conversation: Conversation = {
          id,
          title: 'New Chat',
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        set((state) => ({
          conversations: [conversation, ...state.conversations],
          currentConversationId: id,
        }));

        return id;
      },

      deleteConversation: (id) => {
        set((state) => {
          const filtered = state.conversations.filter((c) => c.id !== id);
          const nextId = state.currentConversationId === id
            ? filtered[0]?.id ?? null
            : state.currentConversationId;

          return { conversations: filtered, currentConversationId: nextId };
        });
      },

      setCurrentConversation: (id) => set({ currentConversationId: id }),

      getCurrentConversation: () => {
        const { conversations, currentConversationId } = get();
        return conversations.find((c) => c.id === currentConversationId) ?? null;
      },

      addMessage: (message) => {
        const id = generateId();
        const newMessage: Message = { ...message, id, timestamp: Date.now() };

        set((state) => {
          const conversation = state.conversations.find(
            (c) => c.id === state.currentConversationId
          );
          if (!conversation) return state;

          const isFirstUserMessage =
            conversation.title === 'New Chat' &&
            message.role === 'user' &&
            conversation.messages.length === 0;

          const title = isFirstUserMessage
            ? message.content.slice(0, 30) + (message.content.length > 30 ? '...' : '')
            : conversation.title;

          return {
            conversations: state.conversations.map((c) =>
              c.id === state.currentConversationId
                ? { ...c, title, messages: [...c.messages, newMessage], updatedAt: Date.now() }
                : c
            ),
          };
        });

        return id;
      },

      updateMessage: (messageId, content) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === state.currentConversationId
              ? {
                  ...c,
                  messages: c.messages.map((m) => (m.id === messageId ? { ...m, content } : m)),
                  updatedAt: Date.now(),
                }
              : c
          ),
        }));
      },

      setMessageStreaming: (messageId, isStreaming) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === state.currentConversationId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === messageId ? { ...m, isStreaming } : m
                  ),
                }
              : c
          ),
        }));
      },

      setLoading: (isLoading) => set({ isLoading }),
      setStreaming: (isStreaming) => set({ isStreaming }),
      setError: (error) => set({ error }),

      updateSettings: (newSettings) => {
        set((state) => ({ settings: { ...state.settings, ...newSettings } }));
      },
    }),
    {
      name: 'ollama-chat-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        conversations: state.conversations,
        currentConversationId: state.currentConversationId,
        settings: state.settings,
      }),
    }
  )
);
