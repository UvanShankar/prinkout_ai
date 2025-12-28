import { Alert } from 'react-native';

export interface ErrorInfo {
  type: 'network' | 'api' | 'validation' | 'unknown';
  message: string;
  code?: string;
  retryable: boolean;
}

/**
 * Analyzes an error and returns structured error information
 */
export function analyzeError(error: any): ErrorInfo {
  if (!error) {
    return {
      type: 'unknown',
      message: 'An unknown error occurred',
      retryable: false,
    };
  }

  // Network errors
  if (error.name === 'TypeError' && error.message.includes('fetch')) {
    return {
      type: 'network',
      message: 'Unable to connect to server. Please check your internet connection.',
      retryable: true,
    };
  }

  if (error.message?.includes('timeout') || error.code === 'TIMEOUT') {
    return {
      type: 'network',
      message: 'Request timed out. Please try again.',
      code: 'TIMEOUT',
      retryable: true,
    };
  }

  if (error.message?.includes('Network request failed')) {
    return {
      type: 'network',
      message: 'Network error. Please check your connection and try again.',
      retryable: true,
    };
  }

  // API errors
  if (error.response) {
    const status = error.response.status;
    
    if (status >= 500) {
      return {
        type: 'api',
        message: 'Server error. Please try again later.',
        code: status.toString(),
        retryable: true,
      };
    }
    
    if (status === 404) {
      return {
        type: 'api',
        message: 'Resource not found. Please try again.',
        code: '404',
        retryable: false,
      };
    }
    
    if (status === 401 || status === 403) {
      return {
        type: 'api',
        message: 'Authentication error. Please log in again.',
        code: status.toString(),
        retryable: false,
      };
    }
    
    if (status >= 400) {
      return {
        type: 'api',
        message: error.response.data?.message || 'Request failed. Please check your input.',
        code: status.toString(),
        retryable: false,
      };
    }
  }

  // Validation errors
  if (error.code === 'VALIDATION_ERROR') {
    return {
      type: 'validation',
      message: error.message || 'Invalid input. Please check your data.',
      code: error.code,
      retryable: false,
    };
  }

  // Generic error
  return {
    type: 'unknown',
    message: error.message || 'An unexpected error occurred',
    code: error.code,
    retryable: true,
  };
}

/**
 * Shows a user-friendly error alert
 */
export function showErrorAlert(error: ErrorInfo, onRetry?: () => void) {
  const buttons: any[] = [{ text: 'OK', style: 'default' }];
  
  if (error.retryable && onRetry) {
    buttons.unshift({ text: 'Retry', onPress: onRetry });
  }

  Alert.alert(
    getErrorTitle(error.type),
    error.message,
    buttons
  );
}

/**
 * Gets a user-friendly title for error type
 */
function getErrorTitle(type: string): string {
  switch (type) {
    case 'network':
      return 'Connection Error';
    case 'api':
      return 'Server Error';
    case 'validation':
      return 'Invalid Input';
    default:
      return 'Error';
  }
}

/**
 * Determines if an error should trigger a retry mechanism
 */
export function shouldRetry(error: ErrorInfo, retryCount: number, maxRetries: number = 3): boolean {
  return error.retryable && retryCount < maxRetries;
}

/**
 * Gets retry delay in milliseconds with exponential backoff
 */
export function getRetryDelay(retryCount: number): number {
  return Math.min(1000 * Math.pow(2, retryCount), 10000); // Max 10 seconds
}

/**
 * Logs error with context information
 */
export function logError(error: any, context: string, additionalInfo?: any) {
  console.error(`[${context}] Error:`, error);
  
  if (additionalInfo) {
    console.error(`[${context}] Additional info:`, additionalInfo);
  }
  
  // In production, you might want to send this to a logging service
  if (__DEV__) {
    console.error(`[${context}] Stack trace:`, error.stack);
  }
}