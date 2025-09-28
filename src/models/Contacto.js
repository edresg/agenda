const { Schema, model } = require('mongoose');

const emailRegex = /^[\w-.]+@([\w-]+\.)+[\w-]{2,}$/i;
const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s0-9]{5,}$/;

const ContactoSchema = new Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es requerido'],
      minlength: [3, 'El nombre debe tener al menos 3 caracteres'],
      trim: true,
    },
    telefono: {
      type: String,
      required: [true, 'El teléfono es requerido'],
      validate: {
        validator: (v) => phoneRegex.test(v),
        message: 'Formato de teléfono inválido',
      },
      trim: true,
    },
    correo: {
      type: String,
      validate: {
        validator: (v) => !v || emailRegex.test(v),
        message: 'Formato de correo inválido',
      },
      lowercase: true,
      trim: true,
    },
  },
  { timestamps: true }
);

ContactoSchema.index({ nombre: 1 });

module.exports = model('Contacto', ContactoSchema);
