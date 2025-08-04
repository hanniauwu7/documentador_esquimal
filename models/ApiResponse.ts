// Respuesta base de la API
export interface BaseApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
  errors?: Record<string, string[]>; // Para errores de validación
}

// Respuesta con paginación
export interface PaginatedApiResponse<T> extends BaseApiResponse<T> {
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Respuesta para desbloquear envíos
export interface UnlockShipmentApiResponse {
  success: boolean;
  data: {
    unlockedCount: number;
    failedShipments: string[];
    message: string;
    details?: Array<{
      shipmentId: string;
      shipment_number: string;
      success: boolean;
      error?: string;
    }>;
  };
  message?: string;
}

// Request para desbloquear envíos
export interface UnlockShipmentRequest {
  shipment_number: number;
}

// Respuesta de autenticación
export interface AuthApiResponse {
  success: boolean;
  data: {
    token: string;
    refreshToken?: string;
    user: {
      id: string;
      username: string;
      email?: string;
      role?: string;
    };
  };
  message?: string;
}

// Request de login
export interface LoginRequest {
  username: string;
  password: string;
}

// Tipos de error comunes
export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

// Estados de carga
export interface LoadingState {
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

// Filtros para búsqueda de envíos
export interface ShipmentFilters {
  status_id?: string;
  customer_name?: string;
  shipment_number?: string;
  username?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
}