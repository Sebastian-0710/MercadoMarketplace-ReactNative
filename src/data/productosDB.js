// src/data/productosDB.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@productos_mercado_market_v4';

let _productos = [
  // ==========================================
  // CATEGORÍA: TECNOLOGÍA (4 Productos)
  // ==========================================
  { 
    id: 1, 
    nombre: 'Auriculares Bluetooth ANC', 
    categoria: 'Tecnología', 
    precio: 79.99, 
    stock: 128, 
    imagenUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  },
  { 
    id: 2, 
    nombre: 'Monitor Gamer 24"', 
    categoria: 'Tecnología', 
    precio: 189.99, 
    stock: 45, 
    imagenUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  },
  { 
    id: 3, 
    nombre: 'Teclado Mecánico RGB', 
    categoria: 'Tecnología', 
    precio: 49.99, 
    stock: 80, 
    imagenUrl: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  },
  { 
    id: 4, 
    nombre: 'Smartphone Pro 256GB', 
    categoria: 'Tecnología', 
    precio: 899.99, 
    stock: 150, 
    imagenUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  },

  // ==========================================
  // CATEGORÍA: HOGAR (4 Productos)
  // ==========================================
  { 
    id: 5, 
    nombre: 'Cafetera Espresso Automática', 
    categoria: 'Hogar', 
    precio: 249.99, 
    stock: 20, 
    imagenUrl: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  },
  { 
    id: 6, 
    nombre: 'Aspiradora Robot Inteligente', 
    categoria: 'Hogar', 
    precio: 180.00, 
    stock: 35, 
    imagenUrl: 'https://images.unsplash.com/photo-1589634749000-1e72436442f6?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  },
  { 
    id: 7, 
    nombre: 'Lámpara de Escritorio LED', 
    categoria: 'Hogar', 
    precio: 34.99, 
    stock: 95, 
    imagenUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  },
  { 
    id: 8, 
    nombre: 'Juego de Sartenes (3 pzas)', 
    categoria: 'Hogar', 
    precio: 65.00, 
    stock: 50, 
    imagenUrl: 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  },

  // ==========================================
  // CATEGORÍA: DEPORTES (4 Productos)
  // ==========================================
  { 
    id: 9, 
    nombre: 'Tapete de Yoga Antideslizante', 
    categoria: 'Deportes', 
    precio: 25.50, 
    stock: 200, 
    imagenUrl: 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  },
  { 
    id: 10, 
    nombre: 'Mochila de Senderismo 40L', 
    categoria: 'Deportes', 
    precio: 55.00, 
    stock: 40, 
    imagenUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  },
  { 
    id: 11, 
    nombre: 'Mancuernas Ajustables (20kg)', 
    categoria: 'Deportes', 
    precio: 110.00, 
    stock: 15, 
    imagenUrl: 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  },
  { 
    id: 12, 
    nombre: 'Termo de Acero Inoxidable 1L', 
    categoria: 'Deportes', 
    precio: 18.99, 
    stock: 300, 
    imagenUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  },

  // ==========================================
  // CATEGORÍA: MODA (4 Productos)
  // ==========================================
  { 
    id: 13, 
    nombre: 'Chaqueta de Mezclilla Clásica', 
    categoria: 'Moda', 
    precio: 45.00, 
    stock: 60, 
    imagenUrl: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  },
  { 
    id: 14, 
    nombre: 'Tenis Casuales Urbanos', 
    categoria: 'Moda', 
    precio: 70.00, 
    stock: 85, 
    imagenUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  },
  { 
    id: 15, 
    nombre: 'Lentes de Sol Polarizados', 
    categoria: 'Moda', 
    precio: 29.99, 
    stock: 120, 
    imagenUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  },
  { 
    id: 16, 
    nombre: 'Reloj de Pulsera Minimalista', 
    categoria: 'Moda', 
    precio: 85.00, 
    stock: 40, 
    imagenUrl: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=300&q=80', 
    rutaAssetsFake: 'assets/default-prod.png' 
  }
];

export const cargarProductosPermanentes = async () => {
  try {
    const datosGuardados = await AsyncStorage.getItem(STORAGE_KEY);
    if (datosGuardados !== null) {
      _productos = JSON.parse(datosGuardados);
    } else {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(_productos));
    }
    return _productos;
  } catch (error) {
    console.error("Error al cargar productos:", error);
    return _productos;
  }
};

const guardarEnDisco = async () => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(_productos));
  } catch (error) {
    console.error("Error al guardar:", error);
  }
};

export const getProducts = () => {
  return _productos;
};

export const addProduct = (nombre, categoria, precio, stock, imagenUrl) => {
  const nuevo = {
    id: Date.now(),
    nombre,
    categoria,
    precio: parseFloat(precio),
    stock: parseInt(stock),
    imagenUrl,
    rutaAssetsFake: imagenUrl && imagenUrl.startsWith('http') ? 'assets/url-image.png' : ''
  };
  _productos.push(nuevo);
  guardarEnDisco(); 
  return { ok: true, products: _productos };
};

export const updateProduct = (id, nombre, categoria, precio, stock, imagenUrl) => {
  _productos = _productos.map(p => {
    if (p.id === id) {
      return {
        ...p,
        nombre,
        categoria,
        precio: parseFloat(precio),
        stock: parseInt(stock),
        imagenUrl,
        rutaAssetsFake: imagenUrl && imagenUrl.startsWith('http') ? 'assets/url-image.png' : p.rutaAssetsFake
      };
    }
    return p;
  });
  guardarEnDisco(); 
  return { ok: true, products: _productos };
};

export const deleteProduct = (id) => {
  _productos = _productos.filter(p => p.id !== id);
  guardarEnDisco(); 
  return { ok: true, products: _productos };
};