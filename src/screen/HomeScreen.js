// src/screen/HomeScreen.js
import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar, 
  Image, 
  TextInput,
  Dimensions,
  Alert,
  Modal
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { getProducts, cargarProductosPermanentes } from '../data/productosDB';

const { width, height } = Dimensions.get('window');

export default function HomeScreen({ route, navigation }) {
  // CAPTURA DE DATOS DE LA CUENTA (Si no vienen parámetros, usa valores por defecto académicos)
  const usuarioLogueado = route.params?.usuario || {
    nombre: "Sebastián",
    correo: "sebastian@correo.com",
    rol: "Administrador"
  };

  const [productos, setProductos] = useState(getProducts());
  const [productosFiltrados, setProductosFiltrados] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  
  // ESTADO PARA LA CATEGORÍA SELECCIONADA
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todos');

  // Lista de categorías que coinciden con las pestañas de la interfaz
  const categoriasLista = ['Todos', 'Tecnología', 'Hogar', 'Deportes', 'Moda', 'Vehículos'];
  
  // Estados de Modales e Historiales
  const [carrito, setCarrito] = useState([]);
  const [favoritos, setFavoritos] = useState([]);
  const [comprasRealizadas, setComprasRealizadas] = useState([]);
  
  // Lista fija de cupones y notificaciones simuladas
  const [cupones, setCupones] = useState([
    { codigo: 'BIENVENIDO10', descuento: 0.10, descripcion: '10% OFF en tu primera compra' },
    { codigo: 'ENVIO gratis', descuento: 5.00, descripcion: '$5.00 de descuento en envío' },
  ]);
  const [cupónAplicado, setCupónAplicado] = useState(null);

  const [notificaciones, setNotificaciones] = useState([
    { id: 1, titulo: '¡Envío en camino!', detalle: 'Tu última compra ya fue despachada.', fecha: 'Hoy' },
    { id: 2, titulo: 'Cupón disponible', detalle: 'Usa el código BIENVENIDO10 antes de que expire.', fecha: 'Ayer' }
  ]);

  // Visibilidad de ventanas modales
  const [modalCarritoVisible, setModalCarritoVisible] = useState(false);
  const [modalMenuVisible, setModalMenuVisible] = useState(false);
  const [seccionActivaModal, setSeccionActivaModal] = useState(null);
  
  // NUEVO ESTADO: Controla la ventana de datos del perfil
  const [modalPerfilVisible, setModalPerfilVisible] = useState(false);

  // Sincronizar y normalizar productos con categorías asignadas
  useEffect(() => {
    const sincronizarProductos = async () => {
      const data = await cargarProductosPermanentes();
      
      // Mapeo inteligente: Si el producto de la DB no viene con categoría, le asignamos una basada en su nombre
      const datosNormalizados = data.map((prod, index) => {
        if (prod.categoria) return prod;
        
        const nombreLower = prod.nombre.toLowerCase();
        let catAsignada = 'Tecnología'; // Por defecto para gadgets de tu proyecto
        
        if (nombreLower.includes('mueble') || nombreLower.includes('hogar') || nombreLower.includes('cama') || nombreLower.includes('silla')) {
          catAsignada = 'Hogar';
        } else if (nombreLower.includes('balon') || nombreLower.includes('tenis') || nombreLower.includes('deporte') || nombreLower.includes('camis')) {
          catAsignada = 'Deportes';
        } else if (nombreLower.includes('ropa') || nombreLower.includes('reloj') || nombreLower.includes('zapas') || nombreLower.includes('jean')) {
          catAsignada = 'Moda';
        } else if (nombreLower.includes('carro') || nombreLower.includes('moto') || nombreLower.includes('llanta') || nombreLower.includes('luces')) {
          catAsignada = 'Vehículos';
        } else if (index % 4 === 1) {
          // Distribución alterna para poblar otras categorías visualmente si son nombres genéricos
          catAsignada = 'Hogar';
        } else if (index % 4 === 2) {
          catAsignada = 'Moda';
        }
        
        return { ...prod, categoria: catAsignada };
      });

      setProductos(datosNormalizados);
      filtrarEcosistema(datosNormalizados, busqueda, categoriaSeleccionada);
    };

    const unsubscribe = navigation.addListener('focus', () => { sincronizarProductos(); });
    sincronizarProductos();
    return unsubscribe;
  }, [navigation]);

  // Función unificada para filtrar por texto Y por pestaña de categoría al mismo tiempo
  const filtrarEcosistema = (listaProductos, textoBusqueda, categoriaTab) => {
    let resultado = listaProductos;

    // 1. Filtrar por pestaña de categoría
    if (categoriaTab !== 'Todos') {
      resultado = resultado.filter(item => item.categoria === categoriaTab);
    }

    // 2. Filtrar por caja de texto de búsqueda
    if (textoBusqueda.trim() !== '') {
      resultado = resultado.filter(item => 
        item.nombre.toLowerCase().includes(textoBusqueda.toLowerCase())
      );
    }

    setProductosFiltrados(resultado);
  };

  // Manejador del cambio de texto en el buscador
  const handleBuscar = (texto) => {
    setBusqueda(texto);
    filtrarEcosistema(productos, texto, categoriaSeleccionada);
  };

  // Manejador al presionar una pestaña de categoría superior
  const handleSeleccionarCategoria = (cat) => {
    setCategoriaSeleccionada(cat);
    filtrarEcosistema(productos, busqueda, cat);
  };

  // Métodos del Carrito y Favoritos
  const handleAgregarAlCarrito = (producto) => {
    setCarrito((carritoActual) => {
      const existe = carritoActual.find(item => item.id === producto.id);
      if (existe) {
        return carritoActual.map(item => 
          item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      } else {
        return [...carritoActual, { id: producto.id, nombre: producto.nombre, precio: producto.precio, cantidad: 1 }];
      }
    });
    Alert.alert('¡Éxito!', `"${producto.nombre}" añadido al carrito.`);
  };

  const handleToggleFavorito = (producto) => {
    setFavoritos((favsActuales) => {
      const existe = favsActuales.find(item => item.id === producto.id);
      if (existe) {
        return favsActuales.filter(item => item.id !== producto.id);
      } else {
        return [...favsActuales, producto];
      }
    });
  };

  const totalArticulos = carrito.reduce((acumulado, item) => acumulado + item.cantidad, 0);
  const subtotalPagar = carrito.reduce((acumulado, item) => acumulado + (item.precio * item.cantidad), 0);
  const descuentoMonto = cupónAplicado ? (subtotalPagar * cupónAplicado.descuento) : 0;
  const totalPagar = subtotalPagar - descuentoMonto;

  const handleAplicarCupon = (cupon) => {
    if (subtotalPagar === 0) {
      Alert.alert('Carrito vacío', 'Agrega productos primero para aplicar un cupón.');
      return;
    }
    setCupónAplicado(cupon);
    Alert.alert('Cupón Aplicado', `Se ha aplicado el descuento de ${cupon.codigo}`);
  };

  const handleFinalizarCompra = () => {
    const nuevaCompra = {
      fecha: new Date().toLocaleDateString(),
      items: [...carrito],
      total: totalPagar
    };
    setComprasRealizadas([nuevaCompra, ...comprasRealizadas]);
    Alert.alert(
      'Compra Exitosa', 
      `¡Gracias por tu compra! Total pagado: $${totalPagar.toFixed(2)}`,
      [{ text: 'OK', onPress: () => { setCarrito([]); setCupónAplicado(null); setModalCarritoVisible(false); } }]
    );
  };

  const abrirSeccionDesdeMenu = (seccion) => {
    setSeccionActivaModal(seccion);
    setModalMenuVisible(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFD700" />

      {/* Navbar Amarilla */}
      <View style={styles.header}>
        <View style={styles.locationRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <Feather name="map-pin" size={14} color="#333" />
            <Text style={styles.locationText} numberOfLines={1}> Enviar a: Bogotá, Colombia</Text>
          </View>
          
          <TouchableOpacity style={styles.cartIconContainer} onPress={() => setModalCarritoVisible(true)}>
            <Feather name="shopping-cart" size={18} color="#333" />
            {totalArticulos > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{totalArticulos}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.searchRow}>
          <TouchableOpacity onPress={() => setModalMenuVisible(true)} style={styles.iconButton}>
            <Feather name="menu" size={24} color="#333" />
          </TouchableOpacity>
          
          <View style={styles.searchBarContainer}>
            <Feather name="search" size={18} color="#999" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar productos..."
              placeholderTextColor="#999"
              value={busqueda}
              onChangeText={handleBuscar}
            />
          </View>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* PESTAÑAS DE CATEGORÍAS TOTALMENTE INTERACTIVAS */}
        <View style={{ backgroundColor: '#FFF' }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
            {categoriasLista.map((cat, i) => {
              const esActiva = categoriaSeleccionada === cat;
              return (
                <TouchableOpacity 
                  key={i} 
                  style={[styles.catTab, esActiva && styles.catTabActive]}
                  onPress={() => handleSeleccionarCategoria(cat)}
                >
                  <Text style={[styles.catText, esActiva && styles.catActiveText]}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Banners de Promociones */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bannerScroll}>
          <View style={[styles.banner, { backgroundColor: '#2A65FF' }]}>
            <Text style={styles.bannerTitle}>Hasta 50% OFF</Text>
            <Text style={styles.bannerSub}>En la sección {categoriaSeleccionada}</Text>
          </View>
        </ScrollView>

        {/* Listado Dinámico */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {categoriaSeleccionada === 'Todos' ? 'Ofertas del día' : categoriaSeleccionada}
          </Text>
          <Text style={styles.verTodasText}>{productosFiltrados.length} encontrados</Text>
        </View>

        {productosFiltrados.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Feather name="search" size={40} color="#CCC" />
            <Text style={styles.emptyText}>No hay productos disponibles en esta sección actualmente.</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {productosFiltrados.map((item) => {
              const esFavorito = favoritos.some(fav => fav.id === item.id);
              return (
                <View key={item.id} style={styles.card}>
                  <View style={styles.imgWrap}>
                    {item.imagenUrl ? (
                      <Image source={{ uri: item.imagenUrl }} style={styles.img} />
                    ) : (
                      <Feather name="package" size={35} color="#CCC" />
                    )}
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{item.categoria}</Text>
                    </View>
                    <TouchableOpacity style={styles.fav} onPress={() => handleToggleFavorito(item)}>
                      <Feather name="heart" size={15} color={esFavorito ? "#FF3B30" : "#666"} fill={esFavorito ? "#FF3B30" : "transparent"} />
                    </TouchableOpacity>
                  </View>
                  
                  <View style={styles.info}>
                    <Text style={styles.pName} numberOfLines={2}>{item.nombre}</Text>
                    <Text style={styles.pPrice}>${item.precio.toFixed(2)}</Text>
                    <TouchableOpacity style={styles.addToCartButton} onPress={() => handleAgregarAlCarrito(item)}>
                      <Text style={styles.addToCartText}>Agregar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* MODAL 1: MENU HAMBURGUESA LATERAL (ACTUALIZADO CON PERFIL CLIQUEABLE) */}
      <Modal animationType="fade" transparent={true} visible={modalMenuVisible} onRequestClose={() => setModalMenuVisible(false)}>
        <View style={styles.menuOverlay}>
          <View style={styles.menuContent}>
            
            {/* ENCABEZADO DE USUARIO INTERACTIVO CON NOMBRE DE CUENTA REAL */}
            <TouchableOpacity 
              style={styles.menuUserHeader} 
              onPress={() => {
                setModalMenuVisible(false); // Cierra el menú hamburguesa
                setModalPerfilVisible(true); // Abre el modal de datos de usuario
              }}
            >
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarLetter}>
                  {usuarioLogueado.nombre ? usuarioLogueado.nombre.charAt(0).toUpperCase() : 'U'}
                </Text>
              </View>
              <View style={styles.menuUserInfo}>
                <Text style={styles.menuUserName} numberOfLines={1}>{usuarioLogueado.nombre}</Text>
                <Text style={styles.menuUserLevel}>Ver mis datos • {usuarioLogueado.rol}</Text>
              </View>
            </TouchableOpacity>

            <ScrollView style={styles.menuOptionsList}>
              <TouchableOpacity style={styles.menuOptionItem} onPress={() => setModalMenuVisible(false)}>
                <Feather name="home" size={20} color="#666" style={styles.menuOptionIcon} /><Text style={styles.menuOptionText}>Inicio</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuOptionItem} onPress={() => abrirSeccionDesdeMenu('compras')}>
                <Feather name="shopping-bag" size={20} color="#666" style={styles.menuOptionIcon} />
                <Text style={styles.menuOptionText}>Mis compras ({comprasRealizadas.length})</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuOptionItem} onPress={() => abrirSeccionDesdeMenu('favoritos')}>
                <Feather name="heart" size={20} color="#666" style={styles.menuOptionIcon} />
                <Text style={styles.menuOptionText}>Favoritos ({favoritos.length})</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuOptionItem} onPress={() => abrirSeccionDesdeMenu('cupones')}>
                <Feather name="tag" size={20} color="#666" style={styles.menuOptionIcon} />
                <Text style={styles.menuOptionText}>Mis cupones</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuOptionItem} onPress={() => abrirSeccionDesdeMenu('notificaciones')}>
                <Feather name="bell" size={20} color="#666" style={styles.menuOptionIcon} />
                <Text style={styles.menuOptionText}>Notificaciones ({notificaciones.length})</Text>
              </TouchableOpacity>

              {/* ENLACE DIRECTO AL ADMIN PANEL SI EL USUARIO TIENE EL ROL CORRECTO */}
              {usuarioLogueado.rol === 'Administrador' && (
                <TouchableOpacity 
                  style={styles.menuOptionItem} 
                  onPress={() => { setModalMenuVisible(false); navigation.navigate('Admin'); }}
                >
                  <Feather name="sliders" size={20} color="#1A60FF" style={styles.menuOptionIcon} />
                  <Text style={[styles.menuOptionText, { color: '#1A60FF', fontWeight: 'bold' }]}>Panel Admin</Text>
                </TouchableOpacity>
              )}
            </ScrollView>

            <TouchableOpacity style={styles.menuLogoutButton} onPress={() => { setModalMenuVisible(false); navigation.navigate('Login'); }}>
              <Feather name="log-out" size={20} color="#FF3B30" style={styles.menuOptionIcon} /><Text style={styles.menuLogoutText}>Cerrar sesión</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.menuCloseArea} onPress={() => setModalMenuVisible(false)} />
        </View>
      </Modal>

      {/* MODAL 2: SUBSECCIONES (COMPRAS, FAVS, CUPONES, NOTIFICACIONES) */}
      <Modal animationType="slide" transparent={true} visible={seccionActivaModal !== null} onRequestClose={() => setSeccionActivaModal(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {seccionActivaModal === 'compras' && 'Mis Compras'}
                {seccionActivaModal === 'favoritos' && 'Mis Favoritos'}
                {seccionActivaModal === 'cupones' && 'Cupones de Descuento'}
                {seccionActivaModal === 'notificaciones' && 'Notificaciones'}
              </Text>
              <TouchableOpacity onPress={() => setSeccionActivaModal(null)}><Feather name="x" size={24} color="#333" /></TouchableOpacity>
            </View>

            <ScrollView style={{ flex: 1 }}>
              {seccionActivaModal === 'compras' && (
                comprasRealizadas.length === 0 ? (
                  <Text style={styles.emptyTextCenter}>Aún no has realizado compras.</Text>
                ) : (
                  comprasRealizadas.map((compra, index) => (
                    <View key={index} style={styles.subCardItem}>
                      <Text style={styles.dateText}>Pedido del: {compra.fecha}</Text>
                      {compra.items.map((i, k) => (
                        <Text key={k} style={{ color: '#555' }}>• {i.nombre} (x{i.cantidad})</Text>
                      ))}
                      <Text style={styles.totalSubCard}>Total: ${compra.total.toFixed(2)}</Text>
                    </View>
                  ))
                )
              )}

              {seccionActivaModal === 'favoritos' && (
                favoritos.length === 0 ? (
                  <Text style={styles.emptyTextCenter}>No tienes productos favoritos aún.</Text>
                ) : (
                  favoritos.map((fav) => (
                    <View key={fav.id} style={styles.favRowItem}>
                      <Text style={{ fontSize: 14, fontWeight: '500', flex: 1 }}>{fav.nombre}</Text>
                      <Text style={{ fontWeight: 'bold', marginRight: 15 }}>${fav.precio.toFixed(2)}</Text>
                      <TouchableOpacity onPress={() => handleToggleFavorito(fav)}><Feather name="trash-2" size={18} color="#FF3B30" /></TouchableOpacity>
                    </View>
                  ))
                )
              )}

              {seccionActivaModal === 'cupones' && (
                cupones.map((cup, idx) => (
                  <View key={idx} style={styles.subCardItem}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={styles.couponCode}>{cup.codigo}</Text>
                      <TouchableOpacity style={styles.applyCouponBtn} onPress={() => handleAplicarCupon(cup)}>
                        <Text style={{ color: '#FFF', fontSize: 12, fontWeight: 'bold' }}>Aplicar</Text>
                      </TouchableOpacity>
                    </View>
                    <Text style={{ color: '#666', marginTop: 4 }}>{cup.descripcion}</Text>
                  </View>
                ))
              )}

              {seccionActivaModal === 'notificaciones' && (
                notificaciones.map((not) => (
                  <View key={not.id} style={styles.subCardItem}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={{ fontWeight: 'bold', color: '#333' }}>{not.titulo}</Text>
                      <Text style={{ fontSize: 11, color: '#999' }}>{not.fecha}</Text>
                    </View>
                    <Text style={{ color: '#666', marginTop: 4, fontSize: 13 }}>{not.detalle}</Text>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL 3: CARRITO */}
      <Modal animationType="slide" transparent={true} visible={modalCarritoVisible} onRequestClose={() => setModalCarritoVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Mi Carrito ({totalArticulos})</Text>
              <TouchableOpacity onPress={() => setModalCarritoVisible(false)}><Feather name="x" size={24} color="#333" /></TouchableOpacity>
            </View>

            {carrito.length === 0 ? (
              <View style={styles.emptyCartBody}>
                <Feather name="shopping-bag" size={50} color="#CCC" />
                <Text style={styles.emptyCartText}>Tu carrito está vacío.</Text>
              </View>
            ) : (
              <View style={{ flex: 1 }}>
                <ScrollView style={styles.cartItemsList}>
                  {carrito.map((item) => (
                    <View key={item.id} style={styles.cartItemCard}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cartItemName} numberOfLines={1}>{item.nombre}</Text>
                        <Text style={styles.cartItemPrice}>${item.precio.toFixed(2)} x {item.cantidad}</Text>
                      </View>
                      <Text style={styles.cartItemSubtotal}>${(item.precio * item.cantidad).toFixed(2)}</Text>
                    </View>
                  ))}
                </ScrollView>

                <View style={styles.checkoutContainer}>
                  {cupónAplicado && (
                    <View style={styles.discountRow}>
                      <Text style={{ color: '#00A650' }}>Cupón ({cupónAplicado.codigo})</Text>
                      <Text style={{ color: '#00A650' }}>-${descuentoMonto.toFixed(2)}</Text>
                    </View>
                  )}
                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total a pagar:</Text>
                    <Text style={styles.totalAmount}>${totalPagar.toFixed(2)}</Text>
                  </View>
                  <TouchableOpacity style={styles.checkoutButton} onPress={handleFinalizarCompra}>
                    <Text style={styles.checkoutButtonText}>Confirmar y Pagar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* NUEVO MODAL 4: DETALLES DE LOS DATOS COMPLETOS DEL USUARIO */}
      <Modal animationType="fade" transparent={true} visible={modalPerfilVisible} onRequestClose={() => setModalPerfilVisible(false)}>
        <View style={styles.perfilOverlay}>
          <View style={styles.perfilCard}>
            
            <View style={styles.perfilHeader}>
              <Text style={styles.perfilTitle}>Mis Datos de Registro</Text>
              <TouchableOpacity onPress={() => setModalPerfilVisible(false)}>
                <Feather name="x" size={22} color="#333" />
              </TouchableOpacity>
            </View>

            <View style={styles.perfilBody}>
              <View style={styles.perfilAvatarBig}>
                <Text style={styles.perfilAvatarLetterBig}>
                  {usuarioLogueado.nombre ? usuarioLogueado.nombre.charAt(0).toUpperCase() : 'U'}
                </Text>
              </View>

              <View style={styles.perfilDatoFila}>
                <Feather name="user" size={16} color="#555" style={{ marginRight: 10 }} />
                <View>
                  <Text style={styles.perfilLabel}>Nombre Completo</Text>
                  <Text style={styles.perfilValue}>{usuarioLogueado.nombre}</Text>
                </View>
              </View>

              <View style={styles.perfilDatoFila}>
                <Feather name="mail" size={16} color="#555" style={{ marginRight: 10 }} />
                <View>
                  <Text style={styles.perfilLabel}>Correo Electrónico</Text>
                  <Text style={styles.perfilValue}>{usuarioLogueado.correo}</Text>
                </View>
              </View>

              <View style={styles.perfilDatoFila}>
                <Feather name="shield" size={16} color="#555" style={{ marginRight: 10 }} />
                <View>
                  <Text style={styles.perfilLabel}>Rol asignado</Text>
                  <Text style={[styles.perfilValue, { color: '#1A60FF', fontWeight: 'bold' }]}>{usuarioLogueado.rol}</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity style={styles.perfilCloseBtn} onPress={() => setModalPerfilVisible(false)}>
              <Text style={styles.perfilCloseBtnText}>Entendido</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F5F5F5' 
  },

  header: { 
    backgroundColor: '#FFD700', 
    padding: 15, 
    paddingBottom: 12 
  },
  locationRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 10, 
    justifyContent: 'space-between' 
  },
  locationText: { 
    fontSize: 12, 
    color: '#333', 
    marginLeft: 4, 
    flex: 1 
  },
  cartIconContainer: { 
    position: 'relative', 
    padding: 6, 
    backgroundColor: 'rgba(0,0,0,0.05)', 
    borderRadius: 6 
  },
  cartBadge: { 
    position: 'absolute', 
    top: -4, 
    right: -4, 
    backgroundColor: '#FF3B30', 
    borderRadius: 9, 
    width: 16, 
    height: 16, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  cartBadgeText: { 
    color: '#FFF', 
    fontSize: 10, 
    fontWeight: 'bold' 
  },
  searchRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginTop: 2 
  },
  iconButton: { 
    paddingRight: 8 
  },
  searchBarContainer: { 
    flex: 1, 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#FFF', 
    paddingHorizontal: 12, 
    height: 40, 
    borderRadius: 8, 
    elevation: 2 
  },
  searchInput: { 
    flex: 1, 
    fontSize: 14, 
    color: '#333' 
  },

  catScroll: { 
    paddingVertical: 12, 
    paddingHorizontal: 15 
  },
  catTab: { 
    marginRight: 22, 
    paddingBottom: 6 
  },
  catTabActive: { 
    borderBottomWidth: 3, 
    borderColor: '#1A60FF' 
  },
  catText: { 
    color: '#666', 
    fontSize: 14, 
    fontWeight: '500' 
  },
  catActiveText: { 
    color: '#1A60FF', 
    fontWeight: 'bold' 
  },

  bannerScroll: { 
    padding: 15 
  },
  banner: { 
    width: width * 0.9, 
    height: 90, 
    borderRadius: 12, 
    padding: 20, 
    justifyContent: 'center' 
  },
  bannerTitle: { 
    color: '#FFF', 
    fontSize: 18, 
    fontWeight: 'bold' 
  },
  bannerSub: { 
    color: '#FFF', 
    fontSize: 13, 
    marginTop: 2 
  },

  sectionHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 15, 
    marginTop: 5, 
    marginBottom: 12 
  },
  sectionTitle: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#333' 
  },
  verTodasText: { 
    fontSize: 12, 
    color: '#666' 
  },
  grid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'space-between', 
    paddingHorizontal: 15 
  },
  card: { 
    backgroundColor: '#FFF', 
    width: '48%', 
    borderRadius: 12, 
    marginBottom: 15, 
    overflow: 'hidden', 
    elevation: 2 
  },
  imgWrap: { 
    width: '100%', 
    height: 140, 
    backgroundColor: '#FAFAFA', 
    justifyContent: 'center', 
    alignItems: 'center', 
    position: 'relative' 
  },
  img: { 
    width: '100%', 
    height: '100%', 
    resizeMode: 'cover' 
  },
  badge: { 
    position: 'absolute', 
    top: 10, 
    left: 10, 
    backgroundColor: '#00A650', 
    paddingVertical: 3, 
    paddingHorizontal: 6, 
    borderRadius: 4 
  },
  badgeText: { 
    color: '#FFF', 
    fontSize: 9, 
    fontWeight: 'bold' 
  },
  fav: { 
    position: 'absolute', 
    top: 10, 
    right: 10, 
    backgroundColor: '#FFF', 
    padding: 6, 
    borderRadius: 15, 
    elevation: 1 
  },
  info: { 
    padding: 10 
  },
  pName: { 
    fontSize: 13, 
    color: '#333', 
    height: 36 
  },
  pPrice: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#333', 
    marginTop: 4, 
    marginBottom: 8 
  },
  addToCartButton: { 
    backgroundColor: '#1A60FF', 
    paddingVertical: 6, 
    borderRadius: 6, 
    alignItems: 'center' 
  },
  addToCartText: { 
    color: '#FFF', 
    fontSize: 12, 
    fontWeight: '600' 
  },
  emptyContainer: { 
    alignItems: 'center', 
    padding: 50, 
    width: '100%' 
  },
  emptyText: { 
    color: '#999', 
    marginTop: 10, 
    textAlign: 'center', 
    fontSize: 14, 
    paddingHorizontal: 20 
  },

  menuOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    flexDirection: 'row' 
  },
  menuContent: { 
    backgroundColor: '#FFF', 
    width: width * 0.75, 
    height: '100%', 
    padding: 20, 
    paddingTop: 40 
  },
  menuCloseArea: { 
    flex: 1, 
    height: '100%' 
  },
  menuUserHeader: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#FFD700', 
    padding: 15, 
    borderRadius: 12, 
    marginBottom: 20 
  },
  avatarCircle: { 
    width: 50, height: 50, 
    borderRadius: 25, 
    backgroundColor: '#FFF', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  avatarLetter: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    color: '#1A306E' 
  },
  menuUserInfo: { 
    marginLeft: 12, 
    flex: 1 
  },
  menuUserName: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#1A306E' 
  },
  menuUserLevel: { 
    fontSize: 11, 
    color: '#555', 
    marginTop: 2 
  },
  menuOptionsList: { 
    flex: 1 
  },
  menuOptionItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 14 
  },
  menuOptionIcon: { 
    marginRight: 14, 
    width: 22 
  },
  menuOptionText: { 
    fontSize: 15, 
    color: '#333', 
    fontWeight: '500' 
  },
  menuLogoutButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 16, 
    borderTopWidth: 1, 
    borderColor: '#EEE' 
  },
  menuLogoutText: { 
    fontSize: 15, 
    color: '#FF3B30', 
    fontWeight: 'bold' 
  },

  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'flex-end' 
  },
  modalContent: { 
    backgroundColor: '#FFF', 
    height: height * 0.7, 
    borderTopLeftRadius: 24, 
    borderTopRightRadius: 24, 
    padding: 20 
  },
  modalHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 15, 
    paddingBottom: 10, 
    borderBottomWidth: 1, 
    borderColor: '#EEE' 
  },
  modalTitle: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    color: '#333' 
  },
  emptyTextCenter: { 
    textAlign: 'center', 
    color: '#999', 
    marginTop: 40, 
    fontSize: 15 
  },

  subCardItem: { 
    backgroundColor: '#F9F9F9', 
    padding: 15, 
    borderRadius: 12, 
    marginBottom: 12, 
    borderWidth: 1, 
    borderColor: '#EEE' 
  },
  dateText: { 
    fontWeight: 'bold', 
    color: '#333', 
    marginBottom: 6 
  },
  totalSubCard: { 
    fontWeight: 'bold', 
    color: '#00A650', 
    marginTop: 6, 
    textAlign: 'right' 
  },
  favRowItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    backgroundColor: '#FFF', 
    padding: 12, 
    borderRadius: 8, 
    marginBottom: 8, 
    elevation: 1 
  },
  couponCode: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#1A60FF', 
    backgroundColor: '#E8F0FF', 
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    borderRadius: 6 
  },
  applyCouponBtn: { 
    backgroundColor: '#00A650', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 6 
  },

  emptyCartBody: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  emptyCartText: { 
    fontSize: 16, 
    color: '#999', 
    marginTop: 12 
  },
  cartItemsList: { 
    flex: 1 
  },
  cartItemCard: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingVertical: 12, 
    borderBottomWidth: 1, 
    borderColor: '#F0F0F0' 
  },
  cartItemName: { 
    fontSize: 15, 
    color: '#333' 
  },
  cartItemPrice: { 
    fontSize: 13, 
    color: '#666' 
  },
  cartItemSubtotal: { 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  checkoutContainer: { 
    borderTopWidth: 1, 
    borderColor: '#EEE', 
    paddingTop: 15 
  },
  discountRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 8 
  },
  totalRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 15 
  },
  totalLabel: { 
    fontSize: 18, 
    fontWeight: 'bold' 
  },
  totalAmount: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    color: '#00A650' 
  },
  checkoutButton: { 
    backgroundColor: '#00A650', 
    height: 50, 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  checkoutButtonText: { 
    color: '#FFF', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },

  perfilOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.6)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  perfilCard: { 
    width: '85%', 
    backgroundColor: '#FFF', 
    borderRadius: 16, 
    padding: 20, 
    elevation: 5 
  },
  perfilHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    borderBottomWidth: 1, 
    borderColor: '#EEE', 
    paddingBottom: 10, 
    marginBottom: 15 
  },
  perfilTitle: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#333' 
  },
  perfilBody: { 
    alignItems: 'center', 
    marginBottom: 20 
  },
  perfilAvatarBig: { 
    width: 70, 
    height: 70, 
    borderRadius: 35, 
    backgroundColor: '#FFD700', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 20, 
    borderWidth: 1, 
    borderColor: '#E6C200' 
  },
  perfilAvatarLetterBig: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    color: '#1A306E' 
  },
  perfilDatoFila: { 
    flexDirection: 'row', 
    width: '100%', 
    alignItems: 'center', 
    marginBottom: 12, 
    backgroundColor: '#F9F9F9', 
    padding: 10, 
    borderRadius: 8, 
    borderWidth: 1, 
    borderColor: '#ECECEC' 
  },
  perfilLabel: { 
    fontSize: 11, 
    color: '#777', 
    fontWeight: '500' 
  },
  perfilValue: { 
    fontSize: 14, 
    color: '#333', 
    fontWeight: '600', 
    marginTop: 1 
  },
  perfilCloseBtn: { 
    backgroundColor: '#1A306E', 
    height: 45, 
    borderRadius: 8, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  perfilCloseBtnText: { 
    color: '#FFF', 
    fontWeight: 'bold', 
    fontSize: 14 
  }
});