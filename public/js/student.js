// student.js
document.getElementById('studentForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const documento = document.getElementById('documentInput').value.trim();
  const msg = document.getElementById('message');
  const resArea = document.getElementById('resultArea');
  const row = document.getElementById('resultRow');

  msg.innerHTML = '';
  resArea.style.display = 'none';
  row.innerHTML = '';

  if (!documento) {
    msg.innerHTML = `<div class="alert alert-warning">Ingrese un número de documento.</div>`;
    return;
  }

  try {
    console.log('🔍 Buscando documento:', documento);

    const response = await fetch(`/api/records/document/${encodeURIComponent(documento)}`);
    console.log('✅ Respuesta recibida:', response.status, response.statusText);

    // Si la respuesta no es 200 OK
    if (!response.ok) {
      let errorMessage = 'No encontrado';
      try {
        const errorData = await response.json();
        if (errorData.message) errorMessage = errorData.message;
      } catch (_) {
        // Si no hay JSON, ignora
      }

      msg.innerHTML = `<div class="alert alert-warning">${errorMessage}</div>`;
      return;
    }

    // Parsear JSON
    const data = await response.json();
    console.log('📦 Datos recibidos:', data);

    // Validar que haya datos
    if (!data || Object.keys(data).length === 0) {
      msg.innerHTML = `<div class="alert alert-warning">No se encontraron resultados para este documento.</div>`;
      return;
    }

    // Mostrar resultados
    row.innerHTML = `
      <tr>
        <td>${data.primerNombre || ''}</td>
        <td>${data.primerApellido || ''}</td>
        <td>${data.documento || ''}</td>
        <td>${data.numeroRegistro || ''}</td>
        <td>${data.puntajeTotal ?? ''}</td>
        <td>${data.nivel || ''}</td>
        <td>${data.estado || ''}</td>
      </tr>
    `;

    resArea.style.display = 'block';

    // Configurar botón de detalle
    const detalleBtn = document.getElementById('detalleBtn');
    if (detalleBtn) {
      detalleBtn.onclick = () => {
        window.location.href = `/detail.html?id=${encodeURIComponent(data._id)}`;
      };
    } else {
      console.warn('⚠️ No se encontró el botón detalleBtn en el DOM.');
    }
  } catch (err) {
    console.error('❌ Error en fetch:', err);
    msg.innerHTML = `<div class="alert alert-danger">Error consultando: ${err.message}</div>`;
  }
});
