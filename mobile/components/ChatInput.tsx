import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  Pressable,
  useColorScheme,
  Keyboard,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors, BorderRadius, Spacing, Typography } from '../constants/theme';
import { useChatStore } from '../store/chatStore';

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSend,
  disabled = false,
}) => {
  const [text, setText] = useState('');
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { settings } = useChatStore();

  const handleSend = () => {
    if (text.trim() && !disabled) {
      if (settings.hapticFeedback) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      onSend(text.trim());
      setText('');
      Keyboard.dismiss();
    }
  };

  const inputBgColor = isDark
    ? 'rgba(255, 255, 255, 0.08)'
    : 'rgba(0, 0, 0, 0.05)';

  const textColor = isDark ? Colors.textDark.primary : Colors.text.primary;
  const placeholderColor = isDark
    ? Colors.textDark.tertiary
    : Colors.text.tertiary;

  const canSend = text.trim().length > 0;

  return (
    <BlurView
      intensity={isDark ? 50 : 80}
      tint={isDark ? 'dark' : 'light'}
      style={styles.container}
    >
      <View
        style={[
          styles.innerContainer,
          {
            backgroundColor: isDark
              ? 'rgba(30, 30, 35, 0.8)'
              : 'rgba(255, 255, 255, 0.8)',
            borderColor: isDark
              ? 'rgba(255, 255, 255, 0.1)'
              : 'rgba(0, 0, 0, 0.1)',
          },
        ]}
      >
        <View style={[styles.inputContainer, { backgroundColor: inputBgColor }]}>
          <TextInput
            style={[styles.input, { color: textColor }]}
            placeholder="Message Ollama..."
            placeholderTextColor={placeholderColor}
            value={text}
            onChangeText={setText}
            multiline
            maxLength={10000}
            editable={!disabled}
          />
        </View>

        <Pressable
          onPress={handleSend}
          disabled={!canSend || disabled}
          style={({ pressed }) => [
            styles.sendButton,
            pressed && styles.buttonPressed,
          ]}
        >
          {canSend && !disabled ? (
            <LinearGradient
              colors={Colors.bubble.userGradient as [string, string]}
              style={styles.sendButtonGradient}
            >
              <Ionicons name="arrow-up" size={20} color="white" />
            </LinearGradient>
          ) : (
            <View
              style={[
                styles.sendButtonInner,
                {
                  backgroundColor: isDark
                    ? 'rgba(255, 255, 255, 0.1)'
                    : 'rgba(0, 0, 0, 0.05)',
                },
              ]}
            >
              <Ionicons
                name="arrow-up"
                size={20}
                color={isDark ? Colors.textDark.tertiary : Colors.text.tertiary}
              />
            </View>
          )}
        </Pressable>
      </View>
    </BlurView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  innerContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing.xs,
  },
  inputContainer: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    marginRight: Spacing.xs,
  },
  input: {
    ...Typography.body,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    maxHeight: 120,
    minHeight: 40,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
  },
  sendButtonGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  buttonPressed: {
    opacity: 0.7,
  },
});
