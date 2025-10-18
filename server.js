// server.js - Express + Mongoose backend
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Record = require('./models/Record');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');
const cors = require('cors');

// ✅ Agregar importaciones faltantes
const bcrypt = require('bcryptjs');
const Coordinador = require('./models/Coordinador');

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.MONGO_URI) {
  console.warn("mongodb+srv://williamcala_db_user:williamcala@cluster0.bzjgr8y.mongodb.net/resultadospruebas?retryWrites=true&w=majority&appName=Cluster0");
}

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'secret_dev',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

app.use(express.static(path.join(__dirname, 'public')));

// Conexión a MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/resultadosdb', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB conectado'))
  .catch(err => console.error('Error conexión MongoDB:', err.message));

// Utilidades de negocio
function nivelFromScore(P) {
  if (P > 300) return 'Error';
  if (P >= 191) return 'Nivel 4';
  if (P >= 156) return 'Nivel 3';
  if (P >= 126) return 'Nivel 2';
  if (P >= 0) return 'Nivel 1';
  return 'Error';
}
function englishCEFR(P) {
  if (P > 300) return 'Error';
  if (P >= 251) return 'C2';
  if (P >= 201) return 'C1';
  if (P >= 151) return 'B2';
  if (P >= 101) return 'B1';
  if (P >= 51) return 'A2';
  return 'A1';
}
function statusFromTotal(total) {
  return (total > 80) ? 'Aprobado' : 'No Aprobado';
}

// ✅ Corrección del login del coordinador
app.post('/login-coordinador', async (req, res) => {
  const { usuario, password } = req.body;
  console.log('📩 Datos recibidos en login:', usuario, password);

  try {
    const coordinador = await Coordinador.findOne({ usuario });
    console.log('📦 Coordinador encontrado:', coordinador);

    if (!coordinador) {
      return res.status(401).json({ success: false, message: 'Usuario no encontrado' });
    }

    // ✅ Si las contraseñas están en texto plano, usa comparación directa
    if (password === coordinador.password) {
      req.session.coordinator = coordinador.usuario;
      return res.json({ success: true, message: 'Inicio de sesión exitoso (texto plano)' });
    }

    // ✅ Si las contraseñas están encriptadas, usar bcrypt
    const valid = await bcrypt.compare(password, coordinador.password);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Contraseña incorrecta' });
    }

    req.session.coordinator = coordinador.usuario;
    res.json({ success: true, message: 'Inicio de sesión exitoso' });
  } catch (err) {
    console.error('❌ Error en login:', err);
    res.status(500).json({ success: false, message: 'Error en el servidor' });
  }
});

function requireAuth(req, res, next) {
  if (req.session && req.session.coordinator) return next();
  return res.status(401).json({ message: 'No autorizado' });
}

const Estudiante = require('./models/Estudiante');

// ✅ CORREGIDO: búsqueda de estudiante por documento (string)
app.get('/api/records/document/:document', async (req, res) => {
  try {
    const documento = req.params.document.toString().trim();
    console.log('📩 Documento recibido:', documento);

    const estudiante = await Estudiante.findOne({ documento: documento });
    console.log('📦 Resultado encontrado:', estudiante);

    if (!estudiante) {
      return res.status(404).json({ message: 'No encontrado' });
    }

    res.json(estudiante);
  } catch (err) {
    console.error('❌ Error en la consulta:', err);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// API: listar todos (coordinador)
app.get('/api/records', requireAuth, async (req, res) => {
  try {
    const records = await Record.find().lean();
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// API: crear registro (coordinador)
app.post('/api/records', requireAuth, async (req, res) => {
  try {
    const data = req.body;
    const totalScore = Number(data.totalScore);
    if (totalScore > 300) return res.status(400).json({ message: 'Puntuación total > 300 (Error)' });

    const breakdown = (data.breakdown || []).map(b => {
      const s = Number(b.score || 0);
      return {
        name: b.name,
        score: s,
        level: nivelFromScore(s)
      };
    });

    const englishSub = breakdown.find(b => b.name && b.name.toLowerCase().includes('inglés'));
    const englishLevel = englishSub ? englishCEFR(englishSub.score) : '';

    const rec = new Record({
      firstName: data.firstName,
      lastName: data.lastName,
      document: data.document,
      regNumber: data.regNumber,
      totalScore: totalScore,
      level: nivelFromScore(totalScore),
      status: statusFromTotal(totalScore),
      breakdown: breakdown,
      englishLevel
    });

    await rec.save();
    res.json({ ok: true, record: rec });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// API: obtener por id
app.get('/api/records/:id', requireAuth, async (req, res) => {
  try {
    const rec = await Record.findById(req.params.id).lean();
    if (!rec) return res.status(404).json({ message: 'No encontrado' });
    res.json(rec);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// API pública para detalle
app.get('/api/public/records/:id', async (req, res) => {
  try {
    const rec = await Record.findById(req.params.id).lean();
    if (!rec) return res.status(404).json({ message: 'No encontrado' });
    res.json(rec);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// API: actualizar
app.put('/api/records/:id', requireAuth, async (req, res) => {
  try {
    const data = req.body;
    const totalScore = Number(data.totalScore);
    if (totalScore > 300) return res.status(400).json({ message: 'Puntuación total > 300 (Error)' });

    const breakdown = (data.breakdown || []).map(b => {
      const s = Number(b.score || 0);
      return {
        name: b.name,
        score: s,
        level: nivelFromScore(s)
      };
    });
    const englishSub = breakdown.find(b => b.name && b.name.toLowerCase().includes('inglés'));
    const englishLevel = englishSub ? englishCEFR(englishSub.score) : '';

    const updated = await Record.findByIdAndUpdate(req.params.id, {
      firstName: data.firstName,
      lastName: data.lastName,
      document: data.document,
      regNumber: data.regNumber,
      totalScore: totalScore,
      level: nivelFromScore(totalScore),
      status: statusFromTotal(totalScore),
      breakdown,
      englishLevel
    }, { new: true });

    res.json({ ok: true, record: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// API: eliminar
app.delete('/api/records/:id', requireAuth, async (req, res) => {
  try {
    await Record.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// logout
app.post('/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

// Fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log('Servidor escuchando en puerto', PORT);
});
