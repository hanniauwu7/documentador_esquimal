// Modelo base que viene de tu API
export interface ShipmentApiResponse {
  shipment_number: string;
  status_id: string;
  customer_name: string;
  username: string;
  created_at: string; // ISO string
}

// Modelo normalizado para usar en la app
export interface Shipment {
  id: string;
  shipmentNumber: string;
  customerName: string;
  status: 'blocked' | 'pending' | 'processing' | 'delivered' | 'impreso';
  date: string;
  items: number;
  username: string;
  createdAt: string;
  // Campos opcionales que podrías tener
  customerEmail?: string;
  address?: string;
  trackingNumber?: string;
  blockReason?: string;
  updatedAt?: string;
}

// Mapeo de estados de tu API a estados de la app
export const STATUS_MAPPING: Record<string, Shipment['status']> = {
  'impreso': 'pending',
  'bloqueado': 'blocked',
  'procesando': 'processing',
  'entregado': 'delivered',
  'pendiente': 'pending',
  // Agrega más mapeos según los estados que uses
};

// Función para convertir la respuesta de la API al modelo de la app
export const mapApiResponseToShipment = (apiResponse: ShipmentApiResponse): Shipment => {
  return {
    id: apiResponse.shipment_number, // Usando shipment_number como ID único
    shipmentNumber: apiResponse.shipment_number,
    customerName: apiResponse.customer_name,
    status: STATUS_MAPPING[apiResponse.status_id] || 'pending',
    date: new Date(apiResponse.created_at).toLocaleDateString('es-ES'),
    items: 1, // Valor por defecto, ajusta según tu lógica
    username: apiResponse.username,
    createdAt: apiResponse.created_at,
  };
};

// Función para convertir múltiples respuestas
export const mapApiResponseArrayToShipments = (apiResponses: ShipmentApiResponse[]): Shipment[] => {
  return apiResponses.map(mapApiResponseToShipment);
};

// Función para convertir de modelo de app a API (para requests)
export const mapShipmentToApiRequest = (shipment: Partial<Shipment>) => {
  return {
    shipment_number: shipment.shipmentNumber,
    status_id: shipment.status,
    customer_name: shipment.customerName,
    username: shipment.username,
  };
};