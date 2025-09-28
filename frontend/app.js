// API fija a localhost:3000
const API_BASE = 'http://localhost:3000';

const $form = document.getElementById('formProducto');
const $nombre = document.getElementById('nombre');
const $precio = document.getElementById('precio');
const $tbody = document.getElementById('tbody');
const $btnRefrescar = document.getElementById('btnRefrescar');

async function cargarProductos() {
  try {
    const res = await fetch(`${API_BASE}/productos?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      return alert(`Error al cargar productos (${res.status}): ${txt}`);
    }
    const data = await res.json();
    renderTabla(data);
  } catch (err) {
    alert(`No se pudo conectar con la API ${API_BASE}\n${err}`);
  }
}

function renderTabla(productos) {
  $tbody.innerHTML = '';
  if (!Array.isArray(productos)) return;
  productos.forEach(p => {
    const tr = document.createElement('tr');
    const precio = typeof p.precio === 'number' ? p.precio : Number(p.precio);
    const creado = p.creado_en ? new Date(p.creado_en).toLocaleString() : '';
    tr.innerHTML = `
      <td>${p.id}</td>
      <td>${p.nombre}</td>
      <td>${isFinite(precio) ? precio.toFixed(2) : ''}</td>
      <td>${creado}</td>
      <td><button data-id="${p.id}" class="btn-del">Eliminar</button></td>
    `;
    $tbody.appendChild(tr);
  });
}

$form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const nombre = $nombre.value.trim();
  const precio = parseFloat($precio.value);
  if (!nombre || isNaN(precio)) return alert('Completa los campos.');

  const res = await fetch(`${API_BASE}/productos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, precio }),
    cache: 'no-store'
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    return alert(`Error al crear producto (${res.status}): ${errText}`);
  }

  $nombre.value = '';
  $precio.value = '';
  await cargarProductos();
});

$tbody.addEventListener('click', async (e) => {
  const btn = e.target.closest('.btn-del');
  if (!btn) return;
  const id = btn.getAttribute('data-id');
  if (!confirm(`¿Eliminar producto #${id}?`)) return;

  const res = await fetch(`${API_BASE}/productos/${id}`, {
    method: 'DELETE',
    cache: 'no-store'
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    return alert(`Error al eliminar (${res.status}): ${errText}`);
  }
  await cargarProductos();
});

$btnRefrescar.addEventListener('click', cargarProductos);

// Carga inicial
cargarProductos();
