// view_sales.js
const API = 'http://localhost:3000/api';

async function loadSales() {
  const res = await fetch(`${API}/sales`);
  const data = await res.json();
  const tbody = document.querySelector('#salesTable tbody');
  tbody.innerHTML = '';
  data.ventas.forEach(v => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${v.id}</td><td>${new Date(v.fecha).toLocaleString()}</td><td>$${v.total}</td>`;
    tbody.appendChild(tr);
  });

  const dbody = document.querySelector('#detailTable tbody');
  dbody.innerHTML = '';
  data.detalles.forEach(d => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${d.venta_id}</td>
      <td>${d.nombre}</td>
      <td>${d.cantidad}</td>
      <td>$${d.precio_unitario}</td>
      <td>$${d.subtotal}</td>
    `;
    dbody.appendChild(tr);
  });
}

loadSales();
