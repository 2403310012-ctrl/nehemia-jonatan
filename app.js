// Ganti dengan nomor WhatsApp Anda (format 628...)
const NOMOR_WHATSAPP = "6281234567890";

// Database Produk Sepatu
const products = [
    {
        id: 1,
        name: "AeroRun Pro V2",
        category: "running",
        price: 650000,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80"
    },
    {
        id: 2,
        name: "Urban Street Low",
        category: "casual",
        price: 450000,
        image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=500&q=80"
    },
    {
        id: 3,
        name: "SkyDunk High",
        category: "basket",
        price: 890000,
        image: "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?w=500&q=80"
    },
    {
        id: 4,
        name: "Classic White Canvas",
        category: "casual",
        price: 380000,
        image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&q=80"
    }
];

// Mengambil data keranjang dari LocalStorage agar tidak hilang saat refresh
let cart = JSON.parse(localStorage.getItem('kicks_cart')) || [];

// Format angka ke Rupiah
function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(angka);
}

// Render Daftar Produk ke Halaman
function renderProducts(filter = 'all') {
    const productList = document.getElementById('product-list');
    productList.innerHTML = '';

    const filtered = filter === 'all' 
        ? products 
        : products.filter(p => p.category === filter);

    filtered.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-title">${product.name}</h3>
                <p class="product-price">${formatRupiah(product.price)}</p>
                <select id="size-${product.id}" class="size-select">
                    <option value="39">Ukuran: 39</option>
                    <option value="40">Ukuran: 40</option>
                    <option value="41" selected>Ukuran: 41</option>
                    <option value="42">Ukuran: 42</option>
                    <option value="43">Ukuran: 43</option>
                </select>
                <button class="add-btn" onclick="addToCart(${product.id})">+ Tambah ke Keranjang</button>
            </div>
        `;
        productList.appendChild(card);
    });
}

// Filter Kategori
function filterProducts(category) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    renderProducts(category);
}

// Tambah Item ke Keranjang
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const size = document.getElementById(`size-${productId}`).value;
    
    // Cek apakah produk dengan ukuran yang sama sudah ada
    const existingItem = cart.find(item => item.id === productId && item.size === size);

    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            size: size,
            qty: 1
        });
    }

    saveAndUpdateCart();
    alert(`${product.name} (Size ${size}) ditambahkan ke keranjang!`);
}

// Hapus Item dari Keranjang
function removeFromCart(index) {
    cart.splice(index, 1);
    saveAndUpdateCart();
}

// Simpan ke LocalStorage & Update Tampilan
function saveAndUpdateCart() {
    localStorage.setItem('kicks_cart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    const cartCount = document.getElementById('cart-count');
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');

    // Hitung total barang
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    cartCount.innerText = totalQty;

    // Render list di dalam modal
    cartItems.innerHTML = '';
    let totalPrice = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align:center; color:#888;">Keranjang masih kosong.</p>';
    } else {
        cart.forEach((item, index) => {
            totalPrice += item.price * item.qty;
            cartItems.innerHTML += `
                <div class="cart-item">
                    <div>
                        <strong>${item.name}</strong> (Size: ${item.size})<br>
                        <small>${item.qty} x ${formatRupiah(item.price)}</small>
                    </div>
                    <button class="remove-btn" onclick="removeFromCart(${index})">Hapus</button>
                </div>
            `;
        });
    }

    cartTotal.innerText = formatRupiah(totalPrice);
}

// Fungsi Checkout ke WhatsApp
document.getElementById('checkout-btn').addEventListener('click', () => {
    if (cart.length === 0) {
        alert("Keranjang Anda masih kosong!");
        return;
    }

    let message = "Halo KicksStore, saya ingin memesan sepatu berikut:\n\n";
    let total = 0;

    cart.forEach((item, i) => {
        const subtotal = item.price * item.qty;
        total += subtotal;
        message += `${i + 1}. ${item.name} (Size ${item.size}) - ${item.qty}x = ${formatRupiah(subtotal)}\n`;
    });

    message += `\n*Total Pembayaran: ${formatRupiah(total)}*\n`;
    message += "\nMohon info ongkir dan rekening pembayarannya. Terima kasih!";

    const waUrl = `https://wa.me/${NOMOR_WHATSAPP}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
});

// Kontrol Buka/Tutup Modal Keranjang
const modal = document.getElementById('cart-modal');
document.getElementById('cart-btn').onclick = () => modal.style.display = 'flex';
document.getElementById('close-cart').onclick = () => modal.style.display = 'none';
window.onclick = (e) => {
    if (e.target === modal) modal.style.display = 'none';
};

// Jalankan saat halaman pertama kali dimuat
renderProducts();
updateCartUI();