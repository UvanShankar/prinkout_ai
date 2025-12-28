import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useQuickPrint } from '../../context/QuickPrintContext';
import { OrderService } from '../../services/orderService';
import { ErrorDisplay } from '../ErrorDisplay';

type PaymentMethod = 'UPI' | 'Card' | 'Net Banking' | 'Wallet';

export default function PaymentStep() {
  const { state, setCurrentStep, updateOrderData, setLoading, handleApiError, handleNetworkError, clearErrors, validateCurrentStep, showFeedback } = useQuickPrint();
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('UPI');

  const calculateDocumentPricing = () => {
    return state.documents.map(doc => {
      const copies = doc.copies || 1;
      const pricePerCopy = state.orderData.orderDetails.colorPrint ? 15 : 10;
      const documentTotal = copies * pricePerCopy;

      return {
        id: doc.id,
        name: doc.name,
        copies,
        pricePerCopy,
        total: documentTotal,
        size: doc.size || 'A4',
        texture: doc.texture || 'Regular',
        colorType: state.orderData.orderDetails.colorPrint ? 'Color' : 'Black & White'
      };
    });
  };

  const calculateTotals = () => {
    const documentPricing = calculateDocumentPricing();
    const subtotal = documentPricing.reduce((sum, doc) => sum + doc.total, 0);
    const totalCopies = documentPricing.reduce((sum, doc) => sum + doc.copies, 0);

    // Calculate delivery charges if delivery is selected
    const deliveryCharges = state.orderData.deliveryDetails.deliveryAddress ? 50 : 0;

    // Calculate taxes (18% GST)
    const taxRate = 0.18;
    const taxAmount = Math.round(subtotal * taxRate);

    const grandTotal = subtotal + deliveryCharges + taxAmount;

    return {
      documentPricing,
      subtotal,
      totalCopies,
      deliveryCharges,
      taxAmount,
      grandTotal
    };
  };

  // Map documents from context state to API files array format
  const mapDocumentsToFiles = () => {
    return state.documents.map((doc) => ({
      fileName: doc.uploadedFile?.name || `${doc.name}.pdf`,
      fileUrl: doc.uploadedFile?.uri || `https://example.com/placeholder-${doc.id}.pdf`,
      fileType: doc.uploadedFile?.type || 'application/pdf'
    }));
  };

  const handlePaymentSuccess = async () => {
    // Validate current step before proceeding with payment
    const validation = validateCurrentStep();
    if (!validation.isValid) {
      Alert.alert(
        'Validation Error',
        validation.errors.map(e => e.message).join('\n'),
        [{ text: 'OK', style: 'default' }]
      );
      return;
    }

    try {
      setLoading(true, 'Processing payment and creating order...');
      clearErrors();

      const totals = calculateTotals();
      const totalQuantity = totals.totalCopies;

      // Prepare order data for API
      const orderData = {
        ...state.orderData,
        shopId: state.selectedShop?.shopId || '',
        files: mapDocumentsToFiles(),
        orderDetails: {
          ...state.orderData.orderDetails,
          quantity: totalQuantity,
          totalPrice: totals.grandTotal,
          paymentMethod: selectedPaymentMethod
        },
        pickupDetails: {
          ...state.orderData.pickupDetails,
          pickupDate: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours from now
          pickupLocation: state.selectedShop?.shopName || 'Shop Front Desk'
        },
        deliveryDetails: {
          ...state.orderData.deliveryDetails,
          deliveryDate: state.orderData.deliveryDetails.deliveryAddress
            ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours from now for delivery
            : ''
        }
      };

      // Use mock success response for now (replace with real API call later)
      const response = await OrderService.mockSuccessResponse();

      if (response.success && response.data) {
        // Update context with successful order data and API response
        updateOrderData({
          totalPrice: totals.grandTotal.toString(),
          paymentStatus: 'completed',
          status: 'confirmed',
          orderDetails: {
            ...state.orderData.orderDetails,
            quantity: totalQuantity,
            totalPrice: totals.grandTotal,
            paymentMethod: selectedPaymentMethod
          },
          // Store API response data for OrderConfirmationStep
          apiResponse: {
            orderId: response.data.orderId,
            orderNumber: response.data.orderNumber,
            estimatedCompletion: response.data.estimatedCompletion,
            message: response.data.message
          }
        });

        showFeedback('success', 'Payment successful! Order created.');
        setCurrentStep('order_confirmation');
      } else {
        // Handle API error
        handleApiError(response.error, 'payment');
        Alert.alert(
          'Order Creation Failed',
          response.error?.message || 'Failed to create order. Please try again.',
          [{ text: 'OK', style: 'default' }]
        );
      }
    } catch (error) {
      console.error('Payment error:', error);
      handleNetworkError(error, 'payment');
      Alert.alert(
        'Payment Error',
        error instanceof Error ? error.message : 'An unexpected error occurred',
        [{ text: 'OK', style: 'default' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTestSuccess = async () => {
    await handlePaymentSuccess();
  };

  const handleTestError = async () => {
    try {
      setLoading(true, 'Processing payment...');
      clearErrors();

      // Use mock error response
      const response = await OrderService.mockErrorResponse();

      // Handle the error response
      handleApiError(response.error, 'payment');
      Alert.alert(
        'Payment Failed',
        response.error?.message || 'Payment processing failed. Please try again.',
        [
          { text: 'Try Again', style: 'default' },
          { text: 'Change Payment Method', style: 'cancel' }
        ]
      );
    } catch (error) {
      console.error('Test error:', error);
      Alert.alert(
        'Payment Error',
        'An unexpected error occurred during payment processing.',
        [{ text: 'OK', style: 'default' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    // Go back to address input if delivery was selected, otherwise to shop details
    const hasDeliveryAddress = state.orderData.deliveryDetails.deliveryAddress;
    setCurrentStep(hasDeliveryAddress ? 'address_input' : 'shop_details');
  };

  const totals = calculateTotals();
  const paymentMethods: PaymentMethod[] = ['UPI', 'Card', 'Net Banking', 'Wallet'];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Payment</Text>
      <Text style={styles.subtitle}>Review your order and complete payment</Text>

      {/* Error Display */}
      <ErrorDisplay
        onRetry={handlePaymentSuccess}
        showRetryButton={true}
      />

      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Itemized Order Summary */}
        <View style={styles.orderSummary}>
          <Text style={styles.summaryTitle}>Order Summary</Text>

          {/* Document Details */}
          {totals.documentPricing.map((doc) => (
            <View key={doc.id} style={styles.documentItem}>
              <View style={styles.documentHeader}>
                <Text style={styles.documentName}>{doc.name}</Text>
                <Text style={styles.documentPrice}>₹{doc.total}</Text>
              </View>
              <View style={styles.documentDetails}>
                <Text style={styles.documentDetail}>
                  {doc.copies} {doc.copies === 1 ? 'copy' : 'copies'} × ₹{doc.pricePerCopy} ({doc.colorType})
                </Text>
                <Text style={styles.documentDetail}>
                  Size: {doc.size} | Texture: {doc.texture}
                </Text>
              </View>
            </View>
          ))}

          {/* Pricing Breakdown */}
          <View style={styles.pricingBreakdown}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Subtotal ({totals.totalCopies} copies)</Text>
              <Text style={styles.priceValue}>₹{totals.subtotal}</Text>
            </View>

            {totals.deliveryCharges > 0 && (
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Delivery Charges</Text>
                <Text style={styles.priceValue}>₹{totals.deliveryCharges}</Text>
              </View>
            )}

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>GST (18%)</Text>
              <Text style={styles.priceValue}>₹{totals.taxAmount}</Text>
            </View>

            <View style={[styles.priceRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>₹{totals.grandTotal}</Text>
            </View>
          </View>
        </View>

        {/* Shop Information */}
        {state.selectedShop && (
          <View style={styles.shopInfo}>
            <Text style={styles.shopInfoTitle}>Print Shop</Text>
            <Text style={styles.shopName}>{state.selectedShop.shopName}</Text>
            <Text style={styles.shopAddress}>{state.selectedShop.address}</Text>
          </View>
        )}

        {/* Payment Method Selection */}
        <View style={styles.paymentMethodSection}>
          <Text style={styles.paymentMethodTitle}>Select Payment Method</Text>
          {paymentMethods.map((method) => (
            <TouchableOpacity
              key={method}
              style={[
                styles.paymentMethodOption,
                selectedPaymentMethod === method && styles.selectedPaymentMethod
              ]}
              onPress={() => setSelectedPaymentMethod(method)}
            >
              <View style={styles.paymentMethodContent}>
                <View style={[
                  styles.radioButton,
                  selectedPaymentMethod === method && styles.radioButtonSelected
                ]}>
                  {selectedPaymentMethod === method && <View style={styles.radioButtonInner} />}
                </View>
                <Text style={[
                  styles.paymentMethodText,
                  selectedPaymentMethod === method && styles.selectedPaymentMethodText
                ]}>
                  {method}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Test Payment Buttons */}
        <View style={styles.testButtonContainer}>
          <Text style={styles.testLabel}>Test Payment (Development Only)</Text>
          <View style={styles.testButtonRow}>
            <TouchableOpacity
              style={[styles.successButton, state.loading && styles.buttonDisabled]}
              onPress={handleTestSuccess}
              disabled={state.loading}
            >
              <Text style={styles.successButtonText}>✓ Success</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.errorButton, state.loading && styles.buttonDisabled]}
              onPress={handleTestError}
              disabled={state.loading}
            >
              <Text style={styles.errorButtonText}>✗ Error</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.payButton, state.loading && styles.payButtonDisabled]}
          onPress={handlePaymentSuccess}
          disabled={state.loading}
        >
          <Text style={styles.payButtonText}>
            {state.loading ? 'Processing...' : `Pay ₹${totals.grandTotal}`}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 16,
  },

  // Order Summary Styles
  orderSummary: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },

  // Document Item Styles
  documentItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  documentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  documentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  documentPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007bff',
  },
  documentDetails: {
    marginLeft: 0,
  },
  documentDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },

  // Pricing Breakdown Styles
  pricingBreakdown: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
  },
  priceValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  totalRow: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#dee2e6',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007bff',
  },

  // Shop Info Styles
  shopInfo: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  shopInfoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  shopName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  shopAddress: {
    fontSize: 14,
    color: '#666',
  },

  // Payment Method Styles
  paymentMethodSection: {
    marginBottom: 20,
  },
  paymentMethodTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  paymentMethodOption: {
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  selectedPaymentMethod: {
    borderColor: '#007bff',
    backgroundColor: '#f0f8ff',
  },
  paymentMethodContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#dee2e6',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: {
    borderColor: '#007bff',
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#007bff',
  },
  paymentMethodText: {
    fontSize: 16,
    color: '#333',
  },
  selectedPaymentMethodText: {
    color: '#007bff',
    fontWeight: '500',
  },

  // Test Button Styles
  testButtonContainer: {
    backgroundColor: '#fff3cd',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ffeaa7',
  },
  testLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 12,
    textAlign: 'center',
  },
  testButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  successButton: {
    backgroundColor: '#28a745',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
  },
  successButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  errorButton: {
    backgroundColor: '#dc3545',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
  },
  errorButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },

  // Bottom Actions Styles
  bottomActions: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    gap: 12,
  },
  backButton: {
    backgroundColor: '#6c757d',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    flex: 1,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  payButton: {
    backgroundColor: '#007bff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    flex: 2,
  },
  payButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  payButtonDisabled: {
    backgroundColor: '#6c757d',
    opacity: 0.6,
  },
  buttonDisabled: {
    opacity: 0.6,
  },


});