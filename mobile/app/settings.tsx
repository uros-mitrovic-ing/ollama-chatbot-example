import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TextInput,
  Switch,
  Pressable,
  useColorScheme,
  Alert,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { GlassCard } from '../components';
import { useChatStore } from '../store/chatStore';
import { checkServerHealth } from '../utils/api';
import { Colors, BorderRadius, Spacing, Typography } from '../constants/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { settings, updateSettings, conversations } = useChatStore();
  const [serverUrl, setServerUrl] = useState(settings.serverUrl);
  const [isTestingConnection, setIsTestingConnection] = useState(false);

  const textColor = isDark ? Colors.textDark.primary : Colors.text.primary;
  const secondaryText = isDark ? Colors.textDark.secondary : Colors.text.secondary;
  const tertiaryText = isDark ? Colors.textDark.tertiary : Colors.text.tertiary;
  const inputBg = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)';

  const handleClose = () => {
    if (settings.hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
  };

  const handleSaveServerUrl = () => {
    updateSettings({ serverUrl });
    if (settings.hapticFeedback) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const handleTestConnection = async () => {
    setIsTestingConnection(true);
    const isHealthy = await checkServerHealth(serverUrl);
    setIsTestingConnection(false);

    if (settings.hapticFeedback) {
      Haptics.notificationAsync(
        isHealthy
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Error
      );
    }

    Alert.alert(
      isHealthy ? 'Connection Successful' : 'Connection Failed',
      isHealthy
        ? 'The server is online and responding.'
        : 'Could not connect to the server. Please check the URL and ensure the server is running.',
      [{ text: 'OK' }]
    );
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Clear All Conversations',
      'This will permanently delete all conversation history. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            // Clear all conversations
            conversations.forEach((conv) => {
              useChatStore.getState().deleteConversation(conv.id);
            });
            if (settings.hapticFeedback) {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
          },
        },
      ]
    );
  };

  const headerBg = Platform.OS === 'android'
    ? (isDark ? '#121218' : '#f5f5f7')
    : undefined;

  const renderHeader = () => {
    const headerContent = (
      <View
        style={[
          styles.headerContent,
          {
            borderBottomColor: isDark
              ? 'rgba(255, 255, 255, 0.1)'
              : 'rgba(0, 0, 0, 0.1)',
          },
        ]}
      >
        <Text style={[styles.headerTitle, { color: textColor }]}>Settings</Text>
        <Pressable
          onPress={handleClose}
          style={({ pressed }) => [
            styles.closeButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Ionicons name="close" size={24} color={secondaryText} />
        </Pressable>
      </View>
    );

    if (Platform.OS === 'android') {
      return (
        <View style={[styles.header, { backgroundColor: headerBg }]}>
          {headerContent}
        </View>
      );
    }

    return (
      <BlurView
        intensity={isDark ? 50 : 80}
        tint={isDark ? 'dark' : 'light'}
        style={styles.header}
      >
        {headerContent}
      </BlurView>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {renderHeader()}

      <ScrollView
        style={styles.content}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Server Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: secondaryText }]}>
            Server Configuration
          </Text>
          <GlassCard style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: textColor }]}>Server URL</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={[
                    styles.input,
                    { backgroundColor: inputBg, color: textColor },
                  ]}
                  value={serverUrl}
                  onChangeText={setServerUrl}
                  placeholder="http://localhost:3001"
                  placeholderTextColor={tertiaryText}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                />
              </View>
              <View style={styles.buttonRow}>
                <Pressable
                  onPress={handleTestConnection}
                  disabled={isTestingConnection}
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <Text style={[styles.secondaryButtonText, { color: Colors.primary }]}>
                    {isTestingConnection ? 'Testing...' : 'Test Connection'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleSaveServerUrl}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <LinearGradient
                    colors={Colors.gradients.primary as [string, string]}
                    style={styles.primaryButtonGradient}
                  >
                    <Text style={styles.primaryButtonText}>Save</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </View>
          </GlassCard>
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: secondaryText }]}>
            Preferences
          </Text>
          <GlassCard style={styles.card}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingLabel, { color: textColor }]}>
                  Haptic Feedback
                </Text>
                <Text style={[styles.settingHint, { color: tertiaryText }]}>
                  Feel vibrations for interactions
                </Text>
              </View>
              <Switch
                value={settings.hapticFeedback}
                onValueChange={(value) => updateSettings({ hapticFeedback: value })}
                trackColor={{ false: '#767577', true: Colors.primary }}
                thumbColor="#fff"
              />
            </View>

          </GlassCard>
        </View>

        {/* Data */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: secondaryText }]}>
            Data
          </Text>
          <GlassCard style={styles.card}>
            <Pressable
              onPress={handleClearHistory}
              style={({ pressed }) => [
                styles.dangerButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Ionicons name="trash-outline" size={20} color={Colors.error} />
              <Text style={styles.dangerButtonText}>Clear All Conversations</Text>
            </Pressable>
          </GlassCard>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: secondaryText }]}>
            About
          </Text>
          <GlassCard style={styles.card}>
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, { color: secondaryText }]}>
                Version
              </Text>
              <Text style={[styles.aboutValue, { color: textColor }]}>
                1.0.0
              </Text>
            </View>
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, { color: secondaryText }]}>
                Powered by
              </Text>
              <Text style={[styles.aboutValue, { color: textColor }]}>
                Ollama
              </Text>
            </View>
          </GlassCard>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    ...Typography.headline,
  },
  closeButton: {
    position: 'absolute',
    right: Spacing.md,
    padding: Spacing.sm,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  content: {
    flex: 1,
    marginTop: 60,
  },
  contentContainer: {
    padding: Spacing.lg,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.caption1,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
    marginLeft: Spacing.sm,
  },
  card: {
    padding: Spacing.md,
  },
  inputGroup: {
    gap: Spacing.sm,
  },
  label: {
    ...Typography.subheadline,
    fontWeight: '500',
  },
  inputRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    ...Typography.body,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  primaryButton: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  primaryButtonGradient: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  primaryButtonText: {
    ...Typography.subheadline,
    fontWeight: '600',
    color: 'white',
  },
  secondaryButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  secondaryButtonText: {
    ...Typography.subheadline,
    fontWeight: '500',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  settingInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  settingLabel: {
    ...Typography.body,
  },
  settingHint: {
    ...Typography.caption1,
    marginTop: 2,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm + 2,
    gap: Spacing.sm,
  },
  dangerButtonText: {
    ...Typography.body,
    color: Colors.error,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  aboutLabel: {
    ...Typography.body,
  },
  aboutValue: {
    ...Typography.body,
    fontWeight: '500',
  },
});
