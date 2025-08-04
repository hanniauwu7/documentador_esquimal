import { API_CONFIG } from '@/config/api';
import {
  BaseApiResponse,
  ShipmentFilters,
  UnlockShipmentApiResponse
} from '@/models/ApiResponse';
import {
  Shipment,
  ShipmentApiResponse,
  mapApiResponseArrayToShipments,
  mapApiResponseToShipment
} from '@/models/Shipment';

// Configuración base de la API
const API_BASE_URL = API_CONFIG.BASE_URL;

class ShipmentService {
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<BaseApiResponse<T>> {
    try {
      // Obtener token de autenticación (si lo tienes guardado)
      const token = await this.getAuthToken();

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API Error:', error);
      return {
        success: false,
        data: null as T,
        error: error instanceof Error ? error.message : 'Error desconocido',
      };
    }
  }

  private async getAuthToken(): Promise<string | null> {
    try {
      // Si estás usando AsyncStorage para guardar el token
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      return await AsyncStorage.getItem('userToken');
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }

  // Obtener todos los envíos
  async getShipments(filters?: ShipmentFilters): Promise<BaseApiResponse<Shipment[]>> {
    const queryParams = new URLSearchParams();

    if (filters?.status_id) queryParams.append('status_id', filters.status_id);
    if (filters?.customer_name) queryParams.append('customer_name', filters.customer_name);
    if (filters?.shipment_number) queryParams.append('shipment_number', filters.shipment_number);
    if (filters?.username) queryParams.append('username', filters.username);
    if (filters?.date_from) queryParams.append('date_from', filters.date_from);
    if (filters?.date_to) queryParams.append('date_to', filters.date_to);
    if (filters?.page) queryParams.append('page', filters.page.toString());
    if (filters?.limit) queryParams.append('limit', filters.limit.toString());

    const endpoint = `/shipments${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

    try {
      const response = await this.makeRequest<ShipmentApiResponse[]>(endpoint, {
        method: 'GET',
      });

      if (response.success && response.data) {
        // Convertir la respuesta de la API al modelo de la app
        const mappedShipments = mapApiResponseArrayToShipments(response.data);
        return {
          success: true,
          data: mappedShipments,
          message: response.message,
        };
      }

      return {
        success: false,
        data: [],
        error: response.error || 'Error al obtener envíos',
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Error desconocido',
      };
    }
  }

  // Obtener solo envíos bloqueados
  async getBlockedShipments(search?: string): Promise<BaseApiResponse<Shipment[]>> {
    const queryParams = new URLSearchParams();

    // Agregar filtros de búsqueda si existen
    if (search) {
      if (search.match(/^\d+$/)) {
        // Si es solo números, buscar por shipment_number
        queryParams.append('shipment_number', search);
      } else {
        // Si tiene letras, buscar por customer_name
        queryParams.append('customer_name', search);
      }
    }

    const endpoint = `/warehouse/shipments${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

    try {
      const response = await this.makeRequest<ShipmentApiResponse[]>(endpoint, {
        method: 'GET',
      });

      if (response.success && response.data) {
        // Filtrar solo los envíos bloqueados y convertir
        const blockedShipments = response.data.filter(ship => ship.status_id === 'bloqueado' || ship.status_id === 'blocked');
        const mappedShipments = mapApiResponseArrayToShipments(blockedShipments);
        return {
          success: true,
          data: mappedShipments,
          message: response.message,
        };
      }

      return {
        success: false,
        data: [],
        error: response.error || 'Error al obtener envíos bloqueados',
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Error desconocido',
      };
    }
  }

  // Desbloquear UN envío específico (tu API solo permite uno a la vez)
  async unlockSingleShipment(shipmentNumber: string): Promise<BaseApiResponse<{ success: boolean; message: string }>> {
    try {
      const response = await this.makeRequest<any>(`/warehouse/shipment/lock/${shipmentNumber}`, {
        method: 'DELETE',
      });

      return {
        success: response.success !== false, // Si no hay error, es exitoso
        data: {
          success: response.success !== false,
          message: response.message || 'Envío desbloqueado correctamente'
        },
        message: response.message,
      };
    } catch (error) {
      return {
        success: false,
        data: {
          success: false,
          message: error instanceof Error ? error.message : 'Error al desbloquear envío'
        },
        error: error instanceof Error ? error.message : 'Error desconocido',
      };
    }
  }

  // Desbloquear múltiples envíos (uno por uno)
  async unlockMultipleShipments(shipmentNumbers: string[]): Promise<UnlockShipmentApiResponse> {
    const results = {
      unlockedCount: 0,
      failedShipments: [] as string[],
      details: [] as Array<{ shipmentId: string; shipment_number: string; success: boolean; error?: string }>,
    };

    for (const shipmentNumber of shipmentNumbers) {
      try {
        const response = await this.unlockSingleShipment(shipmentNumber);

        if (response.success) {
          results.unlockedCount++;
          results.details.push({
            shipmentId: shipmentNumber,
            shipment_number: shipmentNumber,
            success: true
          });
        } else {
          results.failedShipments.push(shipmentNumber);
          results.details.push({
            shipmentId: shipmentNumber,
            shipment_number: shipmentNumber,
            success: false,
            error: response.error || 'Error desconocido'
          });
        }
      } catch (error) {
        results.failedShipments.push(shipmentNumber);
        results.details.push({
          shipmentId: shipmentNumber,
          shipment_number: shipmentNumber,
          success: false,
          error: error instanceof Error ? error.message : 'Error desconocido'
        });
      }
    }

    return {
      success: results.unlockedCount > 0,
      data: {
        unlockedCount: results.unlockedCount,
        failedShipments: results.failedShipments,
        message: `${results.unlockedCount} envío(s) desbloqueado(s), ${results.failedShipments.length} fallaron`,
        details: results.details
      },
      message: `Proceso completado: ${results.unlockedCount}/${shipmentNumbers.length} envíos desbloqueados`
    };
  }

  // Obtener detalles de un envío específico
  async getShipmentDetails(shipmentNumber: string): Promise<BaseApiResponse<Shipment>> {
    try {
      const response = await this.makeRequest<ShipmentApiResponse>(`/shipments/${shipmentNumber}`, {
        method: 'GET',
      });

      if (response.success && response.data) {
        const mappedShipment = mapApiResponseToShipment(response.data);
        return {
          success: true,
          data: mappedShipment,
          message: response.message,
        };
      }

      return {
        success: false,
        data: {} as Shipment,
        error: response.error || 'Error al obtener detalles del envío',
      };
    } catch (error) {
      return {
        success: false,
        data: {} as Shipment,
        error: error instanceof Error ? error.message : 'Error desconocido',
      };
    }
  }

  // Actualizar estado de un envío
  async updateShipmentStatus(
    shipmentNumber: string,
    statusId: string,
    reason?: string
  ): Promise<BaseApiResponse<Shipment>> {
    try {
      const response = await this.makeRequest<ShipmentApiResponse>(`/shipments/${shipmentNumber}/status`, {
        method: 'PUT',
        body: JSON.stringify({
          status_id: statusId,
          reason,
          username: await this.getCurrentUsername()
        }),
      });

      if (response.success && response.data) {
        const mappedShipment = mapApiResponseToShipment(response.data);
        return {
          success: true,
          data: mappedShipment,
          message: response.message,
        };
      }

      return {
        success: false,
        data: {} as Shipment,
        error: response.error || 'Error al actualizar estado del envío',
      };
    } catch (error) {
      return {
        success: false,
        data: {} as Shipment,
        error: error instanceof Error ? error.message : 'Error desconocido',
      };
    }
  }

  // Obtener el username actual del usuario logueado
  private async getCurrentUsername(): Promise<string> {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      return await AsyncStorage.getItem('username') || 'unknown';
    } catch (error) {
      return 'unknown';
    }
  }
}

// Exportar una instancia singleton
export const shipmentService = new ShipmentService();

// Hook personalizado para usar en React components
export const useShipmentService = () => {
  return shipmentService;
};