// Datos de los productos de la Colección DROP 01
const products = [
  {
    id: 1,
    name: "Ratón Essential",
    price: 39.99,
    tag: "Edición limitada",
    badgeColor: "bg-neutral-100 text-neutral-800",
    description: "El equilibrio perfecto entre rendimiento y simplicidad. Diseñado para desvanecerse en tu espacio de trabajo y permitir que tu creatividad e ideas tomen el control sin ruidos ni interrupciones.",
    specs: [
      "Conexión inalámbrica dual (Bluetooth y 2.4 GHz + Receptor USB)",
      "Batería recargable USB-C de 500 mAh (hasta 2 meses de autonomía)",
      "Sensor óptico silencioso con 3 niveles de DPI ajustables",
      "Estructura ligera de 70 gramos para movimientos fluidos",
      "Diseño compacto y ergonómico ideal para viajar o espacios reducidos"
    ],
    images: [
      "producto 1/essential-1.png",
      "producto 1/essential-2.png",
      "producto 1/essential-3.png",
      "producto 1/essential-4.png",
      "producto 1/essential-5.png",
      "producto 1/essential-6.png",
      "producto 1/essential-7.png"
    ],
    stock: 14
  },
  {
    id: 2,
    name: "Ratón Premium",
    price: 49.99,
    tag: "Edición limitada",
    badgeColor: "bg-neutral-900 text-white",
    description: "Nuestra herramienta insignia. Con ergonomía esculpida para el soporte de la mano y una conectividad inalámbrica de grado profesional. Creado específicamente para largas jornadas de máxima concentración.",
    specs: [
      "Conexión Bluetooth 5.2 de baja latencia + Receptor USB 2.4 GHz",
      "Batería recargable USB-C de 300 mAh (optimización de carga rápida)",
      "Sensor de ultra precisión con botón DPI físico superior de fácil acceso",
      "Estructura premium ergonómica de 90 gramos con 6 botones de acceso rápido",
      "Clics 100% silenciosos de alta durabilidad (probados para más de 10M de pulsaciones)"
    ],
    images: [
      "producto 2/premium-1.png",
      "producto 2/premium-2.png",
      "producto 2/premium-3.png",
      "producto 2/premium-4.png",
      "producto 2/premium-5.png",
      "producto 2/premium-6.png",
      "producto 2/premium-7.png",
      "producto 2/premium-8.png",
      "producto 2/premium-9.png",
      "producto 2/premium-10.png",
      "producto 2/premium-11.png"
    ],
    stock: 8
  }
];

// Estado global de la aplicación
let cart = [];
let activeProductId = null;
let currentImageIndex = 0;

// Cargar el carrito desde localStorage al iniciar
function initCart() {
  const savedCart = localStorage.getItem('kyro_cart');
  if (savedCart) {
    try {
      cart = JSON.parse(savedCart);
      updateCartBadge();
    } catch (e) {
      cart = [];
    }
  }
}

// Guardar carrito en localStorage
function saveCart() {
  localStorage.setItem('kyro_cart', JSON.stringify(cart));
  updateCartBadge();
  renderCart();
}

// Actualizar indicador visual del carrito
function updateCartBadge() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const badge = document.getElementById('cart-badge');
  const badgeMobile = document.getElementById('cart-badge-mobile');
  
  if (totalItems > 0) {
    if (badge) {
      badge.textContent = totalItems;
      badge.classList.remove('hidden');
    }
    if (badgeMobile) {
      badgeMobile.textContent = totalItems;
      badgeMobile.classList.remove('hidden');
    }
  } else {
    if (badge) badge.classList.add('hidden');
    if (badgeMobile) badgeMobile.classList.add('hidden');
  }
}

// Abrir/Cerrar el Drawer del carrito
function toggleCart() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  
  if (drawer.classList.contains('translate-x-full')) {
    drawer.classList.remove('translate-x-full');
    overlay.classList.remove('opacity-0', 'pointer-events-none');
    renderCart();
  } else {
    drawer.classList.add('translate-x-full');
    overlay.classList.add('opacity-0', 'pointer-events-none');
    
    // Si se cierra, resetear vista de checkout si estuviera activa
    resetCheckoutView();
  }
}

// Resetear la vista del checkout a la vista del carrito
function resetCheckoutView() {
  const cartItemsContainer = document.getElementById('cart-items-view');
  const checkoutFormContainer = document.getElementById('checkout-form-view');
  const successContainer = document.getElementById('checkout-success-view');
  
  cartItemsContainer.classList.remove('hidden');
  checkoutFormContainer.classList.add('hidden');
  successContainer.classList.add('hidden');
}

