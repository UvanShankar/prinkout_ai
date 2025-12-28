import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';

interface LoadingButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  loadingText?: string;
  variant?: 'primary' | 'secondary' | 'success' | 'danger';
}

export function LoadingButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  style,
  textStyle,
  loadingText,
  variant = 'primary'
}: LoadingButtonProps) {
  const isDisabled = loading || disabled;
  
  const getButtonStyle = () => {
    const baseStyle = [styles.button, style];
    
    if (isDisabled) {
      baseStyle.push(styles.disabled);
    } else {
      switch (variant) {
        case 'primary':
          baseStyle.push(styles.primary);
          break;
        case 'secondary':
          baseStyle.push(styles.secondary);
          break;
        case 'success':
          baseStyle.push(styles.success);
          break;
        case 'danger':
          baseStyle.push(styles.danger);
          break;
      }
    }
    
    return baseStyle;
  };

  const getTextStyle = () => {
    const baseStyle = [styles.text, textStyle];
    
    if (isDisabled) {
      baseStyle.push(styles.disabledText);
    } else {
      switch (variant) {
        case 'primary':
          baseStyle.push(styles.primaryText);
          break;
        case 'secondary':
          baseStyle.push(styles.secondaryText);
          break;
        case 'success':
          baseStyle.push(styles.successText);
          break;
        case 'danger':
          baseStyle.push(styles.dangerText);
          break;
      }
    }
    
    return baseStyle;
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {loading && (
        <ActivityIndicator 
          size="small" 
          color={variant === 'secondary' ? '#333' : '#fff'} 
          style={styles.spinner}
        />
      )}
      <Text style={getTextStyle()}>
        {loading && loadingText ? loadingText : title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    minHeight: 48,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  spinner: {
    marginRight: 8,
  },
  
  // Variant styles
  primary: {
    backgroundColor: '#007bff',
  },
  primaryText: {
    color: '#fff',
  },
  
  secondary: {
    backgroundColor: '#6c757d',
    borderWidth: 1,
    borderColor: '#6c757d',
  },
  secondaryText: {
    color: '#fff',
  },
  
  success: {
    backgroundColor: '#28a745',
  },
  successText: {
    color: '#fff',
  },
  
  danger: {
    backgroundColor: '#dc3545',
  },
  dangerText: {
    color: '#fff',
  },
  
  // Disabled styles
  disabled: {
    backgroundColor: '#e9ecef',
    borderColor: '#e9ecef',
  },
  disabledText: {
    color: '#6c757d',
  },
});