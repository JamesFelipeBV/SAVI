// add_product.js
const API = 'http://localhost:3000/api';

document.getElementById('productForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const data = Object.fromEntries(fd.entries());
  data.precio = Number(data.precio);
  data.cantidad = Number(data.cantidad);

  const res = await fetch(`${API}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  const msgEl = document.getElementById('msg');
  if (res.ok) {
    const j = await res.json();
    msgEl.textContent = `Producto creado (id ${j.id}).`;
    e.target.reset();
  } else {
    const err = await res.json();
    msgEl.textContent = `Error: ${err.error}`;
  }
});
