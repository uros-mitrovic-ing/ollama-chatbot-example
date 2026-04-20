import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/theme';

interface OllamaAvatarProps {
  size?: number;
}

export const OllamaAvatar: React.FC<OllamaAvatarProps> = ({ size = 28 }) => {
  const fontSize = size * 0.65;

  return (
    <LinearGradient
      colors={Colors.gradients.ollama as [string, string]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, { width: size, height: size, borderRadius: size / 3 }]}
    >
      <Text style={[styles.emoji, { fontSize }]}>🦙</Text>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    textAlign: 'center',
  },
});
