import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Document, Shop, OrderData } from '../types/quickPrint.types';
import { ValidationError, ValidationResult, validateStep, validateDocuments, validateShopSelection, validateAddress, validateOrderData } from '../utils/validation';
import { FeedbackType } from '../components/ActionFeedback';

// Extended PrintStep type as per design document
export type PrintStep = 
  | "document_config" 
  | "document_edit" 
  | "shop_selection" 
  | "shop_details" 
  | "delivery_options" 
  | "address_input" 
  | "payment" 
  | "order_confirmation";

// Enhanced Document interface with editing options
export interface EnhancedDocument extends Document {
  copies: number;
  colorMode: 'color' | 'blackwhite';
  editingOptions?: {
    crop?: any;
    rotation: number;
    flip: 'none' | 'horizontal' | 'vertical';
    brightness: number;
    contrast: number;
  };
}

// Location data interface for nearby shops
export interface LocationData {
  latitude: number;
  longitude: number;
  distance: number;
  service: string;
}

// Error types
export interface QuickPrintError {
  type: 'validation' | 'network' | 'api' | 'unknown';
  message: string;
  step?: PrintStep;
  field?: string;
  code?: string;
  retryable?: boolean;
}

// Feedback types
export interface ActionFeedback {
  id: string;
  type: FeedbackType;
  message: string;
  visible: boolean;
  timestamp: number;
}

// Context State Interface
export interface QuickPrintState {
  currentStep: PrintStep;
  documents: EnhancedDocument[];
  selectedShop: Shop | null;
  orderData: OrderData;
  loading: boolean;
  loadingMessage: string;
  error: string | null;
  errorDetails: QuickPrintError | null;
  shopFilter: 'nearby' | 'pincode';
  userLocation?: LocationData;
  retryCount: number;
  // Shop search state
  shops: Shop[];
  searchPerformed: boolean;
  // Validation state
  validationErrors: ValidationError[];
  isStepValid: boolean;
  // Feedback state
  actionFeedback: ActionFeedback | null;
}

// Action types
export type QuickPrintAction =
  | { type: 'SET_CURRENT_STEP'; payload: PrintStep }
  | { type: 'UPDATE_DOCUMENTS'; payload: EnhancedDocument[] }
  | { type: 'SET_SELECTED_SHOP'; payload: Shop | null }
  | { type: 'UPDATE_ORDER_DATA'; payload: Partial<OrderData> }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_LOADING_MESSAGE'; payload: string }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_ERROR_DETAILS'; payload: QuickPrintError | null }
  | { type: 'SET_SHOP_FILTER'; payload: 'nearby' | 'pincode' }
  | { type: 'SET_USER_LOCATION'; payload: LocationData | undefined }
  | { type: 'INCREMENT_RETRY_COUNT' }
  | { type: 'RESET_RETRY_COUNT' }
  | { type: 'SET_SHOPS'; payload: Shop[] }
  | { type: 'SET_SEARCH_PERFORMED'; payload: boolean }
  | { type: 'CLEAR_SHOPS' }
  | { type: 'SET_VALIDATION_ERRORS'; payload: ValidationError[] }
  | { type: 'SET_STEP_VALIDITY'; payload: boolean }
  | { type: 'SET_ACTION_FEEDBACK'; payload: ActionFeedback | null }
  | { type: 'RESET_WORKFLOW' };

// Context interface
export interface QuickPrintContextType {
  state: QuickPrintState;
  setCurrentStep: (step: PrintStep) => void;
  updateDocuments: (documents: EnhancedDocument[]) => void;
  setSelectedShop: (shop: Shop | null) => void;
  updateOrderData: (data: Partial<OrderData>) => void;
  setLoading: (loading: boolean, message?: string) => void;
  setError: (error: string | null) => void;
  setErrorDetails: (error: QuickPrintError | null) => void;
  setShopFilter: (filter: 'nearby' | 'pincode') => void;
  setUserLocation: (location: LocationData | undefined) => void;
  incrementRetryCount: () => void;
  resetRetryCount: () => void;
  resetWorkflow: () => void;
  // Shop search methods
  setShops: (shops: Shop[]) => void;
  setSearchPerformed: (performed: boolean) => void;
  clearShops: () => void;
  // Helper methods for error handling
  handleApiError: (error: any, step?: PrintStep) => void;
  handleNetworkError: (error: any, step?: PrintStep) => void;
  handleValidationError: (message: string, field?: string, step?: PrintStep) => void;
  clearErrors: () => void;
  // Validation methods
  validateCurrentStep: () => ValidationResult;
  validateAndProceed: (nextStep: PrintStep) => boolean;
  setValidationErrors: (errors: ValidationError[]) => void;
  clearValidationErrors: () => void;
  getDocumentValidationErrors: (documentId: number) => ValidationError[];
  // Feedback methods
  showFeedback: (type: FeedbackType, message: string) => void;
  hideFeedback: () => void;
}

