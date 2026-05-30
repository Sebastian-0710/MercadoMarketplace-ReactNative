// src/screen/AdminScreen.js
import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar, 
  Alert,
  TextInput,
  Modal,
  Image 
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker'; 
import { getProducts, addProduct, updateProduct, deleteProduct, cargarProductosPermanentes } from '../data/productosDB';

export default function AdminScreen({ navigation }) {
  const [listaProductos, setListaProductos] = useState(getProducts());
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null); 
  
  // Estados para el formulario
  const [inputNombre, setInputNombre] = useState('');
  const [inputPrecio, setInputPrecio] = useState('');
  const [inputStock, setInputStock] = useState('');
  const [inputImagenUrl, setInputImagenUrl] = useState(''); 
  const [rutaAssetsFake, setRutaAssetsFake] = useState(''); 
  
  // NUEVO ESTADO: Rastrea la categoría del producto en el formulario
  const [inputCategoria, setInputCategoria] = useState('Tecnología');

  // Listado oficial de categorías que coincide con tu HomeScreen
  const categoriasDisponibles = ['Tecnología', 'Hogar', 'Deportes', 'Moda', 'Vehículos'];

  // Cargar los productos reales guardados en el celular al abrir la pantalla
  useEffect(() => {
    const inicializarProductos = async () => {
      const productosPermanentes = await cargarProductosPermanentes();
      setListaProductos(productosPermanentes);
    };
    inicializarProductos();
  }, []);

  const abrirModalAñadir = () => {
    setEditingId(null);
    setInputNombre('');
    setInputPrecio('');
    setInputStock('');
    setInputImagenUrl(''); 
    setRutaAssetsFake('');
    setInputCategoria('Tecnología'); // Reset por defecto al añadir
    setModalVisible(true);
  };

  const abrirModalEditar = (prod) => {
    setEditingId(prod.id);
    setInputNombre(prod.nombre);
    setInputPrecio(prod.precio.toString());
    setInputStock(prod.stock.toString());
    setInputImagenUrl(prod.imagenUrl || ''); 
    setRutaAssetsFake(prod.rutaAssetsFake || '');
    setInputCategoria(prod.categoria || 'Tecnología'); // Cargar la categoría que ya tenía
    setModalVisible(true);
  };

  // Selector de imágenes de galería
  const seleccionarDeGaleria = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso denegado', 'Necesitamos acceso a tus fotos.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, 
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const uriReal = result.assets[0].uri;
      setInputImagenUrl(uriReal); 

      const nombreArchivo = uriReal.split('/').pop(); 
      setRutaAssetsFake(`assets/uploads/${nombreArchivo}`);
    }
  };

  const guardarProducto = () => {
    if (!inputNombre || !inputPrecio || !inputStock) {
      Alert.alert('Error', 'Todos los campos básicos son obligatorios');
      return;
    }

    if (editingId) {
      // Reemplazamos 'Tecnología' por nuestro estado dinámico inputCategoria
      const res = updateProduct(editingId, inputNombre, inputCategoria, inputPrecio, inputStock, inputImagenUrl);
      if (res.ok) {
        res.products = res.products.map(p => p.id === editingId ? { ...p, rutaAssetsFake: rutaAssetsFake || p.rutaAssetsFake } : p);
        setListaProductos(res.products);
      }
    } else {
      // Reemplazamos 'Tecnología' por nuestro estado dinámico inputCategoria
      const res = addProduct(inputNombre, inputCategoria, inputPrecio, inputStock, inputImagenUrl);
      if (res.ok) {
        if (rutaAssetsFake) {
          res.products[res.products.length - 1].rutaAssetsFake = rutaAssetsFake;
        }
        setListaProductos(res.products);
      }
    }

    setModalVisible(false);
  };

  const handleEliminar = (id, nombre) => {
    Alert.alert(
      'Eliminar Producto',
      `¿Estás seguro de eliminar "${nombre}"? Se borrará el registro del dispositivo.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: () => {
            const res = deleteProduct(id);
            if (res.ok) setListaProductos(res.products);
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF9F5" />
      
      {/* Navbar */}
      <View style={styles.topNavbar}>
        <View style={styles.brandContainer}>
          <View style={styles.purpleDot} />
          <Text style={styles.adminPanelTitle}>Admin Panel</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={() => navigation.navigate('Login')}>
          <Feather name="log-out" size={16} color="#FFF" style={{ marginRight: 6 }} />
          <Text style={styles.logoutText}>Salir</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContainer}>
        
        {/* Encabezado */}
        <View style={styles.dashboardHeader}>
          <Text style={styles.dashboardTitle}>Admin</Text>
          <Text style={styles.dashboardSubtitle}>Bienvenido al panel de administración</Text>
        </View>

        {/* MÓDULO DE MÉTRICAS HORIZONTALES */}
        <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.metricsRow} contentContainerStyle={{ paddingBottom: 10 }}>
          {/* Tarjeta 1: Ventas */}
          <View style={styles.metricCard}>
            <View style={[styles.iconBadge, { backgroundColor: '#E8F8F5' }]}>
              <Feather name="dollar-sign" size={20} color="#2ECC71" />
            </View>
            <Text style={styles.metricLabel}>Ventas Totales</Text>
            <Text style={styles.metricValue}>$45,231.89</Text>
            <Text style={styles.metricTrend}>📈 +20.1%</Text>
          </View>

          {/* Tarjeta 2: Productos */}
          <View style={styles.metricCard}>
            <View style={[styles.iconBadge, { backgroundColor: '#EBF5FB' }]}>
              <Feather name="box" size={20} color="#3498DB" />
            </View>
            <Text style={styles.metricLabel}>Productos</Text>
            <Text style={styles.metricValue}>{listaProductos.length}</Text>
            <Text style={styles.metricTrend}>📈 +12.5%</Text>
          </View>

          {/* Tarjeta 3: Usuarios */}
          <View style={styles.metricCard}>
            <View style={[styles.iconBadge, { backgroundColor: '#F5EEF8' }]}>
              <Feather name="users" size={20} color="#9B59B6" />
            </View>
            <Text style={styles.metricLabel}>Usuarios</Text>
            <Text style={styles.metricValue}>8,432</Text>
            <Text style={styles.metricTrend}>📈 +8.2%</Text>
          </View>
        </ScrollView>

        {/* Módulo CRUD */}
        <View style={styles.crudCard}>
          <View style={styles.crudHeader}>
            <Text style={styles.sectionTitle}>Productos</Text>
            <TouchableOpacity style={styles.addButton} onPress={abrirModalAñadir}>
              <Feather name="plus" size={16} color="#FFF" />
              <Text style={styles.addButtonText}> Añadir</Text>
            </TouchableOpacity>
          </View>

          {/* Encabezados Tabla */}
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.tableHeaderCell, { flex: 2.5 }]}>PRODUCTO</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1.5 }]}>CATEGORÍA</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1.0 }]}>PRECIO</Text>
            <Text style={[styles.tableHeaderCell, { flex: 0.6 }]}>STOCK</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1.2, textAlign: 'right' }]}>ACCIONES</Text>
          </View>

          {/* Filas de la Tabla */}
          {listaProductos.map((item) => (
            <View key={item.id} style={styles.tableRow}>
              <View style={{ flex: 2.5, flexDirection: 'row', alignItems: 'center' }}>
                {item.imagenUrl ? (
                  <Image source={{ uri: item.imagenUrl }} style={styles.productThumbnail} />
                ) : (
                  <View style={[styles.productThumbnail, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#EAEAEA' }]}>
                    <Feather name="package" size={16} color="#777" />
                  </View>
                )}
                <View style={{ marginLeft: 10, flex: 1 }}>
                  <Text style={styles.prodName} numberOfLines={2}>{item.nombre}</Text>
                </View>
              </View>
              
              {/* Celda de Categoría visible en la tabla general */}
              <View style={{ flex: 1.5 }}>
                <View style={styles.tableCategoryBadge}>
                  <Text style={styles.tableCategoryText} numberOfLines={1}>{item.categoria || 'Sin Cat.'}</Text>
                </View>
              </View>
              
              <Text style={[styles.tableCell, { flex: 1.0 }]}>${item.precio.toFixed(2)}</Text>
              <Text style={[styles.tableCell, { flex: 0.6 }]}>{item.stock}</Text>

              <View style={styles.actionsContainer}>
                <TouchableOpacity style={styles.actionIcon} onPress={() => abrirModalEditar(item)}>
                  <Feather name="edit-2" size={16} color="#1A60FF" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionIcon} onPress={() => handleEliminar(item.id, item.nombre)}>
                  <Feather name="trash-2" size={16} color="#E74C3C" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Pedidos Recientes */}
        <View style={styles.ordersCard}>
          <Text style={styles.sectionTitle}>Pedidos Recientes</Text>
          
          <View style={styles.orderItem}>
            <View>
              <Text style={styles.orderId}>#ORD-1234</Text>
              <Text style={styles.orderUser}>Juan Pérez • 2026-05-19</Text>
            </View>
            <Text style={styles.orderPrice}>$899.99</Text>
          </View>

          <View style={styles.orderItem}>
            <View>
              <Text style={styles.orderId}>#ORD-1235</Text>
              <Text style={styles.orderUser}>María García • 2026-05-19</Text>
            </View>
            <Text style={styles.orderPrice}>$449.99</Text>
          </View>
        </View>

      </ScrollView>

      {/* Formulario Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingId ? 'Editar Producto' : 'Añadir Producto'}</Text>
            
            <TextInput style={styles.modalInput} placeholder="Nombre del producto" value={inputNombre} onChangeText={setInputNombre} />
            <TextInput style={styles.modalInput} placeholder="Precio" keyboardType="numeric" value={inputPrecio} onChangeText={setInputPrecio} />
            <TextInput style={styles.modalInput} placeholder="Cantidad en Stock" keyboardType="numeric" value={inputStock} onChangeText={setInputStock} />
            
            {/* SECTOR AGREGADO: SELECCIÓN DE CATEGORÍA MEDIANTE CHIPS INTERACTIVOS */}
            <Text style={styles.imageLabel}>Categoría del Producto</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsFormScroll} contentContainerStyle={{ paddingRight: 10 }}>
              {categoriasDisponibles.map((cat) => {
                const esActivo = inputCategoria === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.formChip, esActivo && styles.formChipActive]}
                    onPress={() => setInputCategoria(cat)}
                  >
                    <Text style={[styles.formChipText, esActivo && styles.formChipTextActive]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={styles.imageLabel}>Pegar URL de Imagen (Opcional)</Text>
            <TextInput 
              style={styles.modalInput} 
              placeholder="https://ejemplo.com/imagen.jpg" 
              value={inputImagenUrl} 
              onChangeText={(text) => {
                setInputImagenUrl(text);
                if(text.startsWith('http')) {
                  setRutaAssetsFake('assets/url-image.png');
                } else if(!text) {
                  setRutaAssetsFake('');
                }
              }} 
            />

            <Text style={styles.imageLabel}>O seleccionar desde el dispositivo</Text>
            <View style={styles.filePickerContainer}>
              <TouchableOpacity style={styles.fileButton} onPress={seleccionarDeGaleria}>
                <Feather name="image" size={16} color="#FFF" style={{ marginRight: 6 }} />
                <Text style={styles.fileButtonText}>Abrir Galería</Text>
              </TouchableOpacity>
              
              {inputImagenUrl ? (
                <Image source={{ uri: inputImagenUrl }} style={styles.previewImage} />
              ) : (
                <Text style={styles.noFileText}>Sin foto</Text>
              )}
            </View>

            {rutaAssetsFake ? (
              <View style={styles.pathPreviewContainer}>
                <Text style={styles.pathPreviewText}>Destino simulado en assets:</Text>
                <Text style={styles.pathPreviewCode}>{rutaAssetsFake}</Text>
              </View>
            ) : null}

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity style={[styles.modalButton, { backgroundColor: '#E0E0E0' }]} onPress={() => setModalVisible(false)}>
                <Text style={{ color: '#333' }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, { backgroundColor: '#4A0E78' }]} onPress={guardarProducto}>
                <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#FAF9F5' 
  },
  scrollContainer: { 
    padding: 20 
  },
  dashboardHeader: { 
    marginBottom: 20 
  },
  dashboardTitle: { 
    fontSize: 26, 
    fontWeight: 'bold', 
    color: '#333' 
  },
  dashboardSubtitle: { 
    fontSize: 14, 
    color: '#777', 
    marginTop: 4 
  },
  topNavbar: { 
    height: 60, 
    backgroundColor: '#4A0E78', 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20 
  },
  brandContainer: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  purpleDot: { 
    width: 10, 
    height: 10, 
    borderRadius: 5, 
    backgroundColor: '#9400D3', 
    marginRight: 8 
  },
  adminPanelTitle: { 
    color: '#FFF', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  logoutButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.1)', 
    paddingVertical: 6, 
    paddingHorizontal: 12, 
    borderRadius: 8 
  },
  logoutText: { 
    color: '#FFF', 
    fontSize: 13 
  },
  metricsRow: { 
    flexDirection: 'row', 
    marginBottom: 25 
  },
  metricCard: { 
    width: 160, 
    backgroundColor: '#FFF', 
    borderRadius: 16, 
    padding: 16, 
    marginRight: 15, 
    elevation: 2 
  },
  iconBadge: { 
    width: 36, 
    height: 36, 
    borderRadius: 10, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 12 
  },
  metricLabel: { 
    fontSize: 12, 
    color: '#777' 
  },
  metricValue: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#333', 
    marginVertical: 4 
  },
  metricTrend: { 
    fontSize: 11, 
    color: '#2ECC71', 
    fontWeight: '600' 
  },
  crudCard: { 
    backgroundColor: '#FFF', 
    borderRadius: 16, 
    padding: 16, 
    elevation: 2, 
    marginBottom: 20 
  },
  crudHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 15 
  },
  sectionTitle: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#333' 
  },
  addButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#9400D3', 
    paddingVertical: 8, 
    paddingHorizontal: 14, 
    borderRadius: 8 
  },
  addButtonText: { 
    color: '#FFF', 
    fontWeight: '600', 
    fontSize: 13 
  },
  tableHeaderRow: { 
    flexDirection: 'row', 
    borderBottomWidth: 1, 
    borderColor: '#EEE', 
    paddingBottom: 10, 
    marginBottom: 10 
  },
  tableHeaderCell: { 
    fontSize: 11, 
    fontWeight: 'bold', 
    color: '#999' 
  },
  tableRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 12, 
    borderBottomWidth: 1, 
    borderColor: '#FAFAFA' 
  },
  productThumbnail: { 
    width: 36, 
    height: 36, 
    borderRadius: 18, 
    backgroundColor: '#EEE' 
  },
  prodName: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#333' 
  },
  tableCell: { 
    fontSize: 13, 
    color: '#555' 
  },
  // ESTILOS DE INSIGNIAS DE LA TABLA GENERAL
  tableCategoryBadge: {
    backgroundColor: '#F4ECF7',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignSelf: 'flex-start'
  },
  tableCategoryText: {
    color: '#4A0E78',
    fontSize: 11,
    fontWeight: '600'
  },
  actionsContainer: { 
    flex: 1.2, 
    flexDirection: 'row', 
    justifyContent: 'flex-end' 
  },
  actionIcon: { 
    marginLeft: 12, 
    padding: 4 
  },
  ordersCard: { 
    backgroundColor: '#FFF', 
    borderRadius: 16, 
    padding: 16, 
    elevation: 2, 
    marginBottom: 20 
  },
  orderItem: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingVertical: 12, 
    borderBottomWidth: 1, 
    borderColor: '#FAFAFA' 
  },
  orderId: { 
    fontSize: 14, 
    fontWeight: 'bold', 
    color: '#333' 
  },
  orderUser: { 
    fontSize: 12, 
    color: '#777', 
    marginTop: 2 
  },
  orderPrice: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#333' 
  },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  modalContent: { 
    width: '85%', 
    backgroundColor: '#FFF', 
    borderRadius: 16, 
    padding: 20, 
    elevation: 5 
  },
  modalTitle: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#333', 
    marginBottom: 15 
  },
  modalInput: { 
    borderWidth: 1, 
    borderColor: '#DDD', 
    borderRadius: 8, 
    height: 45, 
    paddingHorizontal: 12, 
    marginBottom: 12, 
    color: '#333' 
  },
  // ESTILOS DE LOS CHIPS DENTRO DEL MODAL
  chipsFormScroll: {
    flexDirection: 'row',
    marginBottom: 14,
    marginTop: 2
  },
  formChip: {
    backgroundColor: '#F5F5F5',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0'
  },
  formChipActive: {
    backgroundColor: '#4A0E78',
    borderColor: '#4A0E78'
  },
  formChipText: {
    color: '#666',
    fontSize: 12,
    fontWeight: '500'
  },
  formChipTextActive: {
    color: '#FFF',
    fontWeight: 'bold'
  },
  modalButtonsRow: { 
    flexDirection: 'row', 
    justifyContent: 'flex-end', 
    marginTop: 10 
  },
  modalButton: { 
    paddingVertical: 10, 
    paddingHorizontal: 16, 
    borderRadius: 8, 
    marginLeft: 10 
  },
  imageLabel: { 
    fontSize: 13, 
    color: '#555', 
    fontWeight: '600', 
    marginBottom: 6 
  },
  filePickerContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    backgroundColor: '#F5F5F5', 
    padding: 10, 
    borderRadius: 8, 
    marginBottom: 12, 
    borderWidth: 1, 
    borderColor: '#E0E0E0' 
  },
  fileButton: { 
    backgroundColor: '#4A0E78', 
    paddingVertical: 8, 
    paddingHorizontal: 12, 
    borderRadius: 6, 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  fileButtonText: { 
    color: '#FFF', 
    fontSize: 12, 
    fontWeight: '600' 
  },
  previewImage: { 
    width: 40, 
    height: 40, 
    borderRadius: 6, 
    backgroundColor: '#DDD' 
  },
  noFileText: { 
    fontSize: 12, 
    color: '#999' 
  },
  pathPreviewContainer: { 
    marginBottom: 15, 
    backgroundColor: '#F4ECF7', 
    padding: 8, 
    borderRadius: 6, 
    borderWidth: 1, 
    borderColor: '#D2B4DE' 
  },
  pathPreviewText: { 
    fontSize: 11, 
    color: '#555' 
  },
  pathPreviewCode: { 
    fontSize: 11, 
    fontWeight: '700', 
    color: '#9400D3', 
    fontFamily: 'monospace', 
    marginTop: 2 
  }
});