const mongoose = require('mongoose');

async function connectDB() {
  // Soporta dos formas:
  // 1) MONGODB_URI (completa)
  // 2) MONGO_CONEXION + DB_NAME (se construye la URI final)
  const uriFromEnv = process.env.MONGODB_URI;
  const base = process.env.MONGO_CONEXION;
  const dbName = process.env.DB_NAME || 'agenda';

  let finalUri = uriFromEnv;

  if (!finalUri && base) {
    // Insertar el nombre de la base antes del query string si no está presente
    // Ej: mongodb+srv://host/ ?retry...  -> mongodb+srv://host/DB_NAME?retry...
    const qIndex = base.indexOf('?');
    if (qIndex === -1) {
      finalUri = `${base.replace(/\/$/, '')}/${dbName}`;
    } else {
      const left = base.substring(0, qIndex).replace(/\/$/, '');
      const right = base.substring(qIndex);
      // Si ya hay un path (left termina con /algo), no duplicar
      finalUri = /\/[^/]+$/.test(left) ? `${left}${right}` : `${left}/${dbName}${right}`;
    }
  }

  // Fallback razonable a local si nada configurado
  if (!finalUri) {
    finalUri = 'mongodb://localhost:27017/agenda';
    console.warn('MONGODB_URI/MONGO_CONEXION no definidos. Usando fallback local:', finalUri);
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(finalUri, {
    serverSelectionTimeoutMS: 10000,
  });
  console.log('MongoDB conectado');
}

module.exports = connectDB;
