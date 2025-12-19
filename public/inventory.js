// inventory.js
const API = 'http://localhost:3000/api';

async function loadInventory() {
  const res = await fetch(`${API}/products`);
  const products = await res.json();
  const tbody = document.querySelector('#invTable tbody');
  tbody.innerHTML = '';
  products.forEach(p => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${p.id}</td>
      <td>${p.nombre}</td>
      <td>${p.descripcion || ''}</td>
      <td>$${p.precio}</td>
      <td>${p.cantidad}</td>
    `;
    tbody.appendChild(tr);
  });
}

loadInventory();
