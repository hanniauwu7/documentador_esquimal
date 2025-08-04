import CustomDrawer from '@/components/CustomDrawer';
import { AppButton } from '@/components/ui/CustomButton';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function TextScreen() {
  const handleShare = () => {
    Alert.alert('Compartir', 'Funcionalidad de compartir');
  };

  const handlePrint = () => {
    Alert.alert('Imprimir', 'Funcionalidad de imprimir');
  };

  const handleSave = () => {
    Alert.alert('Guardar', 'Contenido guardado exitosamente');
  };

  return (
    <CustomDrawer title="Página con Texto">
      <ScrollView style={styles.container}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Ionicons name="document-text" size={40} color="#007AFF" />
            <Text style={styles.title}>Página con Texto</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Información Principal</Text>
            <Text style={styles.text}>
              Esta es una página dedicada a mostrar contenido de texto. Aquí puedes
              agregar cualquier tipo de información que necesites mostrar a los usuarios.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Características</Text>
            <Text style={styles.text}>
              • Diseño limpio y fácil de leer{'\n'}
              • Texto organizado en secciones{'\n'}
              • Scroll vertical para contenido largo{'\n'}
              • Iconos para mejor experiencia visual
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Descripción Detallada</Text>
            <Text style={styles.text}>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod
              tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam,
              quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            </Text>
            <Text style={styles.text}>
              Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore
              eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident,
              sunt in culpa qui officia deserunt mollit anim id est laborum.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Instrucciones</Text>
            <Text style={styles.text}>
              1. Lee toda la información presentada{'\n'}
              2. Utiliza el scroll para ver más contenido{'\n'}
              3. Regresa al inicio usando las tabs de navegación{'\n'}
              4. Explora las otras secciones de la aplicación
            </Text>
          </View>

          {/* Botones de acción */}
          <View style={styles.buttonsContainer}>
            <AppButton
              title="Compartir"
              onPress={handleShare}
              icon="share-outline"
              size="medium"
              style={styles.actionButton}
            />

            <AppButton
              title="Imprimir"
              onPress={handlePrint}
              icon="print-outline"
              size="medium"
              style={styles.actionButton}
            />

            <AppButton
              title="Guardar"
              onPress={handleSave}
              icon="save-outline"
              size="medium"
              style={styles.actionButton}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Esta página es completamente personalizable y puedes agregar
              cualquier contenido que necesites.
            </Text>
          </View>
        </View>
      </ScrollView>
    </CustomDrawer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
  },
  section: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    ...Platform.select({
      ios: {
        shadowOffset: {
          width: 0,
          height: 1,
        },
        shadowOpacity: 0.22,
        shadowRadius: 2.22,
      },
      android: {
        elevation: 3,
      },
      web: {
        boxShadow: '0px 1px 2.22px rgba(0, 0, 0, 0.22)',
      },
    }),
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 10,
  },
  text: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginBottom: 10,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 20,
    paddingHorizontal: 10,
  },
  actionButton: {
    flex: 0.3,
    marginHorizontal: 5,
  },
  footer: {
    backgroundColor: '#e3f2fd',
    padding: 20,
    borderRadius: 10,
    marginTop: 10,
    marginBottom: 30,
  },
  footerText: {
    fontSize: 14,
    color: '#1976d2',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});