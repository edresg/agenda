const mongoose = require('mongoose');

/**
 * Middleware para validar ObjectId de MongoDB
 * Verifica que el ID proporcionado sea un ObjectId válido de MongoDB
 */
const validarContactoId = (req, res, next) => {
  const { id } = req.params;

  // Verificar si es un ObjectId válido de MongoDB
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      error: 'ID inválido. Debe ser un ObjectId válido de MongoDB.'
    });
  }

  // Agregar el ID validado al objeto de solicitud para su uso posterior
  req.contactoId = id;
  next();
};

/**
 * Middleware para validar los datos del contacto
 * Valida los campos requeridos y su formato
 */
const validarDatosContacto = (req, res, next) => {
  const { nombre, telefono, correo } = req.body;
  const errores = [];

  // Validar nombre
  if (!nombre || nombre.trim() === '') {
    errores.push('El nombre es obligatorio');
  } else if (nombre.trim().length < 3) {
    errores.push('El nombre debe tener al menos 3 caracteres');
  }

  // Validar teléfono
  if (!telefono || telefono.trim() === '') {
    errores.push('El teléfono es obligatorio');
  } else {
    const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s0-9]{5,}$/;
    if (!phoneRegex.test(telefono)) {
      errores.push('Formato de teléfono inválido');
    }
  }

  // Validar correo electrónico (opcional)
  if (correo && correo.trim() !== '') {
    const emailRegex = /^[\w-.]+@([\w-]+\.)+[\w-]{2,}$/i;
    if (!emailRegex.test(correo)) {
      errores.push('Formato de correo electrónico inválido');
    }
  }

  // Si hay errores, devolverlos
  if (errores.length > 0) {
    return res.status(400).json({ 
      error: 'Error de validación',
      detalles: errores 
    });
  }

  // Limpiar y normalizar los datos
  req.body.nombre = nombre.trim();
  req.body.telefono = telefono.trim();
  if (correo) {
    req.body.correo = correo.trim().toLowerCase();
  }

  next();
};

/**
 * Middleware para manejo de errores global
 * Captura y maneja los errores de forma centralizada
 */
const manejarErrores = (err, req, res, next) => {
  console.error('Error:', err);
  
  // Manejar errores de validación de Mongoose
  if (err.name === 'ValidationError') {
    const errores = Object.values(err.errors).map(error => error.message);
    return res.status(400).json({
      error: 'Error de validación',
      detalles: errores
    });
  }

  // Manejar errores de duplicado (índices únicos)
  if (err.code === 11000) {
    const campo = Object.keys(err.keyPattern)[0];
    return res.status(400).json({
      error: 'Error de duplicado',
      mensaje: `El ${campo} ya existe en la base de datos`
    });
  }

  // Error por defecto
  res.status(500).json({
    error: 'Error interno del servidor',
    mensaje: 'Ha ocurrido un error inesperado'
  });
};

/**
 * Middleware para registrar las solicitudes HTTP
 * Útil para depuración y monitoreo
 */
const registrarSolicitud = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  
  // Opcional: Registrar el cuerpo de la solicitud para POST y PUT
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    console.log('Cuerpo de la solicitud:', JSON.stringify(req.body, null, 2));
  }
  
  next();
};

module.exports = {
  validarContactoId,
  validarDatosContacto,
  manejarErrores,
  registrarSolicitud
};
