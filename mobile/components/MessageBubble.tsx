import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  useColorScheme,
  Animated,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, BorderRadius, Spacing, Typography } from '../constants/theme';
import { Message } from '../store/chatStore';
import { OllamaAvatar } from './OllamaAvatar';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const isUser = message.role === 'user';

  // Typing animation for assistant messages
  const [displayedContent, setDisplayedContent] = useState(isUser ? message.content : '');
  const [isTyping, setIsTyping] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const animatedContentRef = useRef('');

  useEffect(() => {
    if (isUser) {
      setDisplayedContent(message.content);
      return;
    }

    // Check if content changed (new response arrived)
    if (message.content && message.content !== animatedContentRef.current) {
      const fullContent = message.content;
      animatedContentRef.current = fullContent;

      // Clear any existing animation
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Animate the new content
      setIsTyping(true);
      let currentIndex = 0;
      const chunkSize = 4;
      const delay = 12;

      const typeNext = () => {
        currentIndex = Math.min(currentIndex + chunkSize, fullContent.length);
        setDisplayedContent(fullContent.slice(0, currentIndex));

        if (currentIndex < fullContent.length) {
          timeoutRef.current = setTimeout(typeNext, delay);
        } else {
          setIsTyping(false);
          timeoutRef.current = null;
        }
      };

      typeNext();
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [message.content, isUser]);

  const textColor = isUser
    ? Colors.text.inverse
    : isDark
    ? Colors.textDark.primary
    : Colors.text.primary;

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isUser) {
    return (
      <View style={[styles.container, styles.userContainer]}>
        <LinearGradient
          colors={Colors.bubble.userGradient as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.bubble, styles.userBubble]}
        >
          <Text style={[styles.messageText, { color: textColor }]}>
            {message.content}
          </Text>
          <Text style={[styles.timestamp, styles.userTimestamp]}>
            {formatTime(message.timestamp)}
          </Text>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={[styles.container, styles.assistantContainer]}>
      <View style={styles.avatarContainer}>
        <OllamaAvatar size={28} />
      </View>
      <BlurView
        intensity={isDark ? 30 : 50}
        tint={isDark ? 'dark' : 'light'}
        style={[styles.bubble, styles.assistantBubble]}
      >
        <View
          style={[
            styles.assistantBubbleInner,
            {
              backgroundColor: isDark
                ? Colors.bubble.assistantDark
                : Colors.bubble.assistant,
            },
          ]}
        >
          {(message.isStreaming || isTyping) && !displayedContent && (
            <View style={styles.streamingIndicator}>
              <StreamingDots />
            </View>
          )}
          <Text style={[styles.messageText, { color: textColor }]}>
            {displayedContent}
          </Text>
          <Text
            style={[
              styles.timestamp,
              { color: isDark ? Colors.textDark.tertiary : Colors.text.tertiary },
            ]}
          >
            {formatTime(message.timestamp)}
          </Text>
        </View>
      </BlurView>
    </View>
  );
};

const StreamingDots: React.FC = () => {
  const dot1 = React.useRef(new Animated.Value(0)).current;
  const dot2 = React.useRef(new Animated.Value(0)).current;
  const dot3 = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const animateDot = (dot: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    animateDot(dot1, 0);
    animateDot(dot2, 150);
    animateDot(dot3, 300);
  }, []);

  const dotStyle = (animation: Animated.Value) => ({
    opacity: animation.interpolate({
      inputRange: [0, 1],
      outputRange: [0.3, 1],
    }),
    transform: [
      {
        scale: animation.interpolate({
          inputRange: [0, 1],
          outputRange: [0.8, 1.2],
        }),
      },
    ],
  });

  return (
    <View style={styles.dotsContainer}>
      <Animated.View style={[styles.dot, dotStyle(dot1)]} />
      <Animated.View style={[styles.dot, dotStyle(dot2)]} />
      <Animated.View style={[styles.dot, dotStyle(dot3)]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    maxWidth: '85%',
  },
  userContainer: {
    alignSelf: 'flex-end',
  },
  assistantContainer: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  avatarContainer: {
    marginRight: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  bubble: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  userBubble: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderBottomRightRadius: BorderRadius.sm,
  },
  assistantBubble: {
    borderBottomLeftRadius: BorderRadius.sm,
  },
  assistantBubbleInner: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: BorderRadius.lg,
    borderBottomLeftRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  messageText: {
    ...Typography.body,
    lineHeight: 22,
  },
  timestamp: {
    ...Typography.caption2,
    marginTop: Spacing.xs,
    textAlign: 'right',
  },
  userTimestamp: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  streamingIndicator: {
    marginBottom: Spacing.xs,
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
    marginHorizontal: 2,
  },
});
