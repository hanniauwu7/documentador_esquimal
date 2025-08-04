import CustomDrawer from '@/components/CustomDrawer';
import { AppButton } from '@/components/ui/CustomButton';
import { router } from 'expo-router';
import React from 'react';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  const handleButton1 = () => {
    router.push('/(tabs)/document_shipment');
  };

  const handleButton2 = () => {
    router.push('/(tabs)/texto');
  };

  const handleButton3 = () => {
    Alert.alert('Botón 3', 'Funcionalidad del tercer botón');
  };

  return (
    <CustomDrawer title="Inicio">
      <View style={styles.container}>
        <Text style={styles.title}>Bienvenido</Text>
        <Text style={styles.subtitle}>¿Cómo puedo ayudarte hoy?</Text>

        <View style={styles.buttonsContainer}>
          <AppButton
            title="Documentar envío"
            onPress={handleButton1}
            icon="barcode-outline"
            size="large"
            style={styles.button}
          />

          <AppButton
            title="Documentar FULL-PRIME"
            onPress={handleButton1}
            icon="logo-amazon"
            size="large"
            style={styles.button}
          />

          <AppButton
            title="Desbloquear envío"
            onPress={handleButton3}
            icon="lock-open-outline"
            size="large"
            style={styles.button}
          />

          <AppButton
            title="Página con Texto"
            onPress={handleButton2}
            icon="document-text-outline"
            size="large"
            style={styles.button}
          />


        </View>
      </View>
    </CustomDrawer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 50,
  },
  buttonsContainer: {
    width: '100%',
    alignItems: 'center',
  },
  button: {
    marginBottom: 20,
    width: '80%',
    shadowColor: '#000',
    ...Platform.select({
      ios: {
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 5,
      },
      web: {
        boxShadow: '0px 2px 3.84px rgba(0, 0, 0, 0.25)',
      },
    }),
  },
});