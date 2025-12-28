import { ApiClient, ApiResponse } from './apiConfig';
import { Shop, LocationData } from '../types/quickPrint.types';

// Shop API response interfaces
interface ShopApiResponse {
  data: Shop[];
  total?: number;
  page?: number;
  limit?: number;
}

interface NearbyShopsRequest {
  latitude: number;
  longitude: number;
  distance: number;
  service: string;
}

export class ShopService {

  static async getShopsByPincode(pincode: string): Promise<ApiResponse<Shop[]>> {
    try {
      // Validate pincode format (basic validation)
      if (!pincode || pincode.trim().length === 0) {
        return {
          success: false,
          error: {
            message: 'Pincode is required',
            code: 'VALIDATION_ERROR',
          },
        };
      }

      // Remove any spaces and validate pincode format (6 digits for Indian pincode)
      const cleanPincode = pincode.trim();
      if (!/^\d{6}$/.test(cleanPincode)) {
        return {
          success: false,
          error: {
            message: 'Invalid pincode format. Please enter a 6-digit pincode.',
            code: 'VALIDATION_ERROR',
          },
        };
      }

      const response = await ApiClient.get<ShopApiResponse>(`/api/v1/shops/pincode/${cleanPincode}`);

      if (!response.success) {
        return {
          success: false,
          error: response.error,
        };
      }

      // Handle different possible response formats
      let shops: Shop[] = [];
      
      if (response.data) {
        if (Array.isArray(response.data.data)) {
          shops = response.data.data;
        } else if (Array.isArray(response.data)) {
          shops = response.data;
        } else {
          console.warn('Unexpected API response format:', response.data);
          shops = [];
        }
      }

      return {
        success: true,
        data: shops,
        message: response.message || `Found ${shops.length} shops for pincode ${cleanPincode}`,
      };
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to fetch shops by pincode',
          code: 'SHOP_SERVICE_ERROR',
        },
      };
    }
  }

  static async getNearbyShops(locationData: LocationData): Promise<ApiResponse<Shop[]>> {
    try {
      // Validate location data
      if (!locationData.latitude || !locationData.longitude) {
        return {
          success: false,
          error: {
            message: 'Latitude and longitude are required',
            code: 'VALIDATION_ERROR',
          },
        };
      }

      if (locationData.distance <= 0) {
        return {
          success: false,
          error: {
            message: 'Distance must be greater than 0',
            code: 'VALIDATION_ERROR',
          },
        };
      }

      const requestBody: NearbyShopsRequest = {
        latitude: locationData.latitude,
        longitude: locationData.longitude,
        distance: locationData.distance,
        service: locationData.service || 'printing',
      };

      const response = await ApiClient.post<ShopApiResponse>('/api/v1/shops/nearby', requestBody);

      if (!response.success) {
        return {
          success: false,
          error: response.error,
        };
      }

      // Handle different possible response formats
      let shops: Shop[] = [];

      if (response.data) {
        // Check if response.data has a data property with shops array
        if (Array.isArray(response.data.data)) {
          shops = response.data.data;
        } else if (Array.isArray(response.data)) {
          shops = response.data;
        } else {
          console.warn('Unexpected API response format:', response.data);
          shops = [];
        }
      }

      return {
        success: true,
        data: shops,
        message: response.message || `Found ${shops.length} nearby shops`,
      };
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to fetch nearby shops',
          code: 'SHOP_SERVICE_ERROR',
        },
      };
    }
  }

  /**
   * Get shop details by ID (utility method for future use)
   */
  static async getShopById(shopId: string): Promise<ApiResponse<Shop>> {
    try {
      if (!shopId || shopId.trim().length === 0) {
        return {
          success: false,
          error: {
            message: 'Shop ID is required',
            code: 'VALIDATION_ERROR',
          },
        };
      }

      const response = await ApiClient.get<Shop>(`/api/v1/shops/${shopId.trim()}`);

      return response;
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to fetch shop details',
          code: 'SHOP_SERVICE_ERROR',
        },
      };
    }
  }

  /**
   * Test API connectivity (utility method for debugging)
   */
  static async testApiConnection(): Promise<ApiResponse<any>> {
    try {
      // Test with a simple API call
      const response = await ApiClient.get<any>('/api/v1/shops/pincode/560001');
      return response;
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'API connection test failed',
          code: 'CONNECTION_TEST_ERROR',
        },
      };
    }
  }
}