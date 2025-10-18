// models/Record.js
const mongoose = require('mongoose');

const BreakdownSchema = new mongoose.Schema({
  name: { type: String, required: true },
  score: { type: Number, required: true },
  level: { type: String, required: true }
}, { _id: false });

const RecordSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  document: { type: String, index: true, unique: true, required: true },
  regNumber: String,
  totalScore: Number,
  level: String,
  status: String,
  breakdown: [BreakdownSchema],
  englishLevel: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Record', RecordSchema);
