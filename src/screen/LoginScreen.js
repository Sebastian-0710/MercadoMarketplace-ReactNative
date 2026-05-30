// src/screen/LoginScreen.js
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
import { validateUser } from '../data/usersDB'; // Importación de la lógica de validación

export default function LoginScreen({ navigation, setAuth }) {
  // Variables de estado de la guía del profesor
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  
  // Estados visuales del diseño de la interfaz
  const [secureText, setSecureText] = useState(true);
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = () => {
    // 1. Validación de campos vacíos
    if (!correo || !password) {
      Alert.alert('Error', 'Debes ingresar correo y contraseña');
      return;
    }

    // 2. Ejecutar validador de credenciales pasándole el correo sanitizado
    const result = validateUser(correo.toLowerCase().trim(), password);
    console.log("Resultado del login:", result);

    // 3. Manejo de errores estructurado de la guía
    if (!result.ok) {
      if (result.reason === 'not_found') {
        Alert.alert('Error', 'No existe un usuario con ese correo');
      } else if (result.reason === 'wrong_password') {
        Alert.alert('Error', 'Contraseña incorrecta');
      }
      return;
    }

    // 4. Verificación del rol 'user' y redirección correspondiente
    if (result.user.role === 'user') {
      Alert.alert(
        'Bienvenido',
        `Hola ${result.user.nombre}, has iniciado sesion correctamente`,
        [{ 
          text: 'OK', 
          onPress: () => { 
            if(setAuth) setAuth(true);
            navigation.navigate('Home'); // Redirección directa al Marketplace
          } 
        }]
      );
    } else {
      // Bloqueo si intenta ingresar un administrador por la vista de usuario
      Alert.alert(
        'Acceso Denegado', 
        'Esta cuenta pertenece a un Administrador. Por favor usa el botón de "Acceso Admin" arriba a la derecha.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF9F5" />
      
      {/* Botón superior de Acceso Admin */}
      <View style={styles.topBar}>
        <TouchableOpacity 
          style={styles.adminRouteButton} 
          onPress={() => navigation.navigate('AdminLogin')}
        >
          <Feather name="shield" size={16} color="#9400D3" style={{ marginRight: 6 }} />
          <Text style={styles.adminRouteText}>Acceso Admin</Text>
        </TouchableOpacity>
      </View>

      {/* Encabezado Principal */}
      <View style={styles.headerContainer}>
        <Text style={styles.mainTitle}>
          <Text style={{ color: '#F7DB15' }}>Mercado</Text>
          <Text style={{ color: '#1A306E' }}>Marketplace</Text>
        </Text>
        <Text style={styles.subtitle}>Inicia sesión como usuario 2026</Text>
      </View>

      {/* Tarjeta del Formulario */}
      <View style={styles.card}>
        
        {/* Campo de Correo */}
        <Text style={styles.inputLabel}>Correo electrónico</Text>
        <View style={styles.inputContainer}>
          <Feather name="mail" size={18} color="#A0A0A0" style={styles.inputIcon} />
          <TextInput 
            style={styles.textInput}
            placeholder="correo@ejemplo.com"
            placeholderTextColor="#A0A0A0"
            value={correo}
            onChangeText={setCorreo}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* Campo de Contraseña */}
        <Text style={styles.inputLabel}>Contraseña</Text>
        <View style={styles.inputContainer}>
          <Feather name="lock" size={18} color="#A0A0A0" style={styles.inputIcon} />
          <TextInput 
            style={styles.textInput}
            placeholder="********"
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

        {/* Opciones extras */}
        <View style={styles.optionsContainer}>
          <TouchableOpacity style={styles.checkboxContainer} onPress={() => setRememberMe(!rememberMe)}>
            <Feather name={rememberMe ? "check-square" : "square"} size={18} color="#1A60FF" />
            <Text style={styles.checkboxLabel}>Recordarme</Text>
          </TouchableOpacity>
          <TouchableOpacity>
            <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
          </TouchableOpacity>
        </View>

        {/* Botón Entrar */}
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>Entrar</Text>
        </TouchableOpacity>

        {/* Divisor visual */}
        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>o continúa con</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Redes Sociales */}
        <View style={styles.socialContainer}>
          <TouchableOpacity style={styles.socialButton}>
            <Text style={styles.socialButtonText}>🌐 Google</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialButton}>
            <Text style={styles.socialButtonText}>📘 Facebook</Text>
          </TouchableOpacity>
        </View>

        {/* Enlace hacia el Registro */}
        <View style={styles.registerContainer}>
          <Text style={styles.noAccountText}>¿No tienes cuenta? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.registerLinkText}>Regístrate gratis</Text>
          </TouchableOpacity>
        </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF9F5', paddingHorizontal: 24 },
  topBar: { width: '100%', flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16 },
  adminRouteButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E6D5FF' },
  adminRouteText: { fontSize: 13, color: '#9400D3', fontWeight: '600' },
  headerContainer: { alignItems: 'center', marginTop: 20, marginBottom: 25 },
  mainTitle: { fontSize: 34, fontWeight: 'bold' },
  subtitle: { fontSize: 15, color: '#606060', marginTop: 8 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8, marginTop: 12 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#D8D8D8', borderRadius: 12, paddingHorizontal: 14, height: 48, marginBottom: 4 },
  inputIcon: { marginRight: 10 },
  textInput: { flex: 1, color: '#333', fontSize: 15 },
  optionsContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, marginBottom: 24 },
  checkboxContainer: { flexDirection: 'row', alignItems: 'center' },
  checkboxLabel: { marginLeft: 8, fontSize: 14, color: '#404040' },
  forgotPasswordText: { fontSize: 14, color: '#1A60FF' },
  loginButton: { backgroundColor: '#1A60FF', borderRadius: 12, height: 48, justifyContent: 'center', alignItems: 'center' },
  loginButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  dividerContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E0E0E0' },
  dividerText: { marginHorizontal: 10, color: '#808080', fontSize: 13 },
  socialContainer: { flexDirection: 'row', justifyContent: 'space-between' },
  socialButton: { flex: 0.48, borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 12, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' },
  socialButtonText: { fontSize: 14, fontWeight: '600', color: '#333' },
  registerContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  noAccountText: { color: '#606060', fontSize: 14 },
  registerLinkText: { color: '#1A60FF', fontWeight: '700', fontSize: 14 }
});