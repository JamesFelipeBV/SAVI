// register_sale.js
const API = 'http://localhost:3000/api';
const productoSel = document.getElementById('producto');
const cantidadInput = document.getElementById('cantidad');
const addItemBtn = document.getElementById('addItem');
const cartBody = document.querySelector('#cartTable tbody');
const totalEl = document.getElementById('total');
const msgEl = document.getElementById('msg');
let products = [];
let cart = [];

async function loadProducts() {
  const res = await fetch(`${API}/products`);
  products = await res.json();
  productoSel.innerHTML = products.map(p => `<option value="${p.id}" data-precio="${p.precio}" data-stock="${p.cantidad}">${p.nombre} (Stock: ${p.cantidad})</option>`).join('');
}
loadProducts();

function renderCart() {
  cartBody.innerHTML = '';
  let total = 0;
  cart.forEach((item, idx) => {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.nombre}</td>
      <td>${item.cantidad}</td>
      <td>$${item.precio}</td>
      <td>$${subtotal.toFixed(2)}</td>
      <td><button data-idx="${idx}">Quitar</button></td>
    `;
    cartBody.appendChild(tr);
  });
  totalEl.textContent = total.toFixed(2);
}

addItemBtn.addEventListener('click', () => {
  const id = Number(productoSel.value);
  const opt = productoSel.selectedOptions[0];
  const precio = Number(opt.getAttribute('data-precio'));
  const stock = Number(opt.getAttribute('data-stock'));
  const cantidad = Number(cantidadInput.value);

  if (cantidad < 1) return (msgEl.textContent = 'Cantidad mínima es 1');
  if (cantidad > stock) return (msgEl.textContent = 'Cantidad supera stock disponible');

  const prod = products.find(p => p.id === id);
  cart.push({ producto_id: id, nombre: prod.nombre, precio, cantidad });
  renderCart();
  msgEl.textContent = '';
});

cartBody.addEventListener('click', (e) => {
  if (e.target.tagName === 'BUTTON') {
    const idx = Number(e.target.getAttribute('data-idx'));
    cart.splice(idx, 1);
    renderCart();
  }
});

document.getElementById('saleForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (cart.length === 0) return (msgEl.textContent = 'Agrega al menos un producto');

  const payload = {
    fecha: new Date().toISOString().slice(0, 19).replace('T', ' '),
    items: cart.map(c => ({ producto_id: c.producto_id, cantidad: c.cantidad }))
  };

  const res = await fetch(`${API}/sales`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (res.ok) {
    const j = await res.json();
    msgEl.textContent = `Venta registrada. Total: $${j.total}`;
    cart = [];
    renderCart();
    await loadProducts(); // refrescar stock visible
  } else {
    const err = await res.json();
    msgEl.textContent = `Error: ${err.error}`;
  }
});
