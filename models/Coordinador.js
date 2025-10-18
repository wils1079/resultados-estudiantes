const mongoose = require('mongoose');

const coordinadorSchema = new mongoose.Schema({
  nombre: String,
  usuario: String,
  password: String,
  rol: String
});

module.exports = mongoose.model('Coordinador', coordinadorSchema);
