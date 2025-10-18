// coordinator_login.js

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const msg = document.getElementById('loginMessage');
  msg.textContent = 'Verificando...';

  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    console.log('Respuesta del servidor:', data);

    if (res.ok && data.ok) {
      msg.textContent = '✅ Acceso permitido. Redirigiendo...';
      setTimeout(() => {
        window.location.href = '/coordinator.html';
      }, 1000);
    } else {
      msg.textContent = '❌ Credenciales inválidas.';
    }
  } catch (err) {
    console.error('Error en login:', err);
    msg.textContent = '⚠️ Error de conexión con el servidor.';
  }
});