// Initial state
const initialState: QuickPrintState = {
  currentStep: "document_config",
  documents: [
    { 
      id: 1, 
      name: 'Document 1', 
      expanded: true, 
      size: '', 
      texture: '',
      copies: 1,
      colorMode: 'color',
      editingOptions: {
        rotation: 0,
        flip: 'none',
        brightness: 0,
        contrast: 0,
      }
    }
  ],
  selectedShop: null,
  orderData: {
    shopId: "",
    userId: "userId", // This should come from auth context
    status: "pending",
    totalPrice: "0",
    paymentStatus: "pending",
    files: [],
    orderDetails: {
      quantity: 1,
      totalPrice: 0,
      paymentMethod: "UPI",
      colorPrint: false
    },
    pickupDetails: {
      pickupDate: "",
      pickupLocation: "Shop Front Desk"
    },
    deliveryDetails: {
      deliveryDate: "",
      deliveryAddress: ""
    },
    apiResponse: undefined
  },
  loading: false,
  loadingMessage: 'Loading...',
  error: null,
  errorDetails: null,
  shopFilter: 'pincode',
  userLocation: undefined,
  retryCount: 0,
  // Shop search state
  shops: [],
  searchPerformed: false,
  // Validation state
  validationErrors: [],
  isStepValid: false,
  // Feedback state
  actionFeedback: null,
};

