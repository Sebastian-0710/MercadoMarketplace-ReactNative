// App.js (Definitivo)
import React from 'react';
import { LogBox } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';

// Desactivar y ocultar todos los avisos amarillos (Warnings) en la interfaz y consola
LogBox.ignoreAllLogs();

export default function App() {
  return <AppNavigator />;
}