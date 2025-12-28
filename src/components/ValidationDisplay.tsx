import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ValidationError } from '../utils/validation';

interface ValidationDisplayProps {
  errors: ValidationError[];
  style?: any;
  showTitle?: boolean;
  title?: string;
}

export function ValidationDisplay({ 
  errors, 
  style, 
  showTitle = true, 
  title = 'Please fix the following errors:' 
}: ValidationDisplayProps) {
  if (!errors || errors.length === 0) {
    return null;
  }

  return (
    <View style={[styles.container, style]}>
      {showTitle && (
        <Text style={styles.title}>{title}</Text>
      )}
      {errors.map((error, index) => (
        <View key={index} style={styles.errorItem}>
          <Text style={styles.errorBullet}>•</Text>
          <Text style={styles.errorText}>{error.message}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f8d7da',
    borderColor: '#dc3545',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  title: {
    color: '#721c24',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  errorItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  errorBullet: {
    color: '#721c24',
    fontSize: 14,
    marginRight: 8,
    marginTop: 1,
  },
  errorText: {
    color: '#721c24',
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
});