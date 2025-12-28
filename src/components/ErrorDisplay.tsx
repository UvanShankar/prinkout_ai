import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuickPrint, QuickPrintError } from '../context/QuickPrintContext';

interface ErrorDisplayProps {
  onRetry?: () => void;
  showRetryButton?: boolean;
  compact?: boolean;
}

export function ErrorDisplay({ onRetry, showRetryButton= true, compact = false }: ErrorDisplayProps) {
  const { state, clearErrors, incrementRetryCount } = useQuickPrint();

  if (!state.error && !state.errorDetails) {
    return null;
  }

  const errorDetails = state.errorDetails;
  const isRetryable = errorDetails?.retryable !== false;
  const maxRetries = 3;
  const canRetry = state.retryCount < maxRetries && isRetryable;

  const getErrorIcon = (errorType?: string) => {
    switch (errorType) {
      case 'network':
        return 'wifi-outline';
      case 'api':
        return 'server-outline';
      case 'validation':
        return 'alert-circle-outline';
      default:
        return 'warning-outline';
    }
  };

  const getErrorColor = (errorType?: string) => {
    switch (errorType) {
      case 'network':
        return '#ff9800';
      case 'api':
        return '#f44336';
      case 'validation':
        return '#ff5722';
      default:
        return '#dc3545';
    }
  };

  const handleRetry = () => {
    if (!canRetry) {
      Alert.alert(
        'Maximum Retries Exceeded',
        'Please try again later or contact support if the problem persists.',
        [{ text: 'OK', style: 'default' }]
      );
      return;
    }

    incrementRetryCount();
    clearErrors();
    
    if (onRetry) {
      onRetry();
    }
  };

  const handleDismiss = () => {
    clearErrors();
  };

  if (compact) {
    return (
      <View style={[styles.compactContainer, { borderLeftColor: getErrorColor(errorDetails?.type) }]}>
        <Ionicons 
          name={getErrorIcon(errorDetails?.type)} 
          size={16} 
          color={getErrorColor(errorDetails?.type)} 
          style={styles.compactIcon} 
        />
        <Text style={styles.compactText}>{state.error}</Text>
        <TouchableOpacity onPress={handleDismiss} style={styles.compactDismiss}>
          <Ionicons name="close" size={16} color="#666" />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { borderColor: getErrorColor(errorDetails?.type) }]}>
      <View style={styles.header}>
        <Ionicons 
          name={getErrorIcon(errorDetails?.type)} 
          size={20} 
          color={getErrorColor(errorDetails?.type)} 
          style={styles.icon} 
        />
        <Text style={[styles.title, { color: getErrorColor(errorDetails?.type) }]}>
          {errorDetails?.type === 'network' ? 'Connection Error' :
           errorDetails?.type === 'api' ? 'Server Error' :
           errorDetails?.type === 'validation' ? 'Validation Error' :
           'Error'}
        </Text>
      </View>

      <Text style={styles.message}>{state.error}</Text>

      {state.retryCount > 0 && (
        <Text style={styles.retryInfo}>
          Retry attempt: {state.retryCount}/{maxRetries}
        </Text>
      )}

      <View style={styles.buttonContainer}>
        {showRetryButton && isRetryable && (
          <TouchableOpacity 
            style={[
              styles.retryButton, 
              !canRetry && styles.retryButtonDisabled,
              { backgroundColor: canRetry ? getErrorColor(errorDetails?.type) : '#ccc' }
            ]} 
            onPress={handleRetry}
            disabled={!canRetry}
          >
            <Text style={styles.retryButtonText}>
              {canRetry ? 'Retry' : 'Max Retries Reached'}
            </Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity style={styles.dismissButton} onPress={handleDismiss}>
          <Text style={styles.dismissButtonText}>Dismiss</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    margin: 16,
    borderLeftWidth: 4,
  },
  compactContainer: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 6,
    padding: 8,
    marginHorizontal: 16,
    marginVertical: 4,
    borderLeftWidth: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  icon: {
    marginRight: 8,
  },
  compactIcon: {
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  message: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 8,
  },
  compactText: {
    fontSize: 12,
    color: '#333',
    flex: 1,
  },
  stepInfo: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 4,
  },
  retryInfo: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  retryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    flex: 1,
  },
  retryButtonDisabled: {
    backgroundColor: '#ccc',
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  dismissButton: {
    backgroundColor: '#6c757d',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    flex: 1,
  },
  dismissButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  compactDismiss: {
    padding: 4,
  },
  debugInfo: {
    backgroundColor: '#f8f9fa',
    borderRadius: 4,
    padding: 8,
    marginTop: 12,
  },
  debugTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 4,
  },
  debugText: {
    fontSize: 11,
    color: '#6c757d',
    fontFamily: 'monospace',
  },
});