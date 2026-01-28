/**
 * ============================================
 * ARCHIVO: validation.js
 * ESTADO: NUEVO
 * ============================================
 * 
 * UTILIDADES DE VALIDACIÓN CENTRALIZADAS
 * 
 * Funciones para validar datos del usuario según requisitos ecuatorianos
 * y requerimientos del sistema.
 * 
 * FUNCIONES INCLUIDAS (TODAS NUEVAS):
 * - validarCedula(): Valida 10 dígitos
 * - validarTelefono(): Valida formato 09XXXXXXXX
 * - validarEmail(): Valida formato de email
 * - validarContraseña(): Valida 6+ caracteres, mayúscula, número
 * - validarFechaValida(): Valida que no sea pasada
 * - validarFechaFutura(): Valida fecha futura
 * - validarHora(): Valida formato de hora
 * - validarEdad(): Valida edad mínima
 * - obtenerMensajeError(): Mensajes de error personalizados
 * 
 * USO:
 * import { validarCedula, validarTelefono } from '../utils/validation';
 */

/**
 * Valida una cédula ecuatoriana (10 dígitos)
 * @param {string} cedula - La cédula a validar
 * @returns {boolean} - true si es válida, false si no
 */
export function validarCedula(cedula) {
  // Validar formato: debe ser números y tener exactamente 10 dígitos
  // Simplificado: solo verificar que sean 10 dígitos
  return /^\d{10}$/.test(cedula);
}

/**
 * Valida un número telefónico ecuatoriano
 * @param {string} telefono - El teléfono a validar
 * @returns {boolean} - true si es válido, false si no
 */
export function validarTelefono(telefono) {
  // Ecuador: Celulares comienzan con 09, seguidos de 8 dígitos
  // Patrón: 09XXXXXXXX (10 dígitos totales)
  return /^09\d{8}$/.test(telefono);
}

/**
 * Valida la edad de una persona basada en su fecha de nacimiento
 * @param {string} fechaNacimiento - Fecha en formato YYYY-MM-DD
 * @param {number} edadMinima - Edad mínima requerida (por defecto 18)
 * @returns {boolean} - true si cumple con la edad mínima
 */
export function validarEdad(fechaNacimiento, edadMinima = 18) {
  const hoy = new Date();
  const nacimiento = new Date(fechaNacimiento);

  // Calcular edad
  let edad = hoy.getFullYear() - nacimiento.getFullYear();

  // Ajustar si el cumpleaños aún no ha ocurrido este año
  const mes = hoy.getMonth() - nacimiento.getMonth();
  if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
    edad--;
  }

  return edad >= edadMinima;
}

/**
 * Valida que una fecha sea futura (después de hoy)
 * @param {string} fecha - Fecha en formato YYYY-MM-DD
 * @returns {boolean} - true si la fecha es futura
 */
export function validarFechaFutura(fecha) {
  const fechaSeleccionada = new Date(fecha);
  const hoy = new Date();
  
  // Establecer hora a medianoche para comparación justa
  hoy.setHours(0, 0, 0, 0);
  fechaSeleccionada.setHours(0, 0, 0, 0);

  return fechaSeleccionada > hoy;
}

/**
 * Valida un correo electrónico
 * @param {string} email - El correo a validar
 * @returns {boolean} - true si es válido
 */
export function validarEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Valida una contraseña
 * Requisitos:
 * - Mínimo 6 caracteres
 * - Contiene al menos una mayúscula
 * - Contiene al menos un número
 * @param {string} password - La contraseña a validar
 * @returns {object} - { valida: boolean, mensajes: string[] }
 */
export function validarContraseña(password) {
  const mensajes = [];
  let valida = true;

  if (password.length < 6) {
    mensajes.push('La contraseña debe tener mínimo 6 caracteres');
    valida = false;
  }

  if (!/[A-Z]/.test(password)) {
    mensajes.push('La contraseña debe contener al menos una mayúscula');
    valida = false;
  }

  if (!/\d/.test(password)) {
    mensajes.push('La contraseña debe contener al menos un número');
    valida = false;
  }

  return { valida, mensajes };
}

/**
 * Valida que no sea una fecha anterior a hoy
 * @param {string} fecha - Fecha en formato YYYY-MM-DD
 * @returns {boolean} - true si la fecha es válida (hoy o futura)
 */
export function validarFechaValida(fecha) {
  const fechaSeleccionada = new Date(fecha);
  const hoy = new Date();
  
  hoy.setHours(0, 0, 0, 0);
  fechaSeleccionada.setHours(0, 0, 0, 0);

  return fechaSeleccionada >= hoy;
}

/**
 * Valida que una hora sea válida (formato HH:MM)
 * @param {string} hora - Hora en formato HH:MM
 * @returns {boolean} - true si es válida
 */
export function validarHora(hora) {
  return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(hora);
}

/**
 * Obtiene mensaje de error para un campo específico
 * @param {string} campo - Nombre del campo
 * @param {string} valor - Valor a validar
 * @returns {string} - Mensaje de error o vacío si es válido
 */
export function obtenerMensajeError(campo, valor) {
  if (!valor) {
    return `${campo} es requerido`;
  }

  switch (campo.toLowerCase()) {
    case 'cedula':
      return validarCedula(valor) ? '' : 'Cédula inválida. Debe ser 10 dígitos válidos';
    case 'telefono':
      return validarTelefono(valor) ? '' : 'Teléfono inválido. Formato: 09XXXXXXXX';
    case 'email':
      return validarEmail(valor) ? '' : 'Correo electrónico inválido';
    case 'fecha':
      return validarFechaValida(valor) ? '' : 'La fecha no puede ser anterior a hoy';
    default:
      return '';
  }
}

// Exportar todas las funciones
export default {
  validarCedula,
  validarTelefono,
  validarEdad,
  validarFechaFutura,
  validarEmail,
  validarContraseña,
  validarFechaValida,
  validarHora,
  obtenerMensajeError
};
