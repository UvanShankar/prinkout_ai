import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ScrollView } from 'react-native';
import { useQuickPrint } from '../../context/QuickPrintContext';

interface AddressForm {
  fullAddress: string;
  landmark: string;
  pincode: string;
  city: string;
  state: string;
}

interface ValidationErrors {
  fullAddress?: string;
  landmark?: string;
  pincode?: string;
  city?: string;
  state?: string;
}

export default function AddressInputStep() {
  const { state, setCurrentStep, updateOrderData, validateAndProceed, showFeedback } = useQuickPrint();
  
  // Initialize form with existing data or empty values
  const [addressForm, setAddressForm] = useState<AddressForm>({
    fullAddress: state.orderData.deliveryDetails.deliveryAddress || '',
    landmark: '',
    pincode: '',
    city: '',
    state: '',
  });
  
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    // Validate full address
    if (!addressForm.fullAddress.trim()) {
      newErrors.fullAddress = 'Full address is required';
    } else if (addressForm.fullAddress.trim().length < 10) {
      newErrors.fullAddress = 'Please enter a complete address (minimum 10 characters)';
    }

    // Validate pincode
    if (!addressForm.pincode.trim()) {
      newErrors.pincode = 'Pincode is required';
    } else if (!/^\d{6}$/.test(addressForm.pincode.trim())) {
      newErrors.pincode = 'Please enter a valid 6-digit pincode';
    }

    // Validate city
    if (!addressForm.city.trim()) {
      newErrors.city = 'City is required';
    } else if (addressForm.city.trim().length < 2) {
      newErrors.city = 'Please enter a valid city name';
    }

    // Validate state
    if (!addressForm.state.trim()) {
      newErrors.state = 'State is required';
    } else if (addressForm.state.trim().length < 2) {
      newErrors.state = 'Please enter a valid state name';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof AddressForm, value: string) => {
    setAddressForm(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  const handleContinue = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fix the errors in the form before continuing.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Construct complete address string
      const completeAddress = [
        addressForm.fullAddress.trim(),
        addressForm.landmark.trim() ? `Near ${addressForm.landmark.trim()}` : '',
        `${addressForm.city.trim()}, ${addressForm.state.trim()}`,
        addressForm.pincode.trim()
      ].filter(Boolean).join(', ');

      // Update order data with the complete address
      updateOrderData({
        deliveryDetails: {
          ...state.orderData.deliveryDetails,
          deliveryAddress: completeAddress
        }
      });

      // Simulate a brief processing delay for better UX
      await new Promise(resolve => setTimeout(resolve, 500));

      showFeedback('success', 'Delivery address saved successfully');
      
      // Use validateAndProceed to ensure address is valid before proceeding
      validateAndProceed('payment');
    } catch (error) {
      Alert.alert('Error', 'Failed to save address. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    setCurrentStep('shop_details');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Delivery Address</Text>
      <Text style={styles.subtitle}>Please provide your complete delivery address</Text>
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Full Address Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Full Address *</Text>
          <TextInput
            style={[
              styles.textInput,
              styles.multilineInput,
              errors.fullAddress ? styles.inputError : null
            ]}
            value={addressForm.fullAddress}
            onChangeText={(value) => handleInputChange('fullAddress', value)}
            placeholder="House/Flat No., Building Name, Street, Area"
            multiline={true}
            numberOfLines={3}
            textAlignVertical="top"
          />
          {errors.fullAddress && (
            <Text style={styles.errorText}>{errors.fullAddress}</Text>
          )}
        </View>

        {/* Landmark Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Landmark (Optional)</Text>
          <TextInput
            style={styles.textInput}
            value={addressForm.landmark}
            onChangeText={(value) => handleInputChange('landmark', value)}
            placeholder="Near famous place, building, etc."
          />
        </View>

        {/* City and State Row */}
        <View style={styles.rowContainer}>
          <View style={[styles.inputGroup, styles.halfWidth]}>
            <Text style={styles.label}>City *</Text>
            <TextInput
              style={[
                styles.textInput,
                errors.city ? styles.inputError : null
              ]}
              value={addressForm.city}
              onChangeText={(value) => handleInputChange('city', value)}
              placeholder="City"
            />
            {errors.city && (
              <Text style={styles.errorText}>{errors.city}</Text>
            )}
          </View>

          <View style={[styles.inputGroup, styles.halfWidth]}>
            <Text style={styles.label}>State *</Text>
            <TextInput
              style={[
                styles.textInput,
                errors.state ? styles.inputError : null
              ]}
              value={addressForm.state}
              onChangeText={(value) => handleInputChange('state', value)}
              placeholder="State"
            />
            {errors.state && (
              <Text style={styles.errorText}>{errors.state}</Text>
            )}
          </View>
        </View>

        {/* Pincode Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Pincode *</Text>
          <TextInput
            style={[
              styles.textInput,
              errors.pincode ? styles.inputError : null
            ]}
            value={addressForm.pincode}
            onChangeText={(value) => handleInputChange('pincode', value)}
            placeholder="6-digit pincode"
            keyboardType="numeric"
            maxLength={6}
          />
          {errors.pincode && (
            <Text style={styles.errorText}>{errors.pincode}</Text>
          )}
        </View>

        {/* Future Enhancement Note */}
        <View style={styles.futureEnhancementContainer}>
          <Text style={styles.futureEnhancementTitle}>Future Enhancements:</Text>
          <Text style={styles.futureEnhancementText}>
            • Map integration for address selection
          </Text>
          <Text style={styles.futureEnhancementText}>
            • Address validation and auto-suggestions
          </Text>
          <Text style={styles.futureEnhancementText}>
            • GPS location detection
          </Text>
        </View>
      </ScrollView>

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={handleBack}
          disabled={isSubmitting}
        >
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[
            styles.continueButton,
            isSubmitting ? styles.disabledButton : null
          ]} 
          onPress={handleContinue}
          disabled={isSubmitting}
        >
          <Text style={styles.continueButtonText}>
            {isSubmitting ? 'Saving...' : 'Continue'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  content: {
    flex: 1,
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 50,
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#dc3545',
    borderWidth: 2,
  },
  errorText: {
    color: '#dc3545',
    fontSize: 14,
    marginTop: 4,
    marginLeft: 4,
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    flex: 0.48,
  },
  futureEnhancementContainer: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#007bff',
  },
  futureEnhancementTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 8,
  },
  futureEnhancementText: {
    fontSize: 13,
    color: '#6c757d',
    marginBottom: 4,
    paddingLeft: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  backButton: {
    backgroundColor: '#6c757d',
    padding: 16,
    borderRadius: 12,
    flex: 0.45,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  continueButton: {
    backgroundColor: '#000',
    padding: 16,
    borderRadius: 12,
    flex: 0.45,
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
});