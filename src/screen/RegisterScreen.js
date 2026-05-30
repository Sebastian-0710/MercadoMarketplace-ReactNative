// src/screen/RegisterScreen.js
import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar,
  Alert,
  ScrollView
} from 'react-native';
import { Feather } from '@expo/vector-icons'; 
import { saveUser } from '../data/usersDB'; // Conexión directa y limpia

export default function RegisterScreen({ navigation }) {
  // Variables del profesor + los nuevos campos de tu diseño visual
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState(''); // Nuevo input
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState(''); // Nuevo input

  // Estados visuales de la interfaz
  const [secureText, setSecureText] = useState(true);
  const [secureConfirmText, setSecureConfirmText] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const handleRegister = () => {
    // 1. Validación de campos vacíos
    if (!nombre || !correo || !telefono || !password || !confirmPassword) {
      Alert.alert('Error', 'Todos los campos son obligatorios');
      return;
    }

    // 2. Validación extra: Las contraseñas deben coincidir
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }

    // 3. Validación de términos y condiciones
    if (!acceptedTerms) {
      Alert.alert('Error', 'Debes aceptar los Términos y Condiciones');
      return;
    }

    // 4. Guardar en el diccionario usando el formato del profesor
    const ok = saveUser(nombre, correo.toLowerCase().trim(), password, 'user');

    // 5. Manejo de errores si el correo ya existe
    if (!ok) {
      Alert.alert('Error', 'Ya existe un usuario con ese correo');
      return;
    }

    // 6. Registro exitoso
    Alert.alert('Registro exitoso', 'Ahora puedes iniciar sesión', [
      { text: 'Ir a Login', onPress: () => navigation.navigate('Login') }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF9F5" />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContainer}>
        
        {/* Botón superior: Volver al login */}
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('Login')}>
          <Feather name="arrow-left" size={20} color="#333" />
          <Text style={styles.backText}>Volver al login</Text>
        </TouchableOpacity>

        {/* Encabezado con los colores de MercadoMarketplace */}
        <View style={styles.headerContainer}>
          <Text style={styles.mainTitle}>
            <Text style={{ color: '#F7DB15' }}>Mercado</Text>
            <Text style={{ color: '#1A306E' }}>Marketplace</Text>
          </Text>
          <Text style={styles.subtitle}>Crea tu cuenta de usuario</Text>
        </View>

        {/* Tarjeta del Formulario Blanca */}
        <View style={styles.card}>
          
          {/* Campo: Nombre completo */}
          <Text style={styles.inputLabel}>Nombre completo</Text>
          <View style={styles.inputContainer}>
            <Feather name="user" size={18} color="#A0A0A0" style={styles.inputIcon} />
            <TextInput 
              style={styles.textInput} 
              placeholder="Juan Pérez" 
              placeholderTextColor="#A0A0A0" 
              value={nombre}
              onChangeText={setNombre}
            />
          </View>

          {/* Campo: Correo electrónico */}
          <Text style={styles.inputLabel}>Correo electrónico</Text>
          <View style={styles.inputContainer}>
            <Feather name="mail" size={18} color="#A0A0A0" style={styles.inputIcon} />
            <TextInput 
              style={styles.textInput} 
              placeholder="tu@email.com" 
              placeholderTextColor="#A0A0A0" 
              value={correo}
              onChangeText={setCorreo}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          {/* Campo: Teléfono */}
          <Text style={styles.inputLabel}>Teléfono</Text>
          <View style={styles.inputContainer}>
            <Feather name="phone" size={18} color="#A0A0A0" style={styles.inputIcon} />
            <TextInput 
              style={styles.textInput} 
              placeholder="+52 55 1234 5678" 
              placeholderTextColor="#A0A0A0" 
              value={telefono}
              onChangeText={setTelefono}
              keyboardType="phone-pad"
            />
          </View>

          {/* Campo: Contraseña */}
          <Text style={styles.inputLabel}>Contraseña</Text>
          <View style={styles.inputContainer}>
            <Feather name="lock" size={18} color="#A0A0A0" style={styles.inputIcon} />
            <TextInput 
              style={styles.textInput} 
              placeholder="Mínimo 8 caracteres" 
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

          {/* Campo: Confirmar contraseña */}
          <Text style={styles.inputLabel}>Confirmar contraseña</Text>
          <View style={styles.inputContainer}>
            <Feather name="lock" size={18} color="#A0A0A0" style={styles.inputIcon} />
            <TextInput 
              style={styles.textInput} 
              placeholder="Repite tu contraseña" 
              placeholderTextColor="#A0A0A0" 
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={secureConfirmText}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setSecureConfirmText(!secureConfirmText)}>
              <Feather name={secureConfirmText ? "eye-off" : "eye"} size={18} color="#A0A0A0" />
            </TouchableOpacity>
          </View>

          {/* Checkbox Interactiva: Términos y Condiciones */}
          <TouchableOpacity 
            style={styles.checkboxContainer} 
            onPress={() => setAcceptedTerms(!acceptedTerms)}
            activeOpacity={0.7}
          >
            <Feather 
              name={acceptedTerms ? "check-square" : "square"} 
              size={18} 
              color={acceptedTerms ? "#1A60FF" : "#A0A0A0"} 
            />
            <Text style={styles.checkboxLabel}>
              Acepto los <Text style={styles.linkText}>Términos y Condiciones</Text> y la <Text style={styles.linkText}>Política de Privacidad</Text>
            </Text>
          </TouchableOpacity>

          {/* Botón: Crear cuenta */}
          <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
            <Text style={styles.registerButtonText}>Crear cuenta</Text>
          </TouchableOpacity>

          {/* Divisor estético */}
          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>o regístrate con</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Botones de Redes Sociales */}
          <View style={styles.socialContainer}>
            <TouchableOpacity style={styles.socialButton}>
              <Text style={styles.socialButtonText}>🌐 Google</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialButton}>
              <Text style={styles.socialButtonText}>📘 Facebook</Text>
            </TouchableOpacity>
          </View>

          {/* Enlace inferior de Inicia Sesión */}
          <View style={styles.loginLinkContainer}>
            <Text style={styles.noAccountText}>¿Ya tienes cuenta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLinkText}>Inicia sesión</Text>
            </TouchableOpacity>
          </View>

        </View>

        {/* Pie de página legal */}
        <Text style={styles.footerText}>
          Al registrarte, aceptas nuestras políticas de protección de datos
        </Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#FAF9F5' 
  },
  scrollContainer: { 
    paddingHorizontal: 24, 
    paddingBottom: 40 
  },
  backButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginTop: 20 
  },
  backText: { 
    fontSize: 16, 
    marginLeft: 8, 
    color: '#333', 
    fontWeight: '500' 
  },
  headerContainer: { 
    alignItems: 'center', 
    marginTop: 25, 
    marginBottom: 20 
  },
  mainTitle: { 
    fontSize: 36, 
    fontWeight: 'bold' 
  },
  subtitle: { 
    fontSize: 15, 
    color: '#606060', 
    marginTop: 6 
  },
  card: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 24, 
    padding: 24, 
    elevation: 3, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.05, 
    shadowRadius: 8 
  },
  inputLabel: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#333', 
    marginBottom: 6, 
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
    fontSize: 14 
  },
  checkboxContainer: { 
    flexDirection: 'row', 
    alignItems: 'flex-start', 
    marginTop: 16, 
    marginBottom: 20,
    paddingRight: 10
  },
  checkboxLabel: { 
    marginLeft: 10, 
    fontSize: 13, 
    color: '#333',
    lineHeight: 18
  },
  linkText: { 
    color: '#1A60FF', 
    fontWeight: '600' 
  },
  registerButton: { 
    backgroundColor: '#1A60FF', 
    borderRadius: 12, 
    height: 50, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  registerButtonText: { 
    color: '#FFFFFF', 
    fontSize: 16, 
    fontWeight: '700' 
  },
  dividerContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginVertical: 20 
  },
  dividerLine: { 
    flex: 1, 
    height: 1, 
    backgroundColor: '#E0E0E0' 
  },
  dividerText: { 
    marginHorizontal: 10, 
    color: '#808080', 
    fontSize: 13 
  },
  socialContainer: { 
    flexDirection: 'row', 
    justifyContent: 'space-between' 
  },
  socialButton: { 
    flex: 0.48, 
    borderWidth: 1, 
    borderColor: '#E0E0E0', 
    borderRadius: 12, 
    height: 46, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#FFF' 
  },
  socialButtonText: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#333' 
  },
  loginLinkContainer: { 
    flexDirection: 'row',
    justifyContent: 'center', 
    marginTop: 24 
  },
  noAccountText: { 
    color: '#606060', 
    fontSize: 14 
  },
  loginLinkText: { 
    color: '#1A60FF', 
    fontWeight: '700', 
    fontSize: 14 
  },
  footerText: {
    textAlign: 'center',
    color: '#808080',
    fontSize: 12,
    marginTop: 20
  }
});