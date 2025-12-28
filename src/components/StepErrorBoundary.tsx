import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ErrorBoundary } from './ErrorBoundary';
import { useQuickPrint } from '../context/QuickPrintContext';

interface StepErrorBoundaryProps {
  children: React.ReactNode;
  stepName: string;
}

export function StepErrorBoundary({ children, stepName }: StepErrorBoundaryProps) {
  const { setCurrentStep, setError } = useQuickPrint();

  const handleStepError = (error: Error, errorInfo: React.ErrorInfo) => {
    // Log the error with step context
    console.error(`Error in ${stepName}:`, error, errorInfo);
    
    // Set error in context for global error handling
    setError(`An error occurred in ${stepName}. Please try again.`);
  };

  const handleRetryStep = () => {
    // Clear any existing errors
    setError(null);
    
    // Force re-render by navigating to the same step
    setCurrentStep('document_config');
    setTimeout(() => {
      // Navigate back to the current step after a brief delay
      const stepMap: Record<string, any> = {
        'Document Configuration': 'document_config',
        'Document Editing': 'document_edit',
        'Shop Selection': 'shop_selection',
        'Shop Details': 'shop_details',
        'Address Input': 'address_input',
        'Payment': 'payment',
        'Order Confirmation': 'order_confirmation',
      };
      
      const currentStep = stepMap[stepName] || 'document_config';
      setCurrentStep(currentStep);
    }, 100);
  };

  const StepErrorFallback = (
    <View style={styles.container}>
      <View style={styles.errorCard}>
        <Ionicons name="alert-circle-outline" size={40} color="#dc3545" style={styles.icon} />
        
        <Text style={styles.title}>Error in {stepName}</Text>
        <Text style={styles.message}>
          Something went wrong while loading this step. Please try again.
        </Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.retryButton} onPress={handleRetryStep}>
            <Text style={styles.retryButtonText}>Retry Step</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => setCurrentStep('document_config')}
          >
            <Text style={styles.backButtonText}>Start Over</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <ErrorBoundary 
      fallback={StepErrorFallback}
      onError={handleStepError}
    >
      {children}
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  errorCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    maxWidth: 350,
    width: '100%',
  },
  icon: {
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  retryButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  backButton: {
    backgroundColor: '#6c757d',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});