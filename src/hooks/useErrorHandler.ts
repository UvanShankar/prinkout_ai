import { useCallback } from 'react';
import { Alert } from 'react-native';
import { useQuickPrint } from '../context/QuickPrintContext';
import { analyzeError, showErrorAlert, logError } from '../utils/errorHandling';

export function useErrorHandler() {
  const { 
    state, 
    handleApiError, 
    handleNetworkError, 
    handleValidationError, 
    clearErrors,
    incrementRetryCount 
  } = useQuickPrint();

  /**
   * Handles any error with automatic categorization and user feedback
   */
  const handleError = useCallback((
    error: any, 
    context: string, 
    onRetry?: () => void,
    showAlert: boolean = false
  ) => {
    const errorInfo = analyzeError(error);
    logError(error, context, { step: state.currentStep, retryCount: state.retryCount });

    // Update context based on error type
    switch (errorInfo.type) {
      case 'network':
        handleNetworkError(error, state.currentStep);
        break;
      case 'api':
        handleApiError(error, state.currentStep);
        break;
      case 'validation':
        handleValidationError(errorInfo.message, undefined, state.currentStep);
        break;
      default:
        handleApiError(error, state.currentStep);
        break;
    }

    // Show alert if requested
    if (showAlert) {
      showErrorAlert(errorInfo, onRetry);
    }

    return errorInfo;
  }, [state.currentStep, state.retryCount, handleApiError, handleNetworkError, handleValidationError]);

  /**
   * Wraps an async function with error handling and retry logic
   */
  const withErrorHandling = useCallback(<T extends any[], R>(
    fn: (...args: T) => Promise<R>,
    context: string,
    showAlert: boolean = false
  ) => {
    return async (...args: T): Promise<R | null> => {
      try {
        clearErrors();
        return await fn(...args);
      } catch (error) {
        const errorInfo = handleError(error, context, () => {
          incrementRetryCount();
          return fn(...args);
        }, showAlert);

        // Return null on error to indicate failure
        return null;
      }
    };
  }, [handleError, clearErrors, incrementRetryCount]);

  /**
   * Handles validation errors with field-specific feedback
   */
  const handleFieldValidation = useCallback((
    field: string,
    value: any,
    validator: (value: any) => string | null
  ): boolean => {
    const errorMessage = validator(value);
    
    if (errorMessage) {
      handleValidationError(errorMessage, field, state.currentStep);
      return false;
    }
    
    return true;
  }, [handleValidationError, state.currentStep]);

  /**
   * Clears all errors and resets retry count
   */
  const resetErrors = useCallback(() => {
    clearErrors();
  }, [clearErrors]);

  /**
   * Shows a generic error alert with retry option
   */
  const showGenericError = useCallback((
    message: string = 'An unexpected error occurred',
    onRetry?: () => void
  ) => {
    Alert.alert(
      'Error',
      message,
      [
        { text: 'OK', style: 'default' },
        ...(onRetry ? [{ text: 'Retry', onPress: onRetry }] : [])
      ]
    );
  }, []);

  /**
   * Shows a network error alert with specific messaging
   */
  const showNetworkError = useCallback((onRetry?: () => void) => {
    Alert.alert(
      'Connection Error',
      'Please check your internet connection and try again.',
      [
        { text: 'OK', style: 'default' },
        ...(onRetry ? [{ text: 'Retry', onPress: onRetry }] : [])
      ]
    );
  }, []);

  /**
   * Shows a validation error alert
   */
  const showValidationError = useCallback((message: string) => {
    Alert.alert(
      'Invalid Input',
      message,
      [{ text: 'OK', style: 'default' }]
    );
  }, []);

  return {
    // Core error handling
    handleError,
    withErrorHandling,
    handleFieldValidation,
    resetErrors,
    
    // Specific error alerts
    showGenericError,
    showNetworkError,
    showValidationError,
    
    // Error state
    hasError: !!(state.error || state.errorDetails),
    errorMessage: state.error,
    errorDetails: state.errorDetails,
    retryCount: state.retryCount,
    canRetry: state.retryCount < 3 && state.errorDetails?.retryable !== false,
  };
}

// Validation helpers
export const validators = {
  required: (value: any) => {
    if (!value || (typeof value === 'string' && !value.trim())) {
      return 'This field is required';
    }
    return null;
  },

  pincode: (value: string) => {
    if (!value || !value.trim()) {
      return 'Pincode is required';
    }
    if (!/^\d{6}$/.test(value.trim())) {
      return 'Please enter a valid 6-digit pincode';
    }
    return null;
  },

  email: (value: string) => {
    if (!value || !value.trim()) {
      return 'Email is required';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
      return 'Please enter a valid email address';
    }
    return null;
  },

  phone: (value: string) => {
    if (!value || !value.trim()) {
      return 'Phone number is required';
    }
    if (!/^\d{10}$/.test(value.replace(/\D/g, ''))) {
      return 'Please enter a valid 10-digit phone number';
    }
    return null;
  },

  minLength: (min: number) => (value: string) => {
    if (!value || value.length < min) {
      return `Must be at least ${min} characters long`;
    }
    return null;
  },

  maxLength: (max: number) => (value: string) => {
    if (value && value.length > max) {
      return `Must be no more than ${max} characters long`;
    }
    return null;
  },
};