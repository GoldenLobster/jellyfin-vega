import React, {useState} from 'react';
import {Pressable, StyleSheet, Text, ViewStyle} from 'react-native';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  hasTVPreferredFocus?: boolean;
  style?: ViewStyle;
};

export const PrimaryButton = ({label, onPress, hasTVPreferredFocus, style}: PrimaryButtonProps) => {
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      hasTVPreferredFocus={hasTVPreferredFocus}
      onBlur={() => setFocused(false)}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      style={({pressed}) => [
        styles.button,
        focused ? styles.buttonFocused : undefined,
        pressed ? styles.buttonPressed : undefined,
        style,
      ]}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: 64,
    minWidth: 160,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 18,
    backgroundColor: '#1d2a3a',
    borderWidth: 1,
    borderColor: '#304357',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonFocused: {
    backgroundColor: '#26394f',
    borderColor: '#f6c945',
  },
  buttonPressed: {
    transform: [{scale: 0.98}],
  },
  label: {
    color: '#f5f7fa',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
