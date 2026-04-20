import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  useColorScheme,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography } from '../constants/theme';
import { useChatStore } from '../store/chatStore';
import { OllamaAvatar } from './OllamaAvatar';

interface HeaderProps {
  onMenuPress: () => void;
  onNewChat: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onMenuPress,
  onNewChat,
}) => {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { getCurrentConversation, isStreaming, settings } = useChatStore();

  const conversation = getCurrentConversation();
  const title = conversation?.title || 'Ollama Chat';

  const handlePress = (callback: () => void) => {
    if (settings.hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    callback();
  };

  const textColor = isDark ? Colors.textDark.primary : Colors.text.primary;
  const iconColor = isDark ? Colors.textDark.secondary : Colors.text.secondary;

  const headerContent = (
    <View
      style={[
        styles.content,
        {
          borderBottomColor: isDark
            ? 'rgba(255, 255, 255, 0.1)'
            : 'rgba(0, 0, 0, 0.1)',
        },
      ]}
    >
        <Pressable
          onPress={() => handlePress(onMenuPress)}
          style={({ pressed }) => [
            styles.iconButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="menu" size={24} color={iconColor} />
        </Pressable>

        <View style={styles.titleContainer}>
          <View style={styles.logoContainer}>
            <OllamaAvatar size={32} />
          </View>
          <View style={styles.titleTextContainer}>
            <Text
              style={[styles.title, { color: textColor }]}
              numberOfLines={1}
            >
              {title}
            </Text>
            {isStreaming && (
              <Text style={styles.statusText}>Thinking...</Text>
            )}
          </View>
        </View>

        <Pressable
          onPress={() => handlePress(onNewChat)}
          style={({ pressed }) => [
            styles.iconButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="create-outline" size={24} color={iconColor} />
        </Pressable>
      </View>
  );

  if (Platform.OS === 'android') {
    const androidBg = isDark ? '#121218' : '#f5f5f7';
    return (
      <View style={[styles.container, styles.androidHeader, { paddingTop: insets.top, backgroundColor: androidBg }]}>
        {headerContent}
      </View>
    );
  }

  return (
    <BlurView
      intensity={isDark ? 50 : 80}
      tint={isDark ? 'dark' : 'light'}
      style={[styles.container, { paddingTop: insets.top }]}
    >
      {headerContent}
    </BlurView>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  androidHeader: {
    elevation: 2,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Spacing.sm,
  },
  logoContainer: {
    marginRight: Spacing.sm,
  },
  titleTextContainer: {
    alignItems: 'flex-start',
  },
  title: {
    ...Typography.headline,
    maxWidth: 180,
  },
  statusText: {
    ...Typography.caption2,
    color: Colors.primary,
  },
});
