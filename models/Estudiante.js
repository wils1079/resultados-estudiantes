const mongoose = require('mongoose');

const estudianteSchema = new mongoose.Schema({
  primerNombre: { type: String, required: true },
  primerApellido: { type: String, required: true },
  documento: { type: String, required: true },
  numeroRegistro: { type: String, required: true },
  puntajeTotal: { type: Number, required: true },
  nivel: { type: String },
  estado: { type: String },
  password: { type: String }
});

// 🔥 Fíjate bien: el tercer parámetro "estudiantes" fuerza a usar esa colección
module.exports = mongoose.model('Estudiante', estudianteSchema, 'estudiantes');
