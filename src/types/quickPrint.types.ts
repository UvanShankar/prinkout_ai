
export interface Document {
    id: number;
    name: string;
    expanded: boolean;
    size: string;
    texture: string;
    uploadedFile?: any;
    copies?: number;
}

// Legacy PrintStep for backward compatibility
export type PrintStep = "init" | "shops" | "order_confirmation";

// Enhanced PrintStep type for new workflow
export type EnhancedPrintStep = 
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

export interface Shop {
    shopId: string;
    shopName: string;
    address: string;
    area: string;
    city: string;
    pincode: string;
    state_name: string;
    latitude: string;
    longitude: string;
    ownerName: string;
    mobile: string;
    email: string;
    openingTime: string;
    closingTime: string;
    workingDays: string[];
    servicesOffered: string[];
    fileFormats: string[];
    isDeliveryAvailable: boolean;
    isOnlineEnabled: boolean;
    isPickupAvailable: boolean;
    isVerified: boolean;
    createdAt: string;
    updatedAt: string;
    // Computed fields for display
    distance?: string;
    status?: string;
}

export interface OrderData {
    shopId: string;
    userId: string;
    status: string;
    totalPrice: string;
    paymentStatus: string;
    files: Array<{
        fileName: string;
        fileUrl: string;
        fileType: string;
    }>;
    orderDetails: {
        quantity: number;
        totalPrice: number;
        paymentMethod: string;
        colorPrint: boolean;
    };
    pickupDetails: {
        pickupDate: string;
        pickupLocation: string;
    };
    deliveryDetails: {
        deliveryDate: string;
        deliveryAddress: string;
    };
    // API response data for order confirmation
    apiResponse?: {
        orderId: string;
        orderNumber?: string;
        estimatedCompletion?: string;
        message?: string;
    };
}