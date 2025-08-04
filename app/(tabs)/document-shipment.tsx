import { Ionicons } from '@expo/vector-icons';
import { BarCodeScanner } from 'expo-barcode-scanner';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface ShipmentDetail {
  shipmentNumber: string;
  orders: string;
  boxes: number;
  shipmentDate: string;
  shippingMethodCode: string;
}

export default function InputScreen() {
  const [inputValue, setInputValue] = useState('');
  const [shipmentDetail, setShipmentDetail] = useState<ShipmentDetail>({
    shipmentNumber: '',
    orders: '',
    boxes: 0,
    shipmentDate: '',
    shippingMethodCode: '',
  });
  const [scannedBoxNumbers, setScannedBoxNumbers] = useState<number[]>([]);
  const [missingBoxes, setMissingBoxes] = useState<number[]>([]);
  const [lastScannedValue, setLastScannedValue] = useState('');
  const [isButtonEnabled, setIsButtonEnabled] = useState(false);
  const [apiCalled, setApiCalled] = useState(false);  
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  

  const inputRef = useRef<TextInput>(null);

  useEffect(() => {

    (async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  
    // Auto-focus input when component mounts
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  }, []);

  const refocusInput = () => {
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  const handleSubmitted = (shipmentNumber: string, boxNumber: number) => {
    try {
      if (!apiCalled) {
        // Simulate API call for shipment detail
        const mockShipmentDetail: ShipmentDetail = {
          shipmentNumber: shipmentNumber,
          orders: 'Orden #12345, Orden #12346, Orden #12347',
          boxes: 5,
          shipmentDate: new Date().toLocaleDateString('es-ES'),
          shippingMethodCode: 'DHL Express',
        };
        
        setShipmentDetail(mockShipmentDetail);
        const totalBoxes = mockShipmentDetail.boxes;
        setMissingBoxes(Array.from({ length: totalBoxes }, (_, i) => i + 1));
        setApiCalled(true);
        setLastScannedValue(`${shipmentNumber}/${boxNumber}`);
        refocusInput();
      }

      if (shipmentNumber !== shipmentDetail.shipmentNumber && apiCalled) {
        Alert.alert('Error', 'Esta etiqueta no pertenece al envío');
        return;
      }

      if (scannedBoxNumbers.includes(boxNumber)) {
        Alert.alert('Error', 'Esta etiqueta ya ha sido escaneada!!');
        return;
      }

      // Handle single box shipment
      if (shipmentDetail.boxes === 1 && boxNumber === 1) {
        Alert.alert('Éxito', 'Documentado exitosamente! :)');
        resetPage();
        return;
      }

      // Add scanned box
      const newScannedBoxes = [...scannedBoxNumbers, boxNumber];
      const newMissingBoxes = missingBoxes.filter(box => box !== boxNumber);
      
      setScannedBoxNumbers(newScannedBoxes);
      setMissingBoxes(newMissingBoxes);
      setLastScannedValue(`${shipmentNumber}/${boxNumber}`);

      // Check if all boxes are scanned
      if (newMissingBoxes.length === 0) {
        setIsButtonEnabled(true);
      }

    } catch (error) {
      setApiCalled(false);
      Alert.alert('Error', 'Ocurrió un error al procesar la etiqueta');
      refocusInput();
    }
  };

  const resetPage = () => {
    setInputValue('');
    setShipmentDetail({
      shipmentNumber: '',
      orders: '',
      boxes: 0,
      shipmentDate: '',
      shippingMethodCode: '',
    });
    setScannedBoxNumbers([]);
    setMissingBoxes([]);
    setLastScannedValue('');
    setIsButtonEnabled(false);
    setApiCalled(false);
    refocusInput();
  };

  const handleInputChange = (value: string) => {
    setInputValue(value);
    
    if (value.includes('/')) {
      const codeDocument = value.split('/');
      if (codeDocument.length === 2) {
        const shipmentNumber = codeDocument[0];
        const boxNumber = parseInt(codeDocument[1]);
        
        if (!isNaN(boxNumber)) {
          handleSubmitted(shipmentNumber, boxNumber);
          setInputValue('');
        } else {
          Alert.alert('Error', 'Número de caja inválido');
        }
      } else {
        Alert.alert('Error', 'Formato de código incorrecto');
      }
    }
  };

  const handleDocumentShipment = () => {
    if (!isButtonEnabled) return;
    
    Alert.alert('Éxito', 'Documentado exitosamente! :)');
    resetPage();
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Documentar Envío</Text>
        
        <View style={styles.shipmentContainer}>
          <Text style={styles.shipmentNumber}>
            #Envío: {shipmentDetail.shipmentNumber || 'Sin asignar'}
          </Text>
          
          <Text style={styles.sectionTitle}>Incluye:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Text style={styles.ordersText}>
              {shipmentDetail.orders || 'Escanea una etiqueta para ver detalles'}
            </Text>
          </ScrollView>

          <View style={styles.inputContainer}>
            <TextInput
              ref={inputRef}
              style={styles.input}
              placeholder="Escanea código de barras."
              value={inputValue}
              onChangeText={handleInputChange}
              autoFocus={true}
              enablesReturnKeyAutomatically={true}
            />
            <TouchableOpacity style={styles.cameraButton}>
              <Ionicons name="camera-outline" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <Text style={styles.infoText}>
            Total de caja(s): {shipmentDetail.boxes}
          </Text>
          <Text style={styles.infoText}>
            Fecha: {shipmentDetail.shipmentDate}
          </Text>
          <Text style={styles.infoText}>
            Paquetería: {shipmentDetail.shippingMethodCode}
          </Text>

          <Text style={styles.sectionTitle}>Caja(s) Pendiente(s):</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Text style={styles.missingBoxesText}>
              {missingBoxes.length > 0 ? missingBoxes.join(', ') : 'Todas las cajas escaneadas'}
            </Text>
          </ScrollView>

          <Text style={styles.lastScannedTitle}>Última etiqueta escaneada:</Text>
          <Text style={[
            styles.lastScannedValue,
            { color: lastScannedValue ? '#007AFF' : '#999' }
          ]}>
            {lastScannedValue || 'No has empezado aún :('}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.documentButton,
            { opacity: isButtonEnabled ? 1 : 0.5 }
          ]}
          onPress={handleDocumentShipment}
          disabled={!isButtonEnabled}
        >
          <Text style={styles.documentButtonText}>
            Desliza para Documentar
          </Text>
          <Ionicons name="arrow-forward" size={20} color="white" />
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  shipmentContainer: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  shipmentNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#262729',
    textAlign: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#262729',
    marginBottom: 5,
  },
  ordersText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#262729',
    marginBottom: 15,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  input: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cameraButton: {
    marginLeft: 10,
    padding: 10,
  },
  infoText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#262729',
    marginBottom: 5,
  },
  missingBoxesText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#262729',
    marginBottom: 10,
  },
  lastScannedTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#262729',
    marginBottom: 5,
  },
  lastScannedValue: {
    fontSize: 15,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  documentButton: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  documentButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 10,
  },
});