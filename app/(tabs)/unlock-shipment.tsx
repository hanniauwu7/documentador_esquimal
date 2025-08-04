import CustomDrawer from '@/components/CustomDrawer';
import { Shipment } from '@/models/Shipment';
import { shipmentService } from '@/services/shipmentService';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function UnlockShipmentScreen() {
    const [shipments, setShipments] = useState<Shipment[]>([]);
    const [filteredShipments, setFilteredShipments] = useState<Shipment[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [unlockingShipment, setUnlockingShipment] = useState<string | null>(null);

    // Cargar envíos desde la API
    const loadShipments = useCallback(async (search?: string) => {
        setLoading(true);
        try {
            const response = await shipmentService.getBlockedShipments(search);

            if (response.success && response.data) {
                setShipments(response.data);
                setFilteredShipments(response.data);
            } else {
                // Fallback a datos mock si la API falla
                console.warn('API failed, using mock data:', response.error);
                const mockShipments: Shipment[] = [
                    {
                        id: '1',
                        shipmentNumber: 'ENV-001',
                        customerName: 'Juan Pérez',
                        status: 'blocked',
                        date: '2024-01-15',
                        items: 3,
                        username: 'admin',
                        createdAt: '2024-01-15T10:00:00Z',
                    },
                    {
                        id: '2',
                        shipmentNumber: 'ENV-002',
                        customerName: 'María García',
                        status: 'blocked',
                        date: '2024-01-16',
                        items: 1,
                        username: 'admin',
                        createdAt: '2024-01-16T10:00:00Z',
                    },
                    {
                        id: '3',
                        shipmentNumber: 'ENV-003',
                        customerName: 'Carlos López',
                        status: 'blocked',
                        date: '2024-01-17',
                        items: 5,
                        username: 'admin',
                        createdAt: '2024-01-17T10:00:00Z',
                    },
                    {
                        id: '4',
                        shipmentNumber: 'ENV-004',
                        customerName: 'Ana Martínez',
                        status: 'blocked',
                        date: '2024-01-18',
                        items: 2,
                        username: 'admin',
                        createdAt: '2024-01-18T10:00:00Z',
                    },
                    {
                        id: '5',
                        shipmentNumber: 'ENV-005',
                        customerName: 'Roberto Silva',
                        status: 'blocked',
                        date: '2024-01-19',
                        items: 4,
                        username: 'admin',
                        createdAt: '2024-01-19T10:00:00Z',
                    },
                ];
                setShipments(mockShipments);
                setFilteredShipments(mockShipments);
            }
        } catch (error) {
            console.error('Error loading shipments:', error);
            Alert.alert('Error', 'Error de conexión. Usando datos de ejemplo.');
        } finally {
            setLoading(false);
        }
    }, []);

    // Cargar datos al montar el componente
    useEffect(() => {
        loadShipments();
    }, [loadShipments]);

    // Filtrar envíos basado en la búsqueda (con debounce para API)
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (searchQuery.trim() === '') {
                setFilteredShipments(shipments);
            } else {
                // Opción 1: Filtrar localmente
                const filtered = shipments.filter(
                    (shipment) =>
                        shipment.shipmentNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        shipment.customerName.toLowerCase().includes(searchQuery.toLowerCase())
                );
                setFilteredShipments(filtered);

                // Opción 2: Buscar en la API (descomenta si prefieres buscar en servidor)
                // loadShipments(searchQuery);
            }
        }, 300); // Debounce de 300ms

        return () => clearTimeout(timeoutId);
    }, [searchQuery, shipments]);

    // Función para desbloquear un solo envío
    const handleUnlockSingleShipment = async (shipmentNumber: string) => {
        setUnlockingShipment(shipmentNumber);
        try {
            const response = await shipmentService.unlockSingleShipment(shipmentNumber);

            if (response.success) {
                Alert.alert('Éxito', 'Envío desbloqueado correctamente');

                // Actualizar la lista local
                const updatedShipments = shipments.map(shipment => {
                    if (shipment.shipmentNumber === shipmentNumber) {
                        return { ...shipment, status: 'pending' as const };
                    }
                    return shipment;
                });

                setShipments(updatedShipments);
            } else {
                Alert.alert('Error', response.error || 'No se pudo desbloquear el envío');
            }
        } catch (error) {
            console.error('Error unlocking single shipment:', error);
            Alert.alert('Error', 'Error de conexión. Intenta nuevamente.');
        } finally {
            setUnlockingShipment(null);
        }
    };

    // Función para refrescar la lista
    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadShipments(searchQuery);
        setRefreshing(false);
    }, [loadShipments, searchQuery]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'blocked':
                return '#dc3545';
            case 'pending':
                return '#ffc107';
            case 'processing':
                return '#28a745';
            default:
                return '#6c757d';
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'blocked':
                return 'Bloqueado';
            case 'pending':
                return 'Pendiente';
            case 'processing':
                return 'Procesando';
            default:
                return 'Desconocido';
        }
    };

    const renderShipmentItem = ({ item }: { item: Shipment }) => {
        const isBlocked = item.status === 'blocked';
        const isUnlocking = unlockingShipment === item.shipmentNumber;

        return (
            <View
                style={[
                    styles.shipmentItem,
                    !isBlocked && styles.disabledItem,
                ]}
            >
                <View style={styles.itemHeader}>
                    <View style={styles.itemInfo}>
                        <Text style={styles.shipmentNumber}>{item.shipmentNumber}</Text>
                        <Text style={styles.customerName}>{item.customerName}</Text>
                    </View>
                    <View style={styles.itemActions}>
                        {isBlocked && (
                            <TouchableOpacity
                                style={[styles.unlockButton, isUnlocking && styles.unlockButtonDisabled]}
                                onPress={() => {
                                    Alert.alert(
                                        'Desbloquear Envío',
                                        `¿Desbloquear ${item.shipmentNumber}?`,
                                        [
                                            { text: 'Cancelar', style: 'cancel' },
                                            {
                                                text: 'Desbloquear',
                                                onPress: () => handleUnlockSingleShipment(item.shipmentNumber)
                                            }
                                        ]
                                    );
                                }}
                                disabled={isUnlocking || unlockingShipment !== null}
                            >
                                {isUnlocking ? (
                                    <Text style={styles.unlockButtonText}>Desbloqueando...</Text>
                                ) : (
                                    <>
                                        <Ionicons name="lock-open-outline" size={16} color="white" />
                                        <Text style={styles.unlockButtonText}>Desbloquear</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        )}
                        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                            <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.itemDetails}>
                    <View style={styles.detailItem}>
                        <Ionicons name="calendar-outline" size={16} color="#666" />
                        <Text style={styles.detailText}>{item.date}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Ionicons name="cube-outline" size={16} color="#666" />
                        <Text style={styles.detailText}>{item.items} artículo(s)</Text>
                    </View>
                    {item.username && (
                        <View style={styles.detailItem}>
                            <Ionicons name="person-outline" size={16} color="#666" />
                            <Text style={styles.detailText}>{item.username}</Text>
                        </View>
                    )}
                </View>
            </View>
        );
    };

    const blockedShipmentsCount = filteredShipments.filter(s => s.status === 'blocked').length;

    return (
        <CustomDrawer title="Desbloquear Envíos">
            <View style={styles.container}>
                {/* Barra de búsqueda */}
                <View style={styles.searchContainer}>
                    <View style={styles.searchInputContainer}>
                        <Ionicons name="search-outline" size={20} color="#666" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Buscar por número de envío o cliente..."
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <Ionicons name="close-circle" size={20} color="#666" />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                {/* Información */}
                {blockedShipmentsCount > 0 && (
                    <View style={styles.infoContainer}>
                        <Ionicons name="information-circle-outline" size={16} color="#007AFF" />
                        <Text style={styles.infoText}>
                            {blockedShipmentsCount} envío(s) bloqueado(s). Toca "Desbloquear" en cada envío para desbloquearlo.
                        </Text>
                    </View>
                )}

                {/* Lista de envíos */}
                <FlatList
                    data={filteredShipments}
                    renderItem={renderShipmentItem}
                    keyExtractor={(item) => item.id}
                    style={styles.list}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={['#007AFF']}
                            tintColor="#007AFF"
                        />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            {loading ? (
                                <>
                                    <ActivityIndicator size="large" color="#007AFF" />
                                    <Text style={styles.emptyText}>Cargando envíos...</Text>
                                </>
                            ) : (
                                <>
                                    <Ionicons name="search-outline" size={50} color="#ccc" />
                                    <Text style={styles.emptyText}>No se encontraron envíos bloqueados</Text>
                                </>
                            )}
                        </View>
                    }
                />


            </View>
        </CustomDrawer>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    searchContainer: {
        padding: 20,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    searchInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        borderRadius: 10,
        paddingHorizontal: 15,
        paddingVertical: 10,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 16,
        color: '#333',
    },

    list: {
        flex: 1,
        paddingHorizontal: 20,
    },
    shipmentItem: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 16,
        marginVertical: 6,
        borderWidth: 2,
        borderColor: 'transparent',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },

    disabledItem: {
        opacity: 0.6,
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    itemInfo: {
        flex: 1,
    },
    shipmentNumber: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    customerName: {
        fontSize: 16,
        color: '#666',
    },
    itemActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    unlockButton: {
        backgroundColor: '#2A303C',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 6,
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 8,
    },
    unlockButtonDisabled: {
        backgroundColor: '#ccc',
    },
    unlockButtonText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '600',
        marginLeft: 4,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '600',
    },
    itemDetails: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    detailText: {
        fontSize: 14,
        color: '#666',
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 50,
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
        marginTop: 10,
    },
    infoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#f0f8ff',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    infoText: {
        flex: 1,
        marginLeft: 8,
        fontSize: 14,
        color: '#007AFF',
        fontWeight: '500',
    },
});