import { EnhancedDocument } from '../context/QuickPrintContext';
import { Shop, OrderData } from '../types/quickPrint.types';

// Validation error interface
export interface ValidationError {
  field: string;
  message: string;
  documentId?: number;
}

// Validation result interface
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

// Document validation
export const validateDocuments = (documents: EnhancedDocument[]): ValidationResult => {
  const errors: ValidationError[] = [];

  // Check if at least one document exists
  if (!documents || documents.length === 0) {
    errors.push({
      field: 'documents',
      message: 'At least one document is required'
    });
    return { isValid: false, errors };
  }

  // Validate each document
  documents.forEach((doc, index) => {
    const documentNumber = index + 1;

    // Validate document name
    if (!doc.name || doc.name.trim() === '') {
      errors.push({
        field: 'name',
        message: `Document ${documentNumber}: Name is required`,
        documentId: doc.id
      });
    }

    // Validate paper size
    if (!doc.size || doc.size.trim() === '') {
      errors.push({
        field: 'size',
        message: `Document ${documentNumber}: Paper size is required`,
        documentId: doc.id
      });
    }

    // Validate texture
    if (!doc.texture || doc.texture.trim() === '') {
      errors.push({
        field: 'texture',
        message: `Document ${documentNumber}: Paper texture is required`,
        documentId: doc.id
      });
    }

    // Validate color mode
    if (!doc.colorMode || (doc.colorMode !== 'color' && doc.colorMode !== 'blackwhite')) {
      errors.push({
        field: 'colorMode',
        message: `Document ${documentNumber}: Print mode is required`,
        documentId: doc.id
      });
    }

    // Validate copies
    if (!doc.copies || doc.copies < 1) {
      errors.push({
        field: 'copies',
        message: `Document ${documentNumber}: At least 1 copy is required`,
        documentId: doc.id
      });
    } else if (doc.copies > 100) {
      errors.push({
        field: 'copies',
        message: `Document ${documentNumber}: Maximum 100 copies allowed`,
        documentId: doc.id
      });
    }

    // Validate uploaded file (for future implementation)
    // Currently we allow proceeding without actual file upload
    // but we can add this validation when file upload is implemented
    /*
    if (!doc.uploadedFile) {
      errors.push({
        field: 'uploadedFile',
        message: `Document ${documentNumber}: File upload is required`,
        documentId: doc.id
      });
    }
    */
  });

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Shop selection validation
export const validateShopSelection = (selectedShop: Shop | null): ValidationResult => {
  const errors: ValidationError[] = [];

  if (!selectedShop) {
    errors.push({
      field: 'selectedShop',
      message: 'Please select a print shop'
    });
  } else if (selectedShop.status === 'Closed') {
    errors.push({
      field: 'selectedShop',
      message: 'Selected shop is currently closed. Please choose another shop.'
    });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Address validation
export const validateAddress = (address: string): ValidationResult => {
  const errors: ValidationError[] = [];

  if (!address || address.trim() === '') {
    errors.push({
      field: 'address',
      message: 'Delivery address is required'
    });
  } else if (address.trim().length < 10) {
    errors.push({
      field: 'address',
      message: 'Please provide a complete address (minimum 10 characters)'
    });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Order data validation
export const validateOrderData = (orderData: OrderData): ValidationResult => {
  const errors: ValidationError[] = [];

  // Validate shop ID
  if (!orderData.shopId || orderData.shopId.trim() === '') {
    errors.push({
      field: 'shopId',
      message: 'Shop selection is required'
    });
  }

  // Validate user ID
  if (!orderData.userId || orderData.userId.trim() === '') {
    errors.push({
      field: 'userId',
      message: 'User authentication is required'
    });
  }

  // Validate order details
  if (!orderData.orderDetails) {
    errors.push({
      field: 'orderDetails',
      message: 'Order details are required'
    });
  } else {
    if (orderData.orderDetails.quantity < 1) {
      errors.push({
        field: 'quantity',
        message: 'Order quantity must be at least 1'
      });
    }

    if (orderData.orderDetails.totalPrice < 0) {
      errors.push({
        field: 'totalPrice',
        message: 'Invalid total price'
      });
    }

    if (!orderData.orderDetails.paymentMethod || orderData.orderDetails.paymentMethod.trim() === '') {
      errors.push({
        field: 'paymentMethod',
        message: 'Payment method is required'
      });
    }
  }

  // Validate delivery details if delivery is selected
  if (orderData.deliveryDetails && orderData.deliveryDetails.deliveryAddress) {
    const addressValidation = validateAddress(orderData.deliveryDetails.deliveryAddress);
    if (!addressValidation.isValid) {
      errors.push(...addressValidation.errors);
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Step-specific validation
export const validateStep = (
  step: string,
  documents: EnhancedDocument[],
  selectedShop: Shop | null,
  orderData: OrderData
): ValidationResult => {
  switch (step) {
    case 'document_config':
      return validateDocuments(documents);
    
    case 'document_edit':
      // For now, document editing is optional
      // We can add specific editing validation here if needed
      return { isValid: true, errors: [] };
    
    case 'shop_selection':
      return validateShopSelection(selectedShop);
    
    case 'shop_details':
      return validateShopSelection(selectedShop);
    
    case 'address_input':
      return validateAddress(orderData.deliveryDetails.deliveryAddress);
    
    case 'payment':
      const shopValidation = validateShopSelection(selectedShop);
      const orderValidation = validateOrderData(orderData);
      
      return {
        isValid: shopValidation.isValid && orderValidation.isValid,
        errors: [...shopValidation.errors, ...orderValidation.errors]
      };
    
    default:
      return { isValid: true, errors: [] };
  }
};

// Helper function to format validation errors for display
export const formatValidationErrors = (errors: ValidationError[]): string => {
  if (errors.length === 0) return '';
  
  if (errors.length === 1) {
    return errors[0].message;
  }
  
  return errors.map((error, index) => `${index + 1}. ${error.message}`).join('\n');
};

// Helper function to get errors for a specific document
export const getDocumentErrors = (errors: ValidationError[], documentId: number): ValidationError[] => {
  return errors.filter(error => error.documentId === documentId);
};

// Helper function to get general (non-document-specific) errors
export const getGeneralErrors = (errors: ValidationError[]): ValidationError[] => {
  return errors.filter(error => !error.documentId);
};