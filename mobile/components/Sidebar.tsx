import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView,
  useColorScheme,
  Dimensions,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../constants/theme';
import { useChatStore, Conversation } from '../store/chatStore';
import { OllamaAvatar } from './OllamaAvatar';

const { width } = Dimensions.get('window');
const SIDEBAR_WIDTH = width * 0.8;

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  onOpenSettings,
}) => {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const {
    conversations,
    currentConversationId,
    setCurrentConversation,
    createConversation,
    deleteConversation,
    settings,
  } = useChatStore();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: withSpring(isOpen ? 0 : -SIDEBAR_WIDTH, {
          damping: 20,
          stiffness: 150,
        }),
      },
    ],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: withSpring(isOpen ? 1 : 0, { damping: 20 }),
    pointerEvents: isOpen ? 'auto' : 'none',
  }));

  const handleSelectConversation = (id: string) => {
    if (settings.hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCurrentConversation(id);
    onClose();
  };

  const handleNewChat = () => {
    if (settings.hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    createConversation();
    onClose();
  };

  const handleDelete = (id: string) => {
    if (settings.hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    deleteConversation(id);
  };

  const textColor = isDark ? Colors.textDark.primary : Colors.text.primary;
  const secondaryText = isDark ? Colors.textDark.secondary : Colors.text.secondary;

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
  };

  // Group conversations by date
  const groupedConversations = conversations.reduce((groups, conv) => {
    const dateKey = formatDate(conv.updatedAt);
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(conv);
    return groups;
  }, {} as Record<string, Conversation[]>);

  return (
    <>
      {/* Overlay */}
      <Animated.View style={[styles.overlay, overlayStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      {/* Sidebar */}
      <Animated.View style={[styles.container, animatedStyle]}>
        {Platform.OS === 'ios' && (
          <BlurView
            intensity={isDark ? 60 : 80}
            tint={isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        )}

        <View
          style={[
            styles.content,
            {
              paddingTop: insets.top + Spacing.md,
              backgroundColor: Platform.OS === 'android'
                ? (isDark ? '#1e1e24' : '#ffffff')
                : (isDark ? 'rgba(20, 20, 25, 0.9)' : 'rgba(255, 255, 255, 0.9)'),
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <OllamaAvatar size={40} />
            <Text style={[styles.headerTitle, { color: textColor }]}>
              Ollama Chat
            </Text>
          </View>

          {/* New Chat Button */}
          <Pressable
            onPress={handleNewChat}
            style={({ pressed }) => [
              styles.newChatButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <LinearGradient
              colors={Colors.gradients.primary as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.newChatGradient}
            >
              <Ionicons name="add" size={20} color="white" />
              <Text style={styles.newChatText}>New Chat</Text>
            </LinearGradient>
          </Pressable>

          {/* Conversations List */}
          <ScrollView
            style={styles.conversationsList}
            showsVerticalScrollIndicator={false}
          >
            {Object.entries(groupedConversations).map(([date, convs]) => (
              <View key={date} style={styles.dateGroup}>
                <Text style={[styles.dateHeader, { color: secondaryText }]}>
                  {date}
                </Text>
                {convs.map((conv) => (
                  <ConversationItem
                    key={conv.id}
                    conversation={conv}
                    isActive={conv.id === currentConversationId}
                    onSelect={() => handleSelectConversation(conv.id)}
                    onDelete={() => handleDelete(conv.id)}
                    isDark={isDark}
                  />
                ))}
              </View>
            ))}

            {conversations.length === 0 && (
              <View style={styles.emptyState}>
                <Ionicons
                  name="chatbubbles-outline"
                  size={48}
                  color={secondaryText}
                />
                <Text style={[styles.emptyText, { color: secondaryText }]}>
                  No conversations yet
                </Text>
                <Text style={[styles.emptySubtext, { color: secondaryText }]}>
                  Start a new chat to begin
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Footer */}
          <View
            style={[
              styles.footer,
              {
                paddingBottom: insets.bottom + Spacing.md,
                borderTopColor: isDark
                  ? 'rgba(255, 255, 255, 0.1)'
                  : 'rgba(0, 0, 0, 0.1)',
              },
            ]}
          >
            <Pressable
              onPress={onOpenSettings}
              style={({ pressed }) => [
                styles.footerButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Ionicons name="settings-outline" size={22} color={secondaryText} />
              <Text style={[styles.footerButtonText, { color: textColor }]}>
                Settings
              </Text>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </>
  );
};

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
  isDark: boolean;
}

const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  isActive,
  onSelect,
  onDelete,
  isDark,
}) => {
  const textColor = isDark ? Colors.textDark.primary : Colors.text.primary;
  const secondaryText = isDark ? Colors.textDark.secondary : Colors.text.secondary;

  const lastMessage = conversation.messages[conversation.messages.length - 1];
  const preview = lastMessage?.content.slice(0, 50) || 'No messages';

  return (
    <Pressable
      onPress={onSelect}
      onLongPress={onDelete}
      style={({ pressed }) => [
        styles.conversationItem,
        isActive && [
          styles.conversationItemActive,
          {
            backgroundColor: isDark
              ? 'rgba(0, 122, 255, 0.2)'
              : 'rgba(0, 122, 255, 0.1)',
          },
        ],
        pressed && styles.buttonPressed,
      ]}
    >
      <View style={styles.conversationIcon}>
        <Ionicons
          name="chatbubble-outline"
          size={18}
          color={isActive ? Colors.primary : secondaryText}
        />
      </View>
      <View style={styles.conversationContent}>
        <Text
          style={[
            styles.conversationTitle,
            { color: textColor },
            isActive && styles.conversationTitleActive,
          ]}
          numberOfLines={1}
        >
          {conversation.title}
        </Text>
        <Text
          style={[styles.conversationPreview, { color: secondaryText }]}
          numberOfLines={1}
        >
          {preview}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 998,
  },
  container: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: SIDEBAR_WIDTH,
    zIndex: 999,
    ...Shadows.large,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  headerTitle: {
    marginLeft: Spacing.md,
    ...Typography.title2,
  },
  newChatButton: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  newChatGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm + 2,
    gap: Spacing.sm,
  },
  newChatText: {
    ...Typography.headline,
    color: 'white',
  },
  buttonPressed: {
    opacity: 0.7,
  },
  conversationsList: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  dateGroup: {
    marginBottom: Spacing.md,
  },
  dateHeader: {
    ...Typography.caption1,
    fontWeight: '600',
    paddingHorizontal: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  conversationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xs,
  },
  conversationItemActive: {
    borderRadius: BorderRadius.md,
  },
  conversationIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  conversationContent: {
    flex: 1,
  },
  conversationTitle: {
    ...Typography.subheadline,
    fontWeight: '500',
    marginBottom: 2,
  },
  conversationTitleActive: {
    fontWeight: '600',
    color: Colors.primary,
  },
  conversationPreview: {
    ...Typography.caption1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyText: {
    ...Typography.headline,
    marginTop: Spacing.md,
  },
  emptySubtext: {
    ...Typography.caption1,
    marginTop: Spacing.xs,
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    gap: Spacing.md,
  },
  footerButtonText: {
    ...Typography.body,
  },
});