// Renderizar el carrito en el drawer
function renderCart() {
  const itemsContainer = document.getElementById('cart-items-list');
  const cartSubtotal = document.getElementById('cart-subtotal');
  const cartCheckoutBtn = document.getElementById('cart-checkout-btn');
  const emptyCartState = document.getElementById('cart-empty-state');
  const activeCartState = document.getElementById('cart-active-state');
  
  if (cart.length === 0) {
    emptyCartState.classList.remove('hidden');
    activeCartState.classList.add('hidden');
    return;
  }
  
  emptyCartState.classList.add('hidden');
  activeCartState.classList.remove('hidden');
  
  itemsContainer.innerHTML = '';
  let subtotal = 0;
  
  cart.forEach(item => {
    const itemTotal = item.product.price * item.quantity;
    subtotal += itemTotal;
    
    itemsContainer.innerHTML += `
      <div class="flex items-center gap-4 py-4 border-b border-neutral-100">
        <div class="w-16 h-16 bg-neutral-50 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center p-1">
          <img src="${item.product.images[0]}" alt="${item.product.name}" class="object-contain max-h-full max-w-full">
        </div>
        <div class="flex-grow">
          <h4 class="font-medium text-neutral-900 text-sm">${item.product.name}</h4>
          <p class="text-neutral-500 text-xs mt-0.5">${item.product.price.toFixed(2)} € / ud</p>
          <div class="flex items-center justify-between mt-2">
            <!-- Selector de Cantidad -->
            <div class="flex items-center border border-neutral-200 rounded">
              <button onclick="decrementCartItem(${item.product.id})" class="px-2 py-0.5 text-neutral-500 hover:text-neutral-900 text-sm">-</button>
              <span class="px-2 text-xs font-medium">${item.quantity}</span>
              <button onclick="incrementCartItem(${item.product.id})" class="px-2 py-0.5 text-neutral-500 hover:text-neutral-900 text-sm">+</button>
            </div>
            <!-- Botón Eliminar -->
            <button onclick="removeCartItem(${item.product.id})" class="text-neutral-400 hover:text-red-500 text-xs flex items-center gap-1 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Eliminar
            </button>
          </div>
        </div>
      </div>
    `;
  });
  
  cartSubtotal.textContent = `${subtotal.toFixed(2)} €`;
}

// Añadir al carrito
function addToCart(productId, quantity = 1) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  const existingItemIndex = cart.findIndex(item => item.product.id === productId);
  
  if (existingItemIndex > -1) {
    cart[existingItemIndex].quantity += quantity;
  } else {
    cart.push({ product, quantity });
  }
  
  saveCart();
  
  // Feedback visual de añadir al carrito
  showToast(`¡Añadido al carrito! ${product.name}`);
  
  // Abrir carrito automáticamente para forzar la conversión
  setTimeout(() => {
    toggleCart();
  }, 300);
}

// Incrementar/Decrementar/Eliminar en el Carrito
function incrementCartItem(productId) {
  const itemIndex = cart.findIndex(item => item.product.id === productId);
  if (itemIndex > -1) {
    cart[itemIndex].quantity += 1;
    saveCart();
  }
}

function decrementCartItem(productId) {
  const itemIndex = cart.findIndex(item => item.product.id === productId);
  if (itemIndex > -1) {
    if (cart[itemIndex].quantity > 1) {
      cart[itemIndex].quantity -= 1;
    } else {
      cart.splice(itemIndex, 1);
    }
    saveCart();
  }
}

function removeCartItem(productId) {
  const itemIndex = cart.findIndex(item => item.product.id === productId);
  if (itemIndex > -1) {
    cart.splice(itemIndex, 1);
    saveCart();
  }
}

// Mostrar notificaciones Toast personalizadas
function showToast(message) {
  const toastContainer = document.getElementById('toast-notification');
  const toastText = document.getElementById('toast-text');
  
  toastText.textContent = message;
  toastContainer.classList.remove('translate-y-24', 'opacity-0');
  toastContainer.classList.add('translate-y-0', 'opacity-100');
  
  setTimeout(() => {
    toastContainer.classList.add('translate-y-24', 'opacity-0');
    toastContainer.classList.remove('translate-y-0', 'opacity-100');
  }, 4000);
}

