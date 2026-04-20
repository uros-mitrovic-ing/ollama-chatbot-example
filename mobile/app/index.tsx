import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  useColorScheme,
  Text,
  Pressable,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { MessageBubble, ChatInput, Header, Sidebar, OllamaAvatar } from '../components';
import { useChatStore, Message } from '../store/chatStore';
import { sendMessageStreaming, checkServerHealth } from '../utils/api';
import { Colors, Spacing, Typography, BorderRadius } from '../constants/theme';

export default function ChatScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  const flatListRef = useRef<FlatList>(null);

  const {
    getCurrentConversation,
    currentConversationId,
    createConversation,
    addMessage,
    updateMessage,
    setMessageStreaming,
    isLoading,
    setLoading,
    setStreaming,
    setError,
    settings,
  } = useChatStore();

  const conversation = getCurrentConversation();
  const messages = conversation?.messages || [];

  useEffect(() => {
    const checkHealth = async () => {
      const isHealthy = await checkServerHealth(settings.serverUrl);
      setServerStatus(isHealthy ? 'online' : 'offline');
    };
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, [settings.serverUrl]);

  useEffect(() => {
    if (!currentConversationId) {
      createConversation();
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length]);

  const handleSend = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return;

      if (serverStatus === 'offline') {
        Alert.alert(
          'Server Offline',
          'The chat server is not available. Please check your settings and try again.',
          [{ text: 'OK' }]
        );
        return;
      }

      addMessage({ role: 'user', content: text.trim() });

      const assistantMessageId = addMessage({
        role: 'assistant',
        content: '',
        isStreaming: true,
      });

      setLoading(true);
      setStreaming(true);

      try {
        await sendMessageStreaming(
          settings.serverUrl,
          [...messages, { id: '', role: 'user' as const, content: text.trim(), timestamp: Date.now() }],
          {
            onToken: () => {},
            onComplete: (finalText) => {
              updateMessage(assistantMessageId as unknown as string, finalText);
              setMessageStreaming(assistantMessageId as unknown as string, false);
              setLoading(false);
              setStreaming(false);
            },
            onError: (error) => {
              updateMessage(
                assistantMessageId as unknown as string,
                'Sorry, there was an error processing your request. Please try again.'
              );
              setMessageStreaming(assistantMessageId as unknown as string, false);
              setLoading(false);
              setStreaming(false);
              setError(error.message);

              if (settings.hapticFeedback) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
              }
            },
          }
        );
      } catch (error) {
        setLoading(false);
        setStreaming(false);
        setError(error instanceof Error ? error.message : 'Unknown error');
      }
    },
    [
      messages,
      isLoading,
      serverStatus,
      settings,
      addMessage,
      updateMessage,
      setMessageStreaming,
      setLoading,
      setStreaming,
      setError,
    ]
  );

  const handleMenuPress = () => {
    if (settings.hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsSidebarOpen(true);
  };

  const handleNewChat = () => {
    if (settings.hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    createConversation();
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <MessageBubble message={item} />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <OllamaAvatar size={64} />
      </View>
      <Text style={[styles.emptyTitle, { color: isDark ? Colors.textDark.primary : Colors.text.primary }]}>
        Hi! I'm Ollama
      </Text>
      <Text style={[styles.emptySubtitle, { color: isDark ? Colors.textDark.secondary : Colors.text.secondary }]}>
        How can I help you today?
      </Text>

      <View style={styles.suggestions}>
        {[
          'Explain quantum computing',
          'Write a poem about the ocean',
          'Help me debug my code',
          'Plan a weekend trip',
        ].map((suggestion, index) => (
          <Pressable
            key={index}
            onPress={() => handleSend(suggestion)}
            style={({ pressed }) => [
              styles.suggestionChip,
              {
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.08)'
                  : 'rgba(0, 0, 0, 0.05)',
              },
              pressed && styles.suggestionPressed,
            ]}
          >
            <Text
              style={[
                styles.suggestionText,
                { color: isDark ? Colors.textDark.secondary : Colors.text.secondary },
              ]}
            >
              {suggestion}
            </Text>
          </Pressable>
        ))}
      </View>

      {serverStatus === 'offline' && (
        <View style={styles.offlineWarning}>
          <Ionicons name="cloud-offline-outline" size={20} color={Colors.warning} />
          <Text style={styles.offlineText}>Server offline - Check settings</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onOpenSettings={() => {
          setIsSidebarOpen(false);
          router.push('/settings');
        }}
      />

      <Header
        onMenuPress={handleMenuPress}
        onNewChat={handleNewChat}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.chatContainer}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.messageList,
            {
              paddingTop: insets.top + 70,
              paddingBottom: Spacing.md,
            },
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyState}
        />

        <ChatInput
          onSend={handleSend}
          disabled={isLoading || serverStatus === 'offline'}
        />
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  chatContainer: {
    flex: 1,
  },
  messageList: {
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: 100,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    ...Typography.title1,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    ...Typography.body,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  suggestions: {
    width: '100%',
    gap: Spacing.sm,
  },
  suggestionChip: {
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.2)',
  },
  suggestionPressed: {
    opacity: 0.7,
  },
  suggestionText: {
    ...Typography.subheadline,
    textAlign: 'center',
  },
  offlineWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xl,
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: 'rgba(255, 149, 0, 0.15)',
    borderRadius: BorderRadius.md,
  },
  offlineText: {
    ...Typography.subheadline,
    color: Colors.warning,
  },
});
