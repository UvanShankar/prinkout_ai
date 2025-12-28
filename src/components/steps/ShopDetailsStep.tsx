import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useQuickPrint } from '@prinkout/context/QuickPrintContext';

export default function ShopDetailsStep() {
  const { state, setCurrentStep, updateOrderData, validateAndProceed } = useQuickPrint();

  // Calculate pricing for documents
  const calculateDocumentPricing = () => {
    let totalQuantity = 0;
    let totalPrice = 0;
    const basePrice = 5; // Base price per page
    const colorMultiplier = 1.5; // Color printing costs 1.5x more

    const documentPricing = state.documents.map(doc => {
      const quantity = doc.copies || 1;
      const isColor = state.orderData.orderDetails.colorPrint;
      const pricePerCopy = isColor ? basePrice * colorMultiplier : basePrice;
      const docTotal = quantity * pricePerCopy;
      
      totalQuantity += quantity;
      totalPrice += docTotal;

      return {
        id: doc.id,
        name: doc.name,
        size: doc.size || 'A4',
        texture: doc.texture || 'Regular',
        copies: quantity,
        pricePerCopy,
        total: docTotal,
        isColor
      };
    });

    return { documentPricing, totalQuantity, totalPrice };
  };

  const { documentPricing, totalQuantity, totalPrice } = calculateDocumentPricing();

  const handlePickup = () => {
    // Update order data with pickup option
    updateOrderData({
      orderDetails: {
        ...state.orderData.orderDetails,
        quantity: totalQuantity,
        totalPrice: totalPrice
      },
      pickupDetails: {
        ...state.orderData.pickupDetails,
        pickupDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0] // Tomorrow
      }
    });
    
    // Validate and proceed to payment
    validateAndProceed('payment');
  };

  const handleDelivery = () => {
    // Update order data with delivery option
    updateOrderData({
      orderDetails: {
        ...state.orderData.orderDetails,
        quantity: totalQuantity,
        totalPrice: totalPrice + 20 // Add delivery fee
      }
    });
    
    // Validate and proceed to address input
    validateAndProceed('address_input');
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Shop Details</Text>
      
      {/* Shop Information Section */}
      <View style={styles.shopInfoCard}>
        <Text style={styles.shopName}>
          {state.selectedShop?.shopName || 'Selected Shop'}
        </Text>
        <Text style={styles.shopAddress}>
          {state.selectedShop?.address || 'Shop Address'}
        </Text>
        <View style={styles.shopMetaRow}>
          <Text style={styles.shopDistance}>
            📍 {state.selectedShop?.distance || '2.5 km away'}
          </Text>
          <Text style={[styles.shopStatus, { color: state.selectedShop?.status === 'Open' ? '#28a745' : '#dc3545' }]}>
            {state.selectedShop?.status || 'Open'}
          </Text>
        </View>
        <Text style={styles.estimatedTime}>
          ⏱️ Estimated completion: 2-4 hours
        </Text>
      </View>

      {/* Order Summary Section */}
      <View style={styles.orderSummaryCard}>
        <Text style={styles.sectionTitle}>Order Summary</Text>
        
        {/* Document List */}
        {documentPricing.map((doc) => (
          <View key={doc.id} style={styles.documentItem}>
            <View style={styles.documentHeader}>
              <Text style={styles.documentName}>{doc.name}</Text>
              <Text style={styles.documentPrice}>₹{doc.total.toFixed(2)}</Text>
            </View>
            <View style={styles.documentDetails}>
              <Text style={styles.documentMeta}>
                {doc.size} • {doc.texture} • {doc.isColor ? 'Color' : 'B&W'} • {doc.copies} {doc.copies === 1 ? 'copy' : 'copies'}
              </Text>
              <Text style={styles.documentUnitPrice}>
                ₹{doc.pricePerCopy.toFixed(2)} per copy
              </Text>
            </View>
          </View>
        ))}

        {/* Total Summary */}
        <View style={styles.totalSummary}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Copies:</Text>
            <Text style={styles.totalValue}>{totalQuantity}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal:</Text>
            <Text style={styles.totalValue}>₹{totalPrice.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      {/* Delivery Options Section */}
      <View style={styles.deliveryOptionsCard}>
        <Text style={styles.sectionTitle}>Choose Delivery Option</Text>
        
        <TouchableOpacity style={styles.optionButton} onPress={handlePickup}>
          <View style={styles.optionContent}>
            <View style={styles.optionHeader}>
              <Text style={styles.optionTitle}>🏪 Pickup from Shop</Text>
              <Text style={styles.optionPrice}>Free</Text>
            </View>
            <Text style={styles.optionDescription}>
              Collect your documents from the shop counter
            </Text>
            <Text style={styles.optionMeta}>
              Available tomorrow after 2 PM
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.optionButton} onPress={handleDelivery}>
          <View style={styles.optionContent}>
            <View style={styles.optionHeader}>
              <Text style={styles.optionTitle}>🚚 Home Delivery</Text>
              <Text style={styles.optionPrice}>₹20</Text>
            </View>
            <Text style={styles.optionDescription}>
              Get your documents delivered to your address
            </Text>
            <Text style={styles.optionMeta}>
              Delivery within 24-48 hours
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  
  // Shop Information Styles
  shopInfoCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  shopName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  shopAddress: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
    lineHeight: 22,
  },
  shopMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  shopDistance: {
    fontSize: 14,
    color: '#666',
  },
  shopStatus: {
    fontSize: 14,
    fontWeight: '600',
  },
  estimatedTime: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },

  // Order Summary Styles
  orderSummaryCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  documentItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  documentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  documentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  documentPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007bff',
  },
  documentDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  documentMeta: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  documentUnitPrice: {
    fontSize: 12,
    color: '#999',
  },
  totalSummary: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 2,
    borderTopColor: '#e9ecef',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },

  // Delivery Options Styles
  deliveryOptionsCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  optionButton: {
    borderWidth: 2,
    borderColor: '#e9ecef',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  optionContent: {
    padding: 16,
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  optionPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#28a745',
  },
  optionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  optionMeta: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
});