// Lógica de Modales de Producto (Ver Detalles)
function openProductModal(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  activeProductId = productId;
  currentImageIndex = 0;
  
  // Inyectar datos en el modal
  document.getElementById('modal-title').textContent = product.name;
  document.getElementById('modal-tag').textContent = product.tag;
  document.getElementById('modal-tag').className = `px-2.5 py-1 text-xs font-semibold rounded ${product.badgeColor}`;
  document.getElementById('modal-price').textContent = `${product.price.toFixed(2)} €`;
  document.getElementById('modal-description').textContent = product.description;
  
  // Cargar inventario restante para gatillo de escasez (CRO)
  const stockCount = document.getElementById('modal-stock-count');
  stockCount.textContent = product.stock;
  if (product.stock <= 8) {
    stockCount.parentElement.classList.remove('text-neutral-500');
    stockCount.parentElement.classList.add('text-red-600', 'font-medium');
  } else {
    stockCount.parentElement.classList.add('text-neutral-500');
    stockCount.parentElement.classList.remove('text-red-600', 'font-medium');
  }
  
  // Cargar ficha técnica
  const specsContainer = document.getElementById('modal-specs');
  specsContainer.innerHTML = '';
  product.specs.forEach(spec => {
    specsContainer.innerHTML += `
      <li class="flex items-start gap-2.5 text-sm text-neutral-600">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-neutral-900 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>${spec}</span>
      </li>
    `;
  });
  
  // Configurar carrusel de imágenes
  setupSlider(product.images);
  
  // Mostrar modal con transiciones
  const modal = document.getElementById('product-modal');
  modal.classList.remove('opacity-0', 'pointer-events-none');
  document.body.style.overflow = 'hidden'; // Evitar scroll de fondo
}

function closeProductModal() {
  const modal = document.getElementById('product-modal');
  modal.classList.add('opacity-0', 'pointer-events-none');
  document.body.style.overflow = '';
  activeProductId = null;
}

// Configurar carrusel del modal
function setupSlider(images) {
  const mainImageContainer = document.getElementById('modal-main-image-container');
  const thumbsContainer = document.getElementById('modal-thumbs-container');
  
  // Renderizar miniatura / barra inferior del carrusel
  thumbsContainer.innerHTML = '';
  images.forEach((img, idx) => {
    thumbsContainer.innerHTML += `
      <button onclick="setSliderImage(${idx})" class="w-12 h-12 bg-neutral-50 rounded border ${idx === 0 ? 'border-neutral-900 bg-neutral-100' : 'border-neutral-200'} p-0.5 overflow-hidden flex-shrink-0 flex items-center justify-center transition-all duration-200" id="thumb-${idx}">
        <img src="${img}" alt="Miniatura ${idx + 1}" class="object-contain max-h-full max-w-full">
      </button>
    `;
  });
  
  updateSliderDisplay(images);
}

function updateSliderDisplay(images) {
  const mainImg = document.getElementById('modal-main-image');
  const imgList = images || products.find(p => p.id === activeProductId).images;
  
  // Efecto de desvanecimiento suave al cambiar la imagen
  mainImg.style.opacity = 0;
  
  setTimeout(() => {
    mainImg.src = imgList[currentImageIndex];
    mainImg.style.opacity = 1;
  }, 150);
  
  // Actualizar bordes de miniaturas
  for (let i = 0; i < imgList.length; i++) {
    const thumb = document.getElementById(`thumb-${i}`);
    if (thumb) {
      if (i === currentImageIndex) {
        thumb.classList.add('border-neutral-900', 'bg-neutral-100');
        thumb.classList.remove('border-neutral-200');
      } else {
        thumb.classList.remove('border-neutral-900', 'bg-neutral-100');
        thumb.classList.add('border-neutral-200');
      }
    }
  }
}

function setSliderImage(index) {
  currentImageIndex = index;
  updateSliderDisplay();
}

function nextSliderImage() {
  const imgList = products.find(p => p.id === activeProductId).images;
  currentImageIndex = (currentImageIndex + 1) % imgList.length;
  updateSliderDisplay();
}

function prevSliderImage() {
  const imgList = products.find(p => p.id === activeProductId).images;
  currentImageIndex = (currentImageIndex - 1 + imgList.length) % imgList.length;
  updateSliderDisplay();
}

// Cargar Producto al Carrito desde el modal con la cantidad elegida
function addActiveProductToCart() {
  const qtyInput = document.getElementById('modal-quantity');
  const quantity = parseInt(qtyInput.value) || 1;
  
  if (activeProductId) {
    addToCart(activeProductId, quantity);
    closeProductModal();
  }
}

// Ajustes del selector de cantidad en el modal
function changeModalQty(change) {
  const input = document.getElementById('modal-quantity');
  let val = parseInt(input.value) || 1;
  val = Math.max(1, val + change);
  input.value = val;
}

// Proceso de Checkout (Pasarelas de Compra Simuladas)
function goToCheckout() {
  const cartItemsView = document.getElementById('cart-items-view');
  const checkoutFormView = document.getElementById('checkout-form-view');
  
  cartItemsView.classList.add('hidden');
  checkoutFormView.classList.remove('hidden');
  
  // Rellenar subtotal en el resumen del checkout
  const total = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  document.getElementById('checkout-total-price').textContent = `${total.toFixed(2)} €`;
}

