// coordinator.js
const subjects = [
  "Comunicación Escrita",
  "Razonamiento Cuantitativo",
  "Lectura Crítica",
  "Competencias Ciudadanas",
  "Inglés",
  "Formulación de proyectos",
  "Pensamiento Científico",
  "Diseño de Software"
];

function makeSubjectsGrid(containerId, prefix='') {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  subjects.forEach(s => {
    const div = document.createElement('div');
    div.className = 'col-md-3 mb-2';
    div.innerHTML = `<label class="form-label small">${s}</label>
      <input class="form-control ${prefix}sub" data-name="${s}" type="number" placeholder="Puntaje" required>`;
    container.appendChild(div);
  });
}

makeSubjectsGrid('subjectsGrid');

document.getElementById('addForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const firstName = document.getElementById('firstName').value.trim();
  const lastName = document.getElementById('lastName').value.trim();
  const documentNum = document.getElementById('document').value.trim();
  const regNumber = document.getElementById('regNumber').value.trim();
  const totalScore = Number(document.getElementById('totalScore').value);
  const breakdown = Array.from(document.querySelectorAll('#subjectsGrid input')).map(inp => ({ name: inp.dataset.name, score: Number(inp.value || 0) }));
  const payload = { firstName, lastName, document: documentNum, regNumber, totalScore, breakdown };
  const res = await fetch('/api/records', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    alert('Registro guardado');
    loadRecords();
    document.getElementById('addForm').reset();
    makeSubjectsGrid('subjectsGrid');
  } else {
    const j = await res.json().catch(()=>({}));
    alert('Error: ' + (j.message || 'Error'));
  }
});

async function loadRecords() {
  const res = await fetch('/api/records');
  if (!res.ok) {
    if (res.status === 401) {
      alert('No autorizado. Debe iniciar sesión.');
      window.location.href = '/coordinator_login.html';
      return;
    }
    alert('Error cargando registros');
    return;
  }
  const list = await res.json();
  const tbody = document.getElementById('recordsList');
  tbody.innerHTML = '';
  list.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.firstName}</td><td>${r.lastName}</td><td>${r.document}</td><td>${r.regNumber}</td><td>${r.totalScore}</td><td>${r.level}</td><td>${r.status}</td>
      <td>
        <button class="btn btn-sm btn-primary me-1" data-id="${r._id}" onclick="editRecord('${r._id}')">Editar</button>
        <button class="btn btn-sm btn-danger" data-id="${r._id}" onclick="deleteRecord('${r._id}')">Eliminar</button>
      </td>`;
    tbody.appendChild(tr);
  });
}
window.loadRecords = loadRecords;
loadRecords();

window.deleteRecord = async function(id) {
  if (!confirm('¿Eliminar registro?')) return;
  const res = await fetch('/api/records/' + id, { method: 'DELETE' });
  if (res.ok) loadRecords();
  else alert('Error eliminando');
};

window.editRecord = async function(id) {
  // obtener datos
  const res = await fetch('/api/records/' + id);
  if (!res.ok) { alert('No se pudo obtener registro'); return; }
  const r = await res.json();
  document.getElementById('editId').value = r._id;
  document.getElementById('editFirstName').value = r.firstName;
  document.getElementById('editLastName').value = r.lastName;
  document.getElementById('editDocument').value = r.document;
  document.getElementById('editRegNumber').value = r.regNumber;
  document.getElementById('editTotalScore').value = r.totalScore;
  makeEditSubjects(r.breakdown || []);
  // show modal
  document.getElementById('editModal').style.display = 'block';
};

function makeEditSubjects(breakdown) {
  const container = document.getElementById('editSubjectsGrid');
  container.innerHTML = '';
  subjects.forEach(s => {
    const found = (breakdown || []).find(b => b.name === s);
    const val = found ? found.score : '';
    const div = document.createElement('div');
    div.className = 'col-md-3 mb-2';
    div.innerHTML = `<label class="form-label small">${s}</label>
      <input class="form-control editSub" data-name="${s}" type="number" value="${val}" placeholder="Puntaje" required>`;
    container.appendChild(div);
  });
}

document.getElementById('closeEdit').addEventListener('click', () => {
  document.getElementById('editModal').style.display = 'none';
});

document.getElementById('editForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('editId').value;
  const payload = {
    firstName: document.getElementById('editFirstName').value.trim(),
    lastName: document.getElementById('editLastName').value.trim(),
    document: document.getElementById('editDocument').value.trim(),
    regNumber: document.getElementById('editRegNumber').value.trim(),
    totalScore: Number(document.getElementById('editTotalScore').value),
    breakdown: Array.from(document.querySelectorAll('#editSubjectsGrid input')).map(inp => ({ name: inp.dataset.name, score: Number(inp.value || 0) }))
  };
  const res = await fetch('/api/records/' + id, {
    method: 'PUT',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    alert('Actualizado');
    document.getElementById('editModal').style.display = 'none';
    loadRecords();
  } else {
    const j = await res.json().catch(()=>({}));
    alert('Error: ' + (j.message || 'Error'));
  }
});

document.getElementById('btnLogout').addEventListener('click', async () => {
  await fetch('/api/logout', { method: 'POST' });
  window.location.href = '/';
});
