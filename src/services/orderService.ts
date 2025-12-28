import { ApiClient, ApiResponse } from './apiConfig';
import { OrderData } from '../types/quickPrint.types';

// Order API response interface
interface OrderApiResponse {
  orderId: string;
  orderNumber: string;
  estimatedCompletion: string;
  message: string;
  status: string;
}

export class OrderService {
  /**
   * Create a new order
   * Endpoint: POST /api/v1/orders
   */
  static async createOrder(orderData: OrderData): Promise<ApiResponse<OrderApiResponse>> {
    try {
      // Validate required fields
      if (!orderData.shopId) {
        return {
          success: false,
          error: {
            message: 'Shop ID is required',
            code: 'VALIDATION_ERROR',
          },
        };
      }

      if (!orderData.files || orderData.files.length === 0) {
        return {
          success: false,
          error: {
            message: 'At least one file is required',
            code: 'VALIDATION_ERROR',
          },
        };
      }

      const response = await ApiClient.post<OrderApiResponse>('/api/v1/orders', orderData);

      if (!response.success) {
        return {
          success: false,
          error: response.error,
        };
      }

      return {
        success: true,
        data: response.data,
        message: response.message || 'Order created successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to create order',
          code: 'ORDER_SERVICE_ERROR',
        },
      };
    }
  }

  /**
   * Get order by ID
   * Endpoint: GET /api/v1/orders/{orderId}
   */
  static async getOrderById(orderId: string): Promise<ApiResponse<OrderData>> {
    try {
      if (!orderId || orderId.trim().length === 0) {
        return {
          success: false,
          error: {
            message: 'Order ID is required',
            code: 'VALIDATION_ERROR',
          },
        };
      }

      const response = await ApiClient.get<OrderData>(`/api/v1/orders/${orderId.trim()}`);

      return response;
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to fetch order details',
          code: 'ORDER_SERVICE_ERROR',
        },
      };
    }
  }

  /**
   * Mock success response for testing
   */
  static async mockSuccessResponse(): Promise<ApiResponse<OrderApiResponse>> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return {
      success: true,
      data: {
        orderId: `ORD-${Date.now()}`,
        orderNumber: `QP${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
        estimatedCompletion: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        message: 'Order created successfully',
        status: 'confirmed'
      },
      message: 'Order created successfully'
    };
  }

  /**
   * Mock error response for testing
   */
  static async mockErrorResponse(): Promise<ApiResponse<OrderApiResponse>> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      success: false,
      error: {
        message: 'Payment processing failed. Please try again.',
        code: 'PAYMENT_ERROR'
      }
    };
  }
}