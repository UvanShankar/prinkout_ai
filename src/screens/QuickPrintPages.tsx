import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useQuickPrint } from '../context/QuickPrintContext';
import { StepErrorBoundary } from '../components/StepErrorBoundary';
import { ErrorDisplay } from '../components/ErrorDisplay';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { ActionFeedback } from '../components/ActionFeedback';
import {
  DocumentConfigurationStep,
  DocumentEditingStep,
  ShopSelectionStep,
  ShopDetailsStep,
  AddressInputStep,
  PaymentStep,
  OrderConfirmationStep,
} from '../components/steps';

export default function QuickPrintPages() {
  const { state, hideFeedback } = useQuickPrint();

  // Get step name for error boundary
  const getStepName = (step: string) => {
    // TODO: logs in this methods are being logged continuously. debug and fix them.
    // console.log("Current Step:", step);
    const stepNames: Record<string, string> = {
      'document_config': 'Document Configuration',
      'document_edit': 'Document Editing',
      'shop_selection': 'Shop Selection',
      'shop_details': 'Shop Details',
      'address_input': 'Address Input',
      'payment': 'Payment',
      'order_confirmation': 'Order Confirmation',
    };
    return stepNames[step] || 'Unknown Step';
  };

  // Render current step component with error boundary
  const renderCurrentStep = () => {
    // console.log("Rendering step:", state.currentStep);
    const stepName = getStepName(state.currentStep);
    // console.log("Step Name:", stepName);
    const StepComponent = () => {
      switch (state.currentStep) {
        case 'document_config':
          return <DocumentConfigurationStep />;
        case 'document_edit':
          console.log("Rendering DocumentEditingStep");
          return <DocumentEditingStep />;
        case 'shop_selection':
          return <ShopSelectionStep />;
        case 'shop_details':
          return <ShopDetailsStep />;
        case 'address_input':
          return <AddressInputStep />;
        case 'payment':
          return <PaymentStep />;
        case 'order_confirmation':
          return <OrderConfirmationStep />;
        default:
          return <DocumentConfigurationStep />;
      }
    };

    return (
      <StepErrorBoundary stepName={stepName}>
        <StepComponent />
      </StepErrorBoundary>
    );
  };

  return (
    <View style={styles.container}>
      
      {/* Error Display */}
      <ErrorDisplay compact />
      
      {/* Main Content */}
      <View style={styles.content}>
        {renderCurrentStep()}
      </View>
      
      {/* Loading Overlay */}
      <LoadingOverlay 
        visible={state.loading} 
        message={state.loadingMessage}
        transparent={true}
      />
      
      {/* Action Feedback */}
      {state.actionFeedback && (
        <ActionFeedback
          visible={state.actionFeedback.visible}
          type={state.actionFeedback.type}
          message={state.actionFeedback.message}
          onHide={hideFeedback}
        />
      )}
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
  },
});