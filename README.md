# Sistema de Consulta de Resultados - Proyecto

## Descripción
Proyecto web simple (Node.js + Express + MongoDB) para:
- Login como **Estudiante** por número de documento y consulta de resultados.
- Login como **Coordinador** (usuario/contraseña) para agregar/editar/eliminar registros.
- Almacenamiento en MongoDB (cluster). Se conectará usando la variable de entorno `MONGO_URI`.

## Requisitos
- Node.js 18+ y npm
- Un cluster de MongoDB (Atlas u otro). Obtener la URI de conexión.

## Instalación
1. Copiar `.env.example` a `.env` y editar:
   - `MONGO_URI` = URI de MongoDB
   - `SESSION_SECRET` = cadena secreta para sesiones
   - `COORD_USER` y `COORD_PASS` = credenciales del coordinador (por defecto: `admin`/`admin`)

2. Instalar dependencias:
```bash
npm install
```

3. Iniciar la app:
```bash
node server.js
```

4. Abrir en el navegador:
```
http://localhost:3000
```

## Notas importantes sobre reglas de negocio implementadas
- Estado **Aprobado**: `puntaje total > 80` (según especificación).
- Niveles numéricos (columna "Nivel") calculados por puntaje `P`:
  - 0 ≤ P ≤ 125 : `Nivel 1`
  - 126 ≤ P ≤ 155 : `Nivel 2`
  - 156 ≤ P ≤ 190 : `Nivel 3`
  - 191 ≤ P ≤ 300 : `Nivel 4`
  - P > 300 : `Error` (la API rechazará registros con puntaje > 300).
- Nivel de inglés (CEFR) inferido por puntaje en la materia Inglés:
  - 0-50: A1
  - 51-100: A2
  - 101-150: B1
  - 151-200: B2
  - 201-250: C1
  - 251-300: C2

## Estructura
- `server.js` - servidor Express + API
- `models/Record.js` - esquema Mongoose
- `public/` - front-end (HTML/CSS/JS)
- `.env.example` - variables de entorno

## Seguridad y ajustes
- Esta es una implementación educativa. Para producción:
  - Usar HTTPS.
  - Validaciones del lado servidor más estrictas.
  - Manejo de usuarios con hash de contraseñas.
  - Sanitizar inputs, limit rate, etc.
