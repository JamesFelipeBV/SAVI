// delete_product.js
const API = 'http://localhost:3000/api';
const listEl = document.getElementById('productList');
const msgEl = document.getElementById('msg');

async function loadProducts() {
  const res = await fetch(`${API}/products`);
  const products = await res.json();
  listEl.innerHTML = '';
  products.forEach(p => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span>${p.nombre} — $${p.precio} — Stock: ${p.cantidad}</span>
      <button data-id="${p.id}">Eliminar</button>
    `;
    listEl.appendChild(li);
  });
}

listEl.addEventListener('click', async (e) => {
  if (e.target.tagName === 'BUTTON') {
    const id = e.target.getAttribute('data-id');
    const res = await fetch(`${API}/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      msgEl.textContent = 'Producto eliminado.';
      await loadProducts();
    } else {
      const err = await res.json();
      msgEl.textContent = `Error: ${err.error}`;
    }
  }
});

loadProducts();
