import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useQuickPrint } from '../../context/QuickPrintContext';

export default function OrderConfirmationStep() {
  const { state, resetWorkflow } = useQuickPrint();

  const handleReturnToApp = () => {
    resetWorkflow();
    // In a real app, this would navigate back to the main app
    console.log('Returning to main app...');
  };

  const getOrderId = () => {
    return state.orderData.apiResponse?.orderId || state.orderData.apiResponse?.orderNumber || `ORD${Date.now().toString().slice(-6)}`;
  };

  const getExpectedCompletionTime = () => {
    // Use API response data if available
    if (state.orderData.apiResponse?.estimatedCompletion) {
      try {
        const completionDate = new Date(state.orderData.apiResponse.estimatedCompletion);
        return completionDate.toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        });
      } catch (error) {
        // Fallback if date parsing fails
      }
    }
    
    // Fallback to calculated time
    const now = new Date();
    const completionTime = new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 hours from now
    return completionTime.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getTotalQuantity = () => {
    return state.documents.reduce((total, doc) => total + (doc.copies || 1), 0);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.successIcon}>
        <Text style={styles.checkmark}>✓</Text>
      </View>
      
      <Text style={styles.title}>Order Confirmed!</Text>
      <Text style={styles.subtitle}>
        {state.orderData.apiResponse?.message || 'Your print order has been successfully placed'}
      </Text>
      
      <View style={styles.content}>
        <View style={styles.orderDetails}>
          <Text style={styles.detailTitle}>Order Details</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Order ID:</Text>
            <Text style={styles.detailValue}>{getOrderId()}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Status:</Text>
            <Text style={styles.detailValue}>Confirmed</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Expected Completion:</Text>
            <Text style={styles.detailValue}>{getExpectedCompletionTime()}</Text>
          </View>
        </View>

        <View style={styles.shopDetails}>
          <Text style={styles.detailTitle}>Shop Details</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Shop Name:</Text>
            <Text style={styles.detailValue}>{state.selectedShop?.shopName || 'N/A'}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Address:</Text>
            <Text style={styles.detailValue}>{state.selectedShop?.address || 'N/A'}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Status:</Text>
            <Text style={styles.detailValue}>{state.selectedShop?.status || 'Open'}</Text>
          </View>
        </View>

        <View style={styles.orderSummary}>
          <Text style={styles.detailTitle}>Order Summary</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Documents:</Text>
            <Text style={styles.detailValue}>{state.documents.length}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Total Copies:</Text>
            <Text style={styles.detailValue}>{getTotalQuantity()}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Payment Method:</Text>
            <Text style={styles.detailValue}>{state.orderData.orderDetails.paymentMethod}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Print Type:</Text>
            <Text style={styles.detailValue}>
              {state.orderData.orderDetails.colorPrint ? 'Color' : 'Black & White'}
            </Text>
          </View>
          
          <View style={[styles.detailRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total Amount:</Text>
            <Text style={styles.totalValue}>₹{state.orderData.totalPrice}</Text>
          </View>
        </View>

        <View style={styles.nextSteps}>
          <Text style={styles.detailTitle}>What's Next?</Text>
          <Text style={styles.nextStepText}>
            • Your order is being processed by the print shop
          </Text>
          <Text style={styles.nextStepText}>
            • You will receive updates on your order status
          </Text>
          <Text style={styles.nextStepText}>
            • Visit the shop at the expected completion time
          </Text>
          {state.orderData.deliveryDetails.deliveryAddress && (
            <Text style={styles.nextStepText}>
              • Your order will be delivered to: {state.orderData.deliveryDetails.deliveryAddress}
            </Text>
          )}
        </View>
      </View>

      <TouchableOpacity style={styles.returnButton} onPress={handleReturnToApp}>
        <Text style={styles.returnButtonText}>Return to App</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  contentContainer: {
    padding: 16,
    alignItems: 'center',
    paddingBottom: 32,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#28a745',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#28a745',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  checkmark: {
    fontSize: 40,
    color: '#fff',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  content: {
    width: '100%',
    marginBottom: 24,
  },
  orderDetails: {
    backgroundColor: '#f8f9fa',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  shopDetails: {
    backgroundColor: '#f8f9fa',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#007bff',
  },
  orderSummary: {
    backgroundColor: '#f8f9fa',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  nextSteps: {
    backgroundColor: '#e8f5e8',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  detailLabel: {
    fontSize: 16,
    color: '#666',
    flex: 1,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    flex: 1,
    textAlign: 'right',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#dee2e6',
    paddingTop: 12,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#28a745',
    flex: 1,
    textAlign: 'right',
  },
  nextStepText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    lineHeight: 20,
  },
  returnButton: {
    backgroundColor: '#000',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  returnButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});