// Reducer function
function quickPrintReducer(state: QuickPrintState, action: QuickPrintAction): QuickPrintState {
  switch (action.type) {
    case 'SET_CURRENT_STEP':
      return { ...state, currentStep: action.payload };
    
    case 'UPDATE_DOCUMENTS':
      return { ...state, documents: action.payload };
    
    case 'SET_SELECTED_SHOP':
      return { ...state, selectedShop: action.payload };
    
    case 'UPDATE_ORDER_DATA':
      return { 
        ...state, 
        orderData: { ...state.orderData, ...action.payload }
      };
    
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_LOADING_MESSAGE':
      return { ...state, loadingMessage: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'SET_ERROR_DETAILS':
      return { ...state, errorDetails: action.payload };
    
    case 'SET_SHOP_FILTER':
      return { ...state, shopFilter: action.payload };
    
    case 'SET_USER_LOCATION':
      return { ...state, userLocation: action.payload };
    
    case 'INCREMENT_RETRY_COUNT':
      return { ...state, retryCount: state.retryCount + 1 };
    
    case 'RESET_RETRY_COUNT':
      return { ...state, retryCount: 0 };
    
    case 'SET_SHOPS':
      return { ...state, shops: action.payload };
    
    case 'SET_SEARCH_PERFORMED':
      return { ...state, searchPerformed: action.payload };
    
    case 'CLEAR_SHOPS':
      return { ...state, shops: [], searchPerformed: false };
    
    case 'SET_VALIDATION_ERRORS':
      return { ...state, validationErrors: action.payload };
    
    case 'SET_STEP_VALIDITY':
      return { ...state, isStepValid: action.payload };
    
    case 'SET_ACTION_FEEDBACK':
      return { ...state, actionFeedback: action.payload };
    
    case 'RESET_WORKFLOW':
      return initialState;
    
    default:
      return state;
  }
}

// Create context
const QuickPrintContext = createContext<QuickPrintContextType | undefined>(undefined);

// Provider component
export interface QuickPrintProviderProps {
  children: ReactNode;
}

export function QuickPrintProvider({ children }: QuickPrintProviderProps) {
  const [state, dispatch] = useReducer(quickPrintReducer, initialState);

  // Action creators
  const setCurrentStep = (step: PrintStep) => {
    dispatch({ type: 'SET_CURRENT_STEP', payload: step });
  };

  const updateDocuments = (documents: EnhancedDocument[]) => {
    dispatch({ type: 'UPDATE_DOCUMENTS', payload: documents });
  };

  const setSelectedShop = (shop: Shop | null) => {
    dispatch({ type: 'SET_SELECTED_SHOP', payload: shop });
  };

  const updateOrderData = (data: Partial<OrderData>) => {
    dispatch({ type: 'UPDATE_ORDER_DATA', payload: data });
  };

  const setLoading = (loading: boolean, message: string = 'Loading...') => {
    dispatch({ type: 'SET_LOADING', payload: loading });
    if (loading) {
      dispatch({ type: 'SET_LOADING_MESSAGE', payload: message });
    }
  };

  const setError = (error: string | null) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  };

  const setErrorDetails = (error: QuickPrintError | null) => {
    dispatch({ type: 'SET_ERROR_DETAILS', payload: error });
  };

  const setShopFilter = (filter: 'nearby' | 'pincode') => {
    dispatch({ type: 'SET_SHOP_FILTER', payload: filter });
  };

  const setUserLocation = (location: LocationData | undefined) => {
    dispatch({ type: 'SET_USER_LOCATION', payload: location });
  };

  const incrementRetryCount = () => {
    dispatch({ type: 'INCREMENT_RETRY_COUNT' });
  };

  const resetRetryCount = () => {
    dispatch({ type: 'RESET_RETRY_COUNT' });
  };

  const resetWorkflow = () => {
    dispatch({ type: 'RESET_WORKFLOW' });
  };

  // Shop search methods
  const setShops = (shops: Shop[]) => {
    dispatch({ type: 'SET_SHOPS', payload: shops });
  };

  const setSearchPerformed = (performed: boolean) => {
    dispatch({ type: 'SET_SEARCH_PERFORMED', payload: performed });
  };

  const clearShops = () => {
    dispatch({ type: 'CLEAR_SHOPS' });
  };

  // Helper methods for error handling
  const handleApiError = (error: any, step?: PrintStep) => {
    const errorDetails: QuickPrintError = {
      type: 'api',
      message: error?.message || 'An API error occurred',
      step,
      code: error?.code,
      retryable: true,
    };

    setError(errorDetails.message);
    setErrorDetails(errorDetails);
    console.error('API Error:', error, 'Step:', step);
  };

  const handleNetworkError = (error: any, step?: PrintStep) => {
    let message = 'Network error. Please check your internet connection.';
    
    if (error?.message?.includes('timeout')) {
      message = 'Request timed out. Please try again.';
    } else if (error?.message?.includes('fetch')) {
      message = 'Unable to connect to server. Please check your connection.';
    }

    const errorDetails: QuickPrintError = {
      type: 'network',
      message,
      step,
      retryable: true,
    };

    setError(errorDetails.message);
    setErrorDetails(errorDetails);
    console.error('Network Error:', error, 'Step:', step);
  };

  const handleValidationError = (message: string, field?: string, step?: PrintStep) => {
    const errorDetails: QuickPrintError = {
      type: 'validation',
      message,
      step,
      field,
      retryable: false,
    };

    setError(errorDetails.message);
    setErrorDetails(errorDetails);
    console.warn('Validation Error:', message, 'Field:', field, 'Step:', step);
  };

  const clearErrors = () => {
    setError(null);
    setErrorDetails(null);
    resetRetryCount();
  };

  // Validation methods
  const setValidationErrors = (errors: ValidationError[]) => {
    dispatch({ type: 'SET_VALIDATION_ERRORS', payload: errors });
    dispatch({ type: 'SET_STEP_VALIDITY', payload: errors.length === 0 });
  };

  const clearValidationErrors = () => {
    dispatch({ type: 'SET_VALIDATION_ERRORS', payload: [] });
    dispatch({ type: 'SET_STEP_VALIDITY', payload: true });
  };

  const validateCurrentStep = (): ValidationResult => {
    const result = validateStep(
      state.currentStep,
      state.documents,
      state.selectedShop,
      state.orderData
    );
    
    setValidationErrors(result.errors);
    return result;
  };

  const validateAndProceed = (nextStep: PrintStep): boolean => {
    const validation = validateCurrentStep();
    
    if (!validation.isValid) {
      // Show validation errors
      const errorMessage = validation.errors.length === 1 
        ? validation.errors[0].message
        : `Please fix ${validation.errors.length} validation errors before proceeding.`;
      
      handleValidationError(errorMessage, undefined, state.currentStep);
      return false;
    }
    
    // Clear any previous errors and proceed
    clearErrors();
    clearValidationErrors();
    setCurrentStep(nextStep);
    return true;
  };

  const getDocumentValidationErrors = (documentId: number): ValidationError[] => {
    return state.validationErrors.filter(error => error.documentId === documentId);
  };

  // Feedback methods
  const showFeedback = (type: FeedbackType, message: string) => {
    const feedback: ActionFeedback = {
      id: Date.now().toString(),
      type,
      message,
      visible: true,
      timestamp: Date.now(),
    };
    dispatch({ type: 'SET_ACTION_FEEDBACK', payload: feedback });
  };

  const hideFeedback = () => {
    dispatch({ type: 'SET_ACTION_FEEDBACK', payload: null });
  };

  const contextValue: QuickPrintContextType = {
    state,
    setCurrentStep,
    updateDocuments,
    setSelectedShop,
    updateOrderData,
    setLoading,
    setError,
    setErrorDetails,
    setShopFilter,
    setUserLocation,
    incrementRetryCount,
    resetRetryCount,
    resetWorkflow,
    // Shop search methods
    setShops,
    setSearchPerformed,
    clearShops,
    handleApiError,
    handleNetworkError,
    handleValidationError,
    clearErrors,
    // Validation methods
    validateCurrentStep,
    validateAndProceed,
    setValidationErrors,
    clearValidationErrors,
    getDocumentValidationErrors,
    // Feedback methods
    showFeedback,
    hideFeedback,
  };

  return (
    <QuickPrintContext.Provider value={contextValue}>
      {children}
    </QuickPrintContext.Provider>
  );
}

// Custom hook for easy access to context
export function useQuickPrint(): QuickPrintContextType {
  const context = useContext(QuickPrintContext);
  if (context === undefined) {
    throw new Error('useQuickPrint must be used within a QuickPrintProvider');
  }
  return context;
}