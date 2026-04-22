// ===== FitStore Frontend (API + localStorage) =====

const API = {
  async get(action) {
    // Cambio: añadimos 'backend/' al inicio de la ruta
    const res = await fetch(`backend/api.php?action=${action}`);
    return await res.json();
  },
  
  async post(action, data) {
    // Cambio: añadimos 'backend/' al inicio de la ruta
    const res = await fetch(`backend/api.php?action=${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await res.json();
  }
};

// ========== AUTH ==========
const Auth = {
  async register(name, email, password) {
    const res = await API.post('register', { name, email, password });
    if (res.ok) sessionStorage.setItem('user', JSON.stringify(res.user));
    return res;
  },

  async login(email, password) {
    const res = await API.post('login', { email, password });
    if (res.ok) sessionStorage.setItem('user', JSON.stringify(res.user));
    return res;
  },

  async logout() {
    await API.get('logout');
    sessionStorage.removeItem('user');
    Cart.clear();
    location.reload();
  },

  current() {
    return JSON.parse(sessionStorage.getItem('user') || 'null');
  },

  isAdmin() {
    const u = Auth.current();
    return u && u.role === 'admin';
  }
};

// ========== PRODUCTS ==========
const Products = {
  async getAll() {
    return await API.get('listar');
  },

  async add(product) {
    return await API.post('crear', product);
  },

  async delete(id) {
    return await API.post('eliminar', { id });
  }
};

// ========== CART (Local) ==========
// Mantenemos el carrito en localStorage para velocidad de usuario
const Cart = {
  get: () => JSON.parse(localStorage.getItem('fitstore_cart') || '[]'),
  save: (items) => { localStorage.setItem('fitstore_cart', JSON.stringify(items)); updateCartBadge(); },
  clear: () => { localStorage.setItem('fitstore_cart', '[]'); updateCartBadge(); },

  add(productId) {
    const user = Auth.current();
    if (!user) { showModal('auth'); return; }
    
    const cart = this.get();
    const existing = cart.find(i => i.id === productId);
    if (existing) existing.qty++;
    else {
        
        const product = window.appProducts.find(p => p.id === productId); 
        if(product) cart.push({ ...product, qty: 1 });
    }
    this.save(cart);
    toast('🛒 Agregado al carrito', 'success');
  },

  updateQty(id, delta) {
    const cart = this.get();
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) this.remove(id);
    else this.save(cart);
    renderCart();
  },

  remove(id) {
    this.save(this.get().filter(i => i.id !== id));
    renderCart();
  },

  total: () => Cart.get().reduce((sum, i) => sum + (i.price * i.qty), 0).toFixed(2),
  count: () => Cart.get().reduce((sum, i) => sum + i.qty, 0)
};

// ========== ORDERS ==========
const Orders = {
  async place() {
    const cart = Cart.get();
    if (!cart.length) { toast('El carrito está vacío', 'error'); return; }
    
    const res = await API.post('guardarPedido', { items: cart, total: Cart.total() });
    if (res.ok) {
        Cart.clear();
        toast('✅ Pedido realizado!', 'success');
        renderCart();
    } else {
        toast('Error al procesar pedido', 'error');
    }
  }
};

// ========== UI HELPERS (No cambian) ==========
function toast(msg, type = 'info') {
  const container = document.getElementById('toastContainer') || (() => {
    const el = document.createElement('div');
    el.id = 'toastContainer';
    el.className = 'toast-container';
    document.body.appendChild(el);
    return el;
  })();
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.innerHTML = msg;
  container.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (!badge) return;
  const count = Cart.count();
  badge.style.display = count > 0 ? 'flex' : 'none';
  badge.textContent = count;
}

// ... (Mantén showModal, closeModal, switchTab, updateNavAuth aquí igual que antes) ...
// ========== UI HELPERS ==========

// Manejo de Modales
function showModal(modalId) {
    const modal = document.getElementById(modalId + 'Modal');
    if (modal) modal.classList.add('open');
}

function closeModal() {
    const modals = document.querySelectorAll('.modal-overlay');
    modals.forEach(m => m.classList.remove('open'));
}

// Intercambio de pestañas (Login <-> Registro)
function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));

    document.getElementById('tab-' + tabName).classList.add('active');
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
}

// Actualizar barra de navegación según el usuario logueado
function updateNavAuth() {
    const navAuth = document.getElementById('navAuth');
    if (!navAuth) return;

    const user = Auth.current();
    if (user) {
        navAuth.innerHTML = `
            <span style="color:white; margin-right:10px; font-weight:600;">👋 Hola, ${user.name}</span>
            <button onclick="Auth.logout()" style="background:transparent; border:1px solid white; color:white; padding:5px 12px; border-radius:8px; cursor:pointer; font-weight:600;">Salir</button>
        `;
    } else {
        navAuth.innerHTML = `
            <button onclick="showModal('auth')" style="background:var(--primary); color:white; border:none; padding:7px 16px; border-radius:8px; cursor:pointer; font-weight:600;">Entrar</button>
        `;
    }
}
// ========== INIT ==========
window.appProducts = []; // Variable global para usar en el carrito

document.addEventListener('DOMContentLoaded', async () => {
  updateNavAuth();
  updateCartBadge();
  
  // Cargar productos desde BD
  window.appProducts = await Products.getAll();
  // renderProductos(window.appProducts); // Llama a tu función de renderizado aquí

  // Formulario Login
  document.getElementById('loginForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    const result = await Auth.login(document.getElementById('loginEmail').value, document.getElementById('loginPass').value);
    const msg = document.getElementById('loginMsg');
    if (result.ok) {
        msg.textContent = 'Bienvenido!';
        setTimeout(() => location.reload(), 1000);
    } else {
        msg.textContent = result.msg;
    }
  });



  // ... (Repite lógica similar para Registro)
});