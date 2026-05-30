// src/screen/AdminLoginScreen.js
import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar,
  Alert 
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { validateUser } from '../data/usersDB'; // Importación directa limpia

export default function AdminLoginScreen({ navigation }) {
  // Variables de estado alineadas para el control de entradas
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [secureText, setSecureText] = useState(true);

  const handleAdminLogin = () => {
    // 1. Verificación básica de campos vacíos
    if (!correo || !password) {
      Alert.alert('Error', 'Debes ingresar correo y contraseña');
      return;
    }

    // 2. Ejecutar la validación centralizada del usersDB
    const result = validateUser(correo.toLowerCase().trim(), password);

    // 3. Evaluar la respuesta respetando la estructura lógica
    if (result.ok) {
      // Validamos que el rol sea estrictamente admin
      if (result.user.role === 'admin') {
        
        // Redirección inmediata a tu panel morado del CRUD
        navigation.navigate('AdminDashboard');
        
        // Alerta informativa en pantalla
        Alert.alert('¡Bienvenido Admin!', `Acceso concedido a: ${result.user.nombre}`);
        
      } else {
        Alert.alert('Error', 'Esta cuenta existe pero no posee el rol de Administrador.');
      }
    } else {
      // Manejo de errores detallado según la causa devuelta
      if (result.reason === 'not_found') {
        Alert.alert('Error', 'No existe un administrador con ese correo');
      } else if (result.reason === 'wrong_password') {
        Alert.alert('Error', 'Contraseña incorrecta');
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4A0E78" />
      
      {/* Botón de retorno al flujo principal */}
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Feather name="arrow-left" size={20} color="#FFFFFF" />
        <Text style={styles.backText}>Volver al Login de Usuario</Text>
      </TouchableOpacity>

      {/* Cabecera corporativa de Administrador */}
      <View style={styles.headerContainer}>
        <View style={styles.shieldCircle}>
          <Feather name="shield" size={40} color="#FFFFFF" />
        </View>
        <Text style={styles.mainTitle}>Panel de Control</Text>
        <Text style={styles.subtitle}>Acceso exclusivo para administradores</Text>
      </View>

      {/* Tarjeta de Formulario Morada */}
      <View style={styles.card}>
        <Text style={styles.inputLabel}>Correo del Administrador</Text>
        <View style={styles.inputContainer}>
          <Feather name="mail" size={18} color="#A0A0A0" style={styles.inputIcon} />
          <TextInput 
            style={styles.textInput} 
            placeholder="admin@mercado.com" 
            placeholderTextColor="#A0A0A0" 
            value={correo} 
            onChangeText={setCorreo} 
            autoCapitalize="none" 
            keyboardType="email-address" 
          />
        </View>

        <Text style={styles.inputLabel}>Contraseña de Seguridad</Text>
        <View style={styles.inputContainer}>
          <Feather name="lock" size={18} color="#A0A0A0" style={styles.inputIcon} />
          <TextInput 
            style={styles.textInput} 
            placeholder="••••••••" 
            placeholderTextColor="#A0A0A0" 
            value={password} 
            onChangeText={setPassword} 
            secureTextEntry={secureText} 
            autoCapitalize="none" 
          />
          <TouchableOpacity onPress={() => setSecureText(!secureText)}>
            <Feather name={secureText ? "eye-off" : "eye"} size={18} color="#A0A0A0" />
          </TouchableOpacity>
        </View>

        {/* Botón con el acento morado oscuro de tu diseño */}
        <TouchableOpacity style={styles.loginButton} onPress={handleAdminLogin}>
          <Text style={styles.loginButtonText}>Verificar Identidad</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#4A0E78', 
    paddingHorizontal: 24 
  },
  backButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginTop: 20 
  },
  backText: { 
    fontSize: 15, 
    marginLeft: 8, 
    color: '#FFFFFF', 
    fontWeight: '500' 
  },
  headerContainer: { 
    alignItems: 'center', 
    marginTop: 40, 
    marginBottom: 30 
  },
  shieldCircle: { 
    width: 80, 
    height: 80, 
    borderRadius: 40, 
    backgroundColor: 'rgba(255, 255, 255, 0.15)', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 16 
  },
  mainTitle: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    color: '#FFFFFF' 
  },
  subtitle: { 
    fontSize: 14, 
    color: '#D2B4DE', 
    marginTop: 6 
  },
  card: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 20, 
    padding: 24, 
    elevation: 5, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 10 
  },
  inputLabel: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#333', 
    marginBottom: 8, 
    marginTop: 12 
  },
  inputContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: '#D8D8D8', 
    borderRadius: 12, 
    paddingHorizontal: 14, 
    height: 48, 
    marginBottom: 4 
  },
  inputIcon: { 
    marginRight: 10 
  },
  textInput: { 
    flex: 1, 
    color: '#333', 
    fontSize: 15 
  },
  loginButton: { 
    backgroundColor: '#9400D3', 
    borderRadius: 12, 
    height: 48, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginTop: 28, 
    marginBottom: 10 
  },
  loginButtonText: { 
    color: '#FFFFFF', 
    fontSize: 16, 
    fontWeight: '700' 
  }
});