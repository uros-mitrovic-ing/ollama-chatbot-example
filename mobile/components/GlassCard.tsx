import React from 'react';
import { StyleSheet, View, ViewStyle, useColorScheme, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, BorderRadius, Shadows } from '../constants/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: 'light' | 'medium' | 'dark' | 'ultraDark';
  borderRadius?: number;
  withGradient?: boolean;
  withBorder?: boolean;
  withShadow?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  intensity = 'medium',
  borderRadius = BorderRadius.lg,
  withGradient = true,
  withBorder = true,
  withShadow = true,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Android: Use solid, clean backgrounds
  if (Platform.OS === 'android') {
    const androidBg = isDark ? '#1e1e24' : '#ffffff';
    const androidBorder = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';

    return (
      <View
        style={[
          styles.androidCard,
          {
            backgroundColor: androidBg,
            borderRadius,
            borderWidth: withBorder ? 1 : 0,
            borderColor: androidBorder,
          },
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  // iOS: Use blur + glassmorphism
  const glassColors = isDark ? Colors.glassDark : Colors.glass;
  const backgroundColor = glassColors[intensity];
  const gradientColors = isDark
    ? Colors.gradients.glassDark
    : Colors.gradients.glass;

  return (
    <View
      style={[
        styles.container,
        { borderRadius },
        withShadow && Shadows.medium,
        style,
      ]}
    >
      <BlurView
        intensity={isDark ? 40 : 60}
        tint={isDark ? 'dark' : 'light'}
        style={[styles.blur, { borderRadius }]}
      >
        <View
          style={[
            styles.content,
            {
              backgroundColor,
              borderRadius,
              borderWidth: withBorder ? 1 : 0,
              borderColor: isDark
                ? 'rgba(255, 255, 255, 0.1)'
                : 'rgba(255, 255, 255, 0.5)',
            },
          ]}
        >
          {withGradient && (
            <LinearGradient
              colors={gradientColors as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[StyleSheet.absoluteFill, { borderRadius }]}
            />
          )}
          {children}
        </View>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  blur: {
    overflow: 'hidden',
  },
  content: {
    overflow: 'hidden',
  },
  androidCard: {
    overflow: 'hidden',
  },
});
