// Configuración de la API
import {
    API_BASE_URL,
    API_TIMEOUT,
    APP_ENV,
    DEBUG_MODE,
    ENABLE_LOGS,
    ENABLE_MOCK_DATA,
    TOKEN_STORAGE_KEY,
    USERNAME_STORAGE_KEY,
} from '@env';

export const API_CONFIG = {
  // URL base desde variables de entorno
  BASE_URL: API_BASE_URL || 'https://develop.api.ibweb.mx',
  
  // Configuración de entorno
  ENVIRONMENT: APP_ENV || 'development',
  IS_DEVELOPMENT: APP_ENV === 'development',
  IS_STAGING: APP_ENV === 'staging',
  IS_PRODUCTION: APP_ENV === 'production',
  
  // Configuración de debug
  DEBUG_MODE: DEBUG_MODE === 'true',
  ENABLE_LOGS: ENABLE_LOGS === 'true',
  ENABLE_MOCK_DATA: ENABLE_MOCK_DATA === 'true',
  
  // Endpoints específicos
  ENDPOINTS: {
    // Autenticación
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH_TOKEN: '/auth/refresh',
    
    // Envíos (adaptados a tu API real)
    SHIPMENTS: '/warehouse/shipments',
    UNLOCK_SHIPMENT: '/warehouse/shipment/lock', // + /{id} para DELETE
    SHIPMENT_DETAILS: '/warehouse/shipment', // + /{id}
    
    // Documentación
    DOCUMENT_SHIPMENT: '/warehouse/shipment/document', // + /{id}
    SCAN_BARCODE: '/warehouse/shipment/scan',
  },
  
  // Configuración de timeouts
  TIMEOUT: parseInt(API_TIMEOUT || '10000'),
  
  // Headers por defecto
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  
  // Claves de almacenamiento
  STORAGE_KEYS: {
    TOKEN: TOKEN_STORAGE_KEY || 'userToken',
    USERNAME: USERNAME_STORAGE_KEY || 'username',
  },
};

// Ejemplo de estructura de respuesta esperada de tu API
export interface ApiResponseStructure {
  // Para obtener envíos bloqueados
  getBlockedShipments: {
    success: boolean;
    data: Array<{
      id: string;
      shipmentNumber: string;
      customerName: string;
      customerEmail: string;
      status: 'blocked' | 'pending' | 'processing' | 'delivered';
      date: string; // ISO string
      items: number;
      address: string;
      trackingNumber?: string;
      blockReason?: string;
      createdAt: string;
      updatedAt: string;
    }>;
    pagination?: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    message?: string;
  };
  
  // Para desbloquear envíos
  unlockShipments: {
    success: boolean;
    data: {
      unlockedCount: number;
      failedShipments: string[]; // IDs de envíos que no se pudieron desbloquear
      message: string;
      details?: Array<{
        shipmentId: string;
        success: boolean;
        error?: string;
      }>;
    };
    message?: string;
  };
}

// Ejemplo de cómo debería verse tu API backend
export const API_EXAMPLES = {
  // GET /api/shipments?status=blocked&search=ENV-001
  getBlockedShipments: `
    GET ${API_CONFIG.BASE_URL}/shipments?status=blocked&search=ENV-001
    Authorization: Bearer <token>
    
    Response:
    {
      "success": true,
      "data": [
        {
          "id": "123",
          "shipmentNumber": "ENV-001",
          "customerName": "Juan Pérez",
          "customerEmail": "juan@email.com",
          "status": "blocked",
          "date": "2024-01-15T10:30:00Z",
          "items": 3,
          "address": "Calle 123, Ciudad",
          "blockReason": "Pago pendiente",
          "createdAt": "2024-01-15T08:00:00Z",
          "updatedAt": "2024-01-15T10:30:00Z"
        }
      ],
      "pagination": {
        "page": 1,
        "limit": 50,
        "total": 1,
        "totalPages": 1
      }
    }
  `,
  
  // POST /api/shipments/unlock
  unlockShipments: `
    POST ${API_CONFIG.BASE_URL}/shipments/unlock
    Authorization: Bearer <token>
    Content-Type: application/json
    
    Body:
    {
      "shipmentIds": ["123", "456", "789"],
      "reason": "Desbloqueado desde la aplicación móvil",
      "userId": "user-123"
    }
    
    Response:
    {
      "success": true,
      "data": {
        "unlockedCount": 2,
        "failedShipments": ["789"],
        "message": "2 envíos desbloqueados correctamente, 1 falló",
        "details": [
          {
            "shipmentId": "123",
            "success": true
          },
          {
            "shipmentId": "456", 
            "success": true
          },
          {
            "shipmentId": "789",
            "success": false,
            "error": "Envío ya procesado"
          }
        ]
      }
    }
  `,
};

// Función helper para construir URLs con parámetros
export const buildApiUrl = (endpoint: string, params?: Record<string, string>) => {
  let url = API_CONFIG.BASE_URL + endpoint;
  
  if (params) {
    Object.keys(params).forEach(key => {
      url = url.replace(`:${key}`, params[key]);
    });
  }
  
  return url;
};

// Ejemplo de uso:
// buildApiUrl(API_CONFIG.ENDPOINTS.SHIPMENT_DETAILS, { id: '123' })
// Resultado: 'https://tu-servidor.com/api/shipments/123'