function handleCheckoutSubmit(event) {
  event.preventDefault();
  
  // Recoger valores del formulario
  const email = document.getElementById('checkout-email').value;
  const name = document.getElementById('checkout-name').value;
  
  // Cambiar a vista de éxito de pago
  const checkoutFormView = document.getElementById('checkout-form-view');
  const successView = document.getElementById('checkout-success-view');
  
  checkoutFormView.classList.add('hidden');
  successView.classList.remove('hidden');
  
  // Generar datos aleatorios del pedido
  const orderNum = 'KYRO-' + Math.floor(100000 + Math.random() * 900000);
  document.getElementById('success-order-number').textContent = orderNum;
  document.getElementById('success-client-name').textContent = name;
  document.getElementById('success-client-email').textContent = email;
  
  // Limpiar el carrito y actualizar
  cart = [];
  saveCart();
  
  // Activar animación de confeti básica (simulada)
  triggerConfetti();
}

// Simulación de Confeti en la pantalla de éxito
function triggerConfetti() {
  const container = document.getElementById('confetti-container');
  container.innerHTML = '';
  const colors = ['#111111', '#888888', '#d4d4d4', '#aaaaaa'];
  
  for (let i = 0; i < 40; i++) {
    const el = document.createElement('div');
    el.style.position = 'absolute';
    el.style.width = Math.random() * 8 + 4 + 'px';
    el.style.height = Math.random() * 8 + 4 + 'px';
    el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    el.style.top = '-10px';
    el.style.left = Math.random() * 100 + '%';
    el.style.borderRadius = '50%';
    el.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
    el.style.opacity = Math.random();
    
    container.appendChild(el);
    
    // Animación física simple
    let yPos = -10;
    let xOffset = (Math.random() - 0.5) * 2;
    let speed = Math.random() * 3 + 2;
    
    function step() {
      yPos += speed;
      el.style.top = yPos + 'px';
      el.style.left = (parseFloat(el.style.left) + xOffset) + '%';
      
      if (yPos < 350) {
        requestAnimationFrame(step);
      } else {
        el.remove();
      }
    }
    
    requestAnimationFrame(step);
  }
}

// CRO: Notificaciones de Ventas en Vivo
const buyerNames = ["Carlos", "Lucía", "Mateo", "Sofía", "Alejandro", "Elena", "Adrián", "Valentina", "David", "Martina"];
const buyerCities = ["Madrid", "Barcelona", "Valencia", "Sevilla", "Zaragoza", "Málaga", "Bilbao", "Alicante", "Vigo", "Gijón"];

function startLiveNotifications() {
  const liveNotification = document.getElementById('live-notification');
  const notificationText = document.getElementById('live-notification-text');
  
  function triggerNotification() {
    const name = buyerNames[Math.floor(Math.random() * buyerNames.length)];
    const city = buyerCities[Math.floor(Math.random() * buyerCities.length)];
    const product = products[Math.floor(Math.random() * products.length)];
    const time = Math.floor(Math.random() * 10) + 1;
    
    notificationText.innerHTML = `<strong>${name}</strong> de ${city} acaba de comprar un <strong>${product.name}</strong> hace ${time} min.`;
    
    liveNotification.classList.remove('translate-y-24', 'opacity-0');
    liveNotification.classList.add('translate-y-0', 'opacity-100');
    
    setTimeout(() => {
      liveNotification.classList.add('translate-y-24', 'opacity-0');
      liveNotification.classList.remove('translate-y-0', 'opacity-100');
    }, 5000);
  }
  
  // Activar primera notificación tras 8 segundos, y repetir cada 25 segundos
  setTimeout(() => {
    triggerNotification();
    setInterval(triggerNotification, 25000);
  }, 8000);
}

// CRO: Registro a newsletter con feedback visual
function handleNewsletterSubmit(event) {
  event.preventDefault();
  const input = event.target.querySelector('input[type="email"]');
  const button = event.target.querySelector('button');
  
  if (!input.value) return;
  
  const email = input.value;
  input.disabled = true;
  button.disabled = true;
  button.innerHTML = `
    <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  `;
  
  setTimeout(() => {
    input.value = '';
    input.disabled = false;
    button.disabled = false;
    button.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-neutral-900 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
      </svg>
    `;
    showToast("¡Te has registrado con éxito a los Drops!");
  }, 1000);
}

// Inicialización de la aplicación al cargar el DOM
document.addEventListener('DOMContentLoaded', () => {
  initCart();
  startLiveNotifications();
  
  // Capturar cierre de modales haciendo clic fuera del contenido
  document.getElementById('product-modal').addEventListener('click', (e) => {
    if (e.target.id === 'product-modal') {
      closeProductModal();
    }
  });
  
  // Agregar eventos de teclado para cerrar modales (Escape)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProductModal();
      const cartDrawer = document.getElementById('cart-drawer');
      if (!cartDrawer.classList.contains('translate-x-full')) {
        toggleCart();
      }
    }
  });
});
