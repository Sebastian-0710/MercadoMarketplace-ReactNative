// src/data/usersDB.js

// Diccionario de usuarios en memoria (Estructura exacta del profesor)
const users = {
  // Cuentas por defecto integradas con la estructura oficial
  "comprador@mercado.com": { nombre: "Comprador Prueba", correo: "comprador@mercado.com", password: "123", role: "user" },
  "admin@mercado.com": { nombre: "Administrador General", correo: "admin@mercado.com", password: "456", role: "admin" }
};

/**
 * Guarda un usuario nuevo.
 * Si el correo ya existe, devuelve false.
 */
export function saveUser(nombre, correo, password, role = 'user') {
  if (users[correo]) {
    // ya existe un usuario con ese correo
    return false;
  }

  // Conservamos el rol para mantener tu flujo de Admin/User intacto
  users[correo] = { nombre, correo, password, role };
  return true;
}

/**
 * Valida un usuario al hacer login.
 */
export function validateUser(correo, password) {
  const user = users[correo];

  if (!user) {
    return { ok: false, reason: 'not_found' };
  }

  if (user.password !== password) {
    return { ok: false, reason: 'wrong_password' };
  }

  return { ok: true, user };
}