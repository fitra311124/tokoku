document.addEventListener('DOMContentLoaded', () => {
  const productGrid = document.getElementById('product-grid');
  const loader = document.getElementById('loader');
  const errorMessage = document.getElementById('error-message');
  const cartCount = document.getElementById('cart-count');
  const modal = document.getElementById('productModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalImage = document.getElementById('modal-image');
  const modalCategory = document.getElementById('modal-category');
  const modalProductName = document.getElementById('modal-product-name');
  const modalPrice = document.getElementById('modal-price');
  const modalDescription = document.getElementById('modal-description');
  const modalAddToCartBtn = document.getElementById('modal-add-to-cart');
  const toastContainer = document.getElementById('toast-container');

  // Elemen keranjang
  const cartBtn = document.getElementById('cartBtn');
  const cartModal = document.getElementById('cartModal');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartItemsContainer = document.getElementById('cart-items');
  const cartTotalText = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('checkoutBtn');

  let products = [];
  let cart = [];
  const API_URL = 'https://fakestoreapi.com/products';

  async function fetchProducts() {
    loader.style.display = 'block';
    productGrid.innerHTML = '';
    errorMessage.classList.add('hidden');
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
      products = await response.json();
      displayProducts(products);
    } catch (error) {
      console.error("Gagal mengambil produk:", error);
      errorMessage.classList.remove('hidden');
    } finally {
      loader.style.display = 'none';
    }
  }

  function displayProducts(productsToDisplay) {
    productGrid.innerHTML = '';
    productsToDisplay.forEach(product => {
      const productCard = document.createElement('div');
      productCard.className = 'product-card bg-white rounded-lg shadow-sm overflow-hidden flex flex-col cursor-pointer';
      productCard.dataset.productId = product.id;

      productCard.innerHTML = `
        <div class="p-4 bg-white h-48 flex items-center justify-center">
          <img src="${product.image}" alt="${product.title}" class="max-h-full max-w-full object-contain">
        </div>
        <div class="p-4 border-t border-gray-200 flex flex-col flex-grow">
          <span class="text-xs text-gray-500 capitalize">${product.category}</span>
          <h3 class="text-md font-semibold text-gray-800 mt-1 flex-grow">${product.title.substring(0, 40)}...</h3>
          <div class="mt-4 flex justify-between items-center">
            <p class="text-lg font-bold text-blue-600">Rp ${(product.price * 15000).toLocaleString('id-ID')}</p>
            <button class="add-to-cart-btn bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-full w-9 h-9 flex items-center justify-center transition-colors" data-product-id="${product.id}">
              <i class="fas fa-cart-plus"></i>
            </button>
          </div>
        </div>
      `;
      productGrid.appendChild(productCard);
    });
  }

  function showProductDetail(productId) {
    const product = products.find(p => p.id == productId);
    if (!product) return;
    modalImage.src = product.image;
    modalCategory.textContent = product.category;
    modalProductName.textContent = product.title;
    modalPrice.textContent = `Rp ${(product.price * 15000).toLocaleString('id-ID')}`;
    modalDescription.textContent = product.description;
    modalAddToCartBtn.dataset.productId = product.id;
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function hideModal() {
    modal.classList.add('hidden');
    document.body.style.overflow = 'auto';
  }

  function addToCart(productId) {
    const product = products.find(p => p.id == productId);
    if (product) {
      cart.push(product);
      updateCartCounter();
      showToast(`${product.title.substring(0, 25)}... ditambahkan ke keranjang!`);
    }
  }

  function updateCartCounter() {
    cartCount.textContent = cart.length;
  }

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast-notification bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg mt-2';
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  // === Modal Keranjang ===
  function showCartModal() {
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p class="text-gray-600 text-center">Keranjang masih kosong.</p>';
      cartTotalText.textContent = 'Total: Rp 0';
    } else {
      let total = 0;
      cartItemsContainer.innerHTML = '';
      cart.forEach((item, index) => {
        const itemEl = document.createElement('div');
        itemEl.className = 'flex justify-between items-center bg-gray-100 p-2 rounded-lg';
        itemEl.innerHTML = `
          <span class="text-sm font-medium">${item.title.substring(0, 25)}...</span>
          <div class="flex items-center space-x-3">
            <span class="font-semibold text-blue-600">Rp ${(item.price * 15000).toLocaleString('id-ID')}</span>
            <button class="text-red-500 hover:text-red-700 remove-item-btn" data-index="${index}">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        `;
        cartItemsContainer.appendChild(itemEl);
        total += item.price * 15000;
      });
      cartTotalText.textContent = `Total: Rp ${total.toLocaleString('id-ID')}`;
    }
    cartModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function hideCartModal() {
    cartModal.classList.add('hidden');
    document.body.style.overflow = 'auto';
  }

  cartItemsContainer.addEventListener('click', (e) => {
    if (e.target.closest('.remove-item-btn')) {
      const index = e.target.closest('.remove-item-btn').dataset.index;
      cart.splice(index, 1);
      updateCartCounter();
      showCartModal();
      showToast('Item dihapus dari keranjang');
    }
  });

  cartBtn.addEventListener('click', showCartModal);
  closeCartBtn.addEventListener('click', hideCartModal);
  cartModal.addEventListener('click', (e) => {
    if (e.target === cartModal) hideCartModal();
  });

  // === Checkout ke WhatsApp ===
  checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
      showToast('Keranjang masih kosong!');
      return;
    }
    const pesan = cart.map((item, i) =>
      `${i + 1}. ${item.title.substring(0, 30)} - Rp ${(item.price * 15000).toLocaleString('id-ID')}`
    ).join('%0A');
    const total = cart.reduce((sum, i) => sum + i.price * 15000, 0);
    const teks = `Halo, saya ingin memesan:%0A${pesan}%0A%0ATotal: Rp ${total.toLocaleString('id-ID')}`;
    const nomor = '6281234567890'; // Ganti dengan nomor WhatsApp kamu
    window.open(`https://wa.me/${nomor}?text=${teks}`, '_blank');
  });

  // === Event Produk ===
  productGrid.addEventListener('click', (e) => {
    const addBtn = e.target.closest('.add-to-cart-btn');
    if (addBtn) {
      addToCart(addBtn.dataset.productId);
      return;
    }
    const card = e.target.closest('.product-card');
    if (card) showProductDetail(card.dataset.productId);
  });

  modalAddToCartBtn.addEventListener('click', () => {
    addToCart(modalAddToCartBtn.dataset.productId);
    hideModal();
  });

  closeModalBtn.addEventListener('click', hideModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) hideModal();
  });

  fetchProducts();
});
