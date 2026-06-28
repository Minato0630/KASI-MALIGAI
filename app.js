// Default catalog items for a village grocery shop
const DEFAULT_PRODUCTS = [
    { id: 'p1', name: 'Premium Rice (1kg)', category: 'groceries', price: 65.00, image: 'assets/rice.png' },
    { id: 'p2', name: 'Refined Sugar (1kg)', category: 'groceries', price: 44.00, image: 'assets/rice.png' },
    { id: 'p3', name: 'Coconut Oil (500ml)', category: 'groceries', price: 110.00, image: 'assets/rice.png' },
    { id: 'p4', name: 'Chilled Cola Can', category: 'cold-drinks', price: 35.00, image: 'assets/cola.png' },
    { id: 'p5', name: 'Mango Juice (250ml)', category: 'cold-drinks', price: 20.00, image: 'assets/cola.png' },
    { id: 'p6', name: 'Lemon Soda Bottle', category: 'cold-drinks', price: 15.00, image: 'assets/cola.png' },
    { id: 'p7', name: 'Spicy Potato Chips', category: 'snacks', price: 10.00, image: 'assets/chips.png' },
    { id: 'p8', name: 'Cream Biscuits Packet', category: 'snacks', price: 20.00, image: 'assets/chips.png' },
    { id: 'p9', name: 'Village Namkeen (Murukku)', category: 'snacks', price: 15.00, image: 'assets/chips.png' },
    { id: 'p10', name: 'Herbal Soap Bar', category: 'essentials', price: 28.00, image: 'assets/soap.png' },
    { id: 'p11', name: 'Matchbox Family Pack', category: 'essentials', price: 12.00, image: 'assets/soap.png' },
    { id: 'p12', name: 'Washing Detergent Powder', category: 'essentials', price: 45.00, image: 'assets/soap.png' }
];

// App State Management
let products = JSON.parse(localStorage.getItem('village_shop_products')) || DEFAULT_PRODUCTS;
let cart = JSON.parse(localStorage.getItem('village_shop_cart')) || [];
let salesHistory = JSON.parse(localStorage.getItem('village_shop_sales')) || [];

// Save state to localStorage helper
const saveProductsState = () => localStorage.setItem('village_shop_products', JSON.stringify(products));
const saveCartState = () => localStorage.setItem('village_shop_cart', JSON.stringify(cart));
const saveSalesState = () => localStorage.setItem('village_shop_sales', JSON.stringify(salesHistory));

// Init application
document.addEventListener('DOMContentLoaded', () => {
    // Initialise Local Storage if empty
    if (!localStorage.getItem('village_shop_products')) {
        saveProductsState();
    }
    
    // Set up custom image select watcher
    const imageSelect = document.getElementById('form-image');
    if (imageSelect) {
        imageSelect.addEventListener('change', (e) => {
            const customGroup = document.getElementById('custom-image-url-group');
            if (e.target.value === 'custom') {
                customGroup.style.display = 'block';
                document.getElementById('form-custom-image').required = true;
            } else {
                customGroup.style.display = 'none';
                document.getElementById('form-custom-image').required = false;
            }
        });
    }

    // Load initial views
    renderCategories();
    renderCatalog();
    renderCart();
    renderCRUD();
    updateSalesDashboard();
});

// View Navigation Switcher
function switchView(viewName) {
    document.querySelectorAll('.view-section').forEach(section => {
        section.classList.remove('active');
    });
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
    });

    document.getElementById(`view-${viewName}`).classList.add('active');
    document.getElementById(`tab-${viewName}`).classList.add('active');

    // Trigger dashboard updates on view load
    if (viewName === 'sales') {
        updateSalesDashboard();
    } else if (viewName === 'pos') {
        renderCatalog();
    } else if (viewName === 'menu') {
        renderCRUD();
    }
}

// Category filter definitions
const CATEGORIES = {
    all: 'All Items',
    groceries: 'Groceries & Staples',
    'cold-drinks': 'Cold Drinks',
    snacks: 'Chips & Snacks',
    essentials: 'Village Essentials'
};
let activeCategory = 'all';

function renderCategories() {
    const filterContainer = document.getElementById('category-filter-list');
    filterContainer.innerHTML = '';
    
    Object.entries(CATEGORIES).forEach(([key, label]) => {
        const btn = document.createElement('button');
        btn.className = `category-tag ${activeCategory === key ? 'active' : ''}`;
        btn.innerText = label;
        btn.onclick = () => {
            activeCategory = key;
            document.querySelectorAll('.category-tag').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderCatalog();
        };
        filterContainer.appendChild(btn);
    });
}

// POS Grid rendering
function renderCatalog() {
    const container = document.getElementById('items-grid-container');
    container.innerHTML = '';
    
    const searchVal = document.getElementById('search-box').value.toLowerCase();
    
    const filtered = products.filter(p => {
        const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchVal);
        return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
        container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">
            No items found matching the search criteria.
        </div>`;
        return;
    }

    filtered.forEach(p => {
        const card = document.createElement('div');
        card.className = 'item-card';
        card.onclick = () => addToCart(p.id);
        
        card.innerHTML = `
            <div>
                <div class="item-img-wrapper">
                    <img class="item-img" src="${p.image}" alt="${p.name}" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200'">
                </div>
                <div class="item-category">${CATEGORIES[p.category] || p.category}</div>
                <div class="item-name">${p.name}</div>
            </div>
            <div class="item-footer">
                <div class="item-price">₹${p.price.toFixed(2)}</div>
                <button class="btn-add-quick" onclick="event.stopPropagation(); addToCart('${p.id}')">
                    <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4"></path></svg>
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

function filterItems() {
    renderCatalog();
}

// POS Cart/Billing State & Render
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const cartItem = cart.find(item => item.product.id === productId);
    if (cartItem) {
        cartItem.quantity++;
    } else {
        cart.push({ product, quantity: 1 });
    }
    
    saveCartState();
    renderCart();
    
    // Subtle visual feedback in header badge or item counts
    const btn = document.querySelector(`.item-card[onclick="addToCart('${productId}')"]`);
    if (btn) {
        btn.classList.add('pulse');
        setTimeout(() => btn.classList.remove('pulse'), 300);
    }
}

function updateQuantity(productId, amount) {
    const itemIndex = cart.findIndex(item => item.product.id === productId);
    if (itemIndex > -1) {
        cart[itemIndex].quantity += amount;
        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
        }
    }
    saveCartState();
    renderCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.product.id !== productId);
    saveCartState();
    renderCart();
}

function clearCart() {
    cart = [];
    saveCartState();
    renderCart();
}

function renderCart() {
    const container = document.getElementById('cart-items-container');
    const badge = document.getElementById('cart-item-count');
    
    container.innerHTML = '';
    
    let totalItems = 0;
    let subtotal = 0;

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="cart-empty-state">
                <svg fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"></path></svg>
                <p>Click items to add them directly to the bill</p>
            </div>
        `;
    } else {
        cart.forEach(item => {
            totalItems += item.quantity;
            const itemTotal = item.product.price * item.quantity;
            subtotal += itemTotal;

            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.product.name}</div>
                    <div class="cart-item-price">₹${item.product.price.toFixed(2)} &times; ${item.quantity} = ₹${itemTotal.toFixed(2)}</div>
                </div>
                <div class="cart-item-qty-control">
                    <button class="btn-qty" onclick="updateQuantity('${item.product.id}', -1)">-</button>
                    <span class="qty-val">${item.quantity}</span>
                    <button class="btn-qty" onclick="updateQuantity('${item.product.id}', 1)">+</button>
                </div>
                <button class="btn-remove-item" onclick="removeFromCart('${item.product.id}')">
                    <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
            `;
            container.appendChild(div);
        });
    }

    badge.innerText = totalItems;
    
    // Tax Calculation (No tax as requested)
    const tax = 0;
    const total = subtotal;

    document.getElementById('bill-subtotal').innerText = `₹${subtotal.toFixed(2)}`;
    document.getElementById('bill-total').innerText = `₹${total.toFixed(2)}`;
}

// Payment Dialog / UPI flow
function openPaymentModal() {
    if (cart.length === 0) {
        alert("Your cart is empty! Click items on the menu to build a bill.");
        return;
    }
    
    const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const total = subtotal;
    
    document.getElementById('payment-amount-display').innerText = `₹${total.toFixed(2)}`;
    document.getElementById('payment-modal').classList.add('active');
}

function closePaymentModal() {
    document.getElementById('payment-modal').classList.remove('active');
}

function simulatePaymentSuccess() {
    // Record sale
    const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const tax = 0;
    const total = subtotal;

    const newSale = {
        id: 'TXN-' + Math.floor(100000 + Math.random() * 900000),
        timestamp: new Date().toISOString(),
        items: cart.map(item => ({
            id: item.product.id,
            name: item.product.name,
            price: item.product.price,
            quantity: item.quantity
        })),
        subtotal: subtotal,
        tax: tax,
        total: total
    };

    salesHistory.unshift(newSale);
    saveSalesState();
    
    alert(`Payment Successful!\nTransaction ID: ${newSale.id}\nTotal: ₹${total.toFixed(2)}`);
    
    closePaymentModal();
    clearCart();
    switchView('sales');
}

// Printing logic using CSS media printing
function printReceipt() {
    if (cart.length === 0) {
        alert("Cart is empty. Cannot print receipt.");
        return;
    }

    const receiptContainer = document.getElementById('printable-receipt-element');
    const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const tax = 0;
    const total = subtotal;
    
    const receiptItemsRows = cart.map(item => {
        const rowTotal = item.product.price * item.quantity;
        return `
            <tr>
                <td>${item.product.name.substring(0, 16)}<br>${item.quantity} x ₹${item.product.price.toFixed(2)}</td>
                <td class="num" valign="bottom">₹${rowTotal.toFixed(2)}</td>
            </tr>
        `;
    }).join('');

    const now = new Date();
    const formattedDate = now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

    receiptContainer.innerHTML = `
        <div class="shop-receipt">
            <div class="receipt-header">
                <div class="receipt-shop-name">KASI MALIGAI</div>
                <div>Main Bazaar, Village Center</div>
                <div>Ph: 9876543210</div>
                <div class="receipt-separator"></div>
                <div>Date: ${formattedDate}</div>
                <div>Txn: MOCK-${Math.floor(100000 + Math.random() * 900000)}</div>
            </div>
            
            <table class="receipt-table">
                <thead>
                    <tr>
                        <th align="left">ITEM</th>
                        <th class="num">PRICE</th>
                    </tr>
                </thead>
                <tbody>
                    ${receiptItemsRows}
                </tbody>
            </table>
            
            <div class="receipt-separator"></div>
            
            <div class="receipt-total-row" style="font-size: 15px;">
                <span>TOTAL BILL:</span>
                <span>₹${total.toFixed(2)}</span>
            </div>
            
            <div class="receipt-separator"></div>
            
            <div class="receipt-footer">
                <strong>THANK YOU FOR YOUR VISIT!</strong><br>
                Please Come Again.
            </div>
        </div>
    `;

    // Trigger printing
    window.print();
}

// Menu (CRUD) Management Logic
function renderCRUD() {
    const tbody = document.getElementById('crud-table-body');
    tbody.innerHTML = '';

    products.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><img class="crud-img-thumbnail" src="${p.image}" alt="${p.name}" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200'"></td>
            <td><strong style="color:var(--text-main); font-weight:600;">${p.name}</strong></td>
            <td><strong>₹${p.price.toFixed(2)}</strong></td>
            <td><span class="table-badge ${p.category}">${CATEGORIES[p.category] || p.category}</span></td>
            <td>
                <div class="table-actions">
                    <button class="btn-edit" onclick="openItemModal('${p.id}')" title="Edit Item">
                        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                    </button>
                    <button class="btn-delete" onclick="deleteProduct('${p.id}')" title="Delete Item">
                        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openItemModal(id = null) {
    const modal = document.getElementById('product-modal');
    const modalTitle = document.getElementById('product-modal-title');
    const form = document.getElementById('product-form');
    
    form.reset();
    document.getElementById('custom-image-url-group').style.display = 'none';
    document.getElementById('form-custom-image').required = false;

    if (id) {
        const item = products.find(p => p.id === id);
        if (item) {
            modalTitle.innerText = "Edit Grocery Item";
            document.getElementById('form-product-id').value = item.id;
            document.getElementById('form-name').value = item.name;
            document.getElementById('form-category').value = item.category;
            document.getElementById('form-price').value = item.price;
            
            // Check preset or custom image
            const presets = ['assets/rice.png', 'assets/cola.png', 'assets/chips.png', 'assets/soap.png'];
            if (presets.includes(item.image)) {
                document.getElementById('form-image').value = item.image;
            } else {
                document.getElementById('form-image').value = 'custom';
                document.getElementById('custom-image-url-group').style.display = 'block';
                document.getElementById('form-custom-image').value = item.image;
                document.getElementById('form-custom-image').required = true;
            }
        }
    } else {
        modalTitle.innerText = "Add New Grocery Item";
        document.getElementById('form-product-id').value = '';
    }

    modal.classList.add('active');
}

function closeItemModal() {
    document.getElementById('product-modal').classList.remove('active');
}

function saveProduct(event) {
    event.preventDefault();

    const id = document.getElementById('form-product-id').value;
    const name = document.getElementById('form-name').value;
    const category = document.getElementById('form-category').value;
    const price = parseFloat(document.getElementById('form-price').value);
    
    const imageSelect = document.getElementById('form-image').value;
    const image = imageSelect === 'custom' ? document.getElementById('form-custom-image').value : imageSelect;

    if (id) {
        // Edit flow
        const idx = products.findIndex(p => p.id === id);
        if (idx > -1) {
            products[idx] = { id, name, category, price, image };
        }
    } else {
        // Add flow
        const newId = 'p-' + Date.now();
        products.push({ id: newId, name, category, price, image });
    }

    saveProductsState();
    closeItemModal();
    renderCRUD();
    renderCatalog();
}

function deleteProduct(id) {
    if (confirm("Are you sure you want to delete this product from the inventory?")) {
        products = products.filter(p => p.id !== id);
        // Also remove from cart if present
        cart = cart.filter(item => item.product.id !== id);
        
        saveProductsState();
        saveCartState();
        
        renderCRUD();
        renderCatalog();
        renderCart();
    }
}

// Sales Dashboard calculations and drawing
function updateSalesDashboard() {
    const today = new Date().toDateString();
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    let todaySales = 0;
    let monthlySales = 0;
    let totalTransactions = salesHistory.length;

    salesHistory.forEach(txn => {
        const txnDate = new Date(txn.timestamp);
        if (txnDate.toDateString() === today) {
            todaySales += txn.total;
        }
        if (txnDate.getMonth() === currentMonth && txnDate.getFullYear() === currentYear) {
            monthlySales += txn.total;
        }
    });

    document.getElementById('sales-metric-today').innerText = `₹${todaySales.toFixed(2)}`;
    
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    document.querySelector('.metric-card:nth-child(2) .metric-label').innerText = `${monthNames[currentMonth]} Sales`;
    document.getElementById('sales-metric-month').innerText = `₹${monthlySales.toFixed(2)}`;
    document.getElementById('sales-metric-count').innerText = totalTransactions;

    // Render Recent Transactions
    const historyContainer = document.getElementById('sales-history-container');
    historyContainer.innerHTML = '';
    
    if (salesHistory.length === 0) {
        historyContainer.innerHTML = `
            <div style="text-align: center; color: var(--text-muted); padding: 2rem;">
                No sales transactions registered yet.
            </div>
        `;
    } else {
        salesHistory.slice(0, 10).forEach(txn => {
            const date = new Date(txn.timestamp);
            const timeStr = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            
            const div = document.createElement('div');
            div.className = 'history-item';
            div.innerHTML = `
                <div class="history-details">
                    <span class="history-order-id">${txn.id} (${txn.items.length} items)</span>
                    <span class="history-time">${timeStr}</span>
                </div>
                <span class="history-amount">₹${txn.total.toFixed(2)}</span>
            `;
            historyContainer.appendChild(div);
        });
    }

    // Prepare chart data for last 7 days
    const dailyData = {};
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        dailyData[d.toDateString()] = {
            label: d.toLocaleDateString([], { weekday: 'short' }),
            sales: 0
        };
    }

    salesHistory.forEach(txn => {
        const txnDateStr = new Date(txn.timestamp).toDateString();
        if (dailyData[txnDateStr]) {
            dailyData[txnDateStr].sales += txn.total;
        }
    });

    renderSalesChart(Object.values(dailyData));
}

// Generate premium SVG bar chart
function renderSalesChart(data) {
    const wrapper = document.getElementById('svg-chart-wrapper');
    wrapper.innerHTML = '';

    const width = wrapper.clientWidth || 400;
    const height = 220;
    const paddingLeft = 45;
    const paddingRight = 15;
    const paddingTop = 20;
    const paddingBottom = 30;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    // Find max value for scaling
    const maxVal = Math.max(...data.map(d => d.sales), 100); // minimum scale peak of 100

    let barsHtml = '';
    let xLabelsHtml = '';
    let gridLinesHtml = '';
    let yLabelsHtml = '';

    const barWidth = Math.max(10, chartWidth / data.length - 15);
    const spacing = chartWidth / data.length;

    // 4 Grid Lines and Y Labels
    for (let i = 0; i <= 4; i++) {
        const ratio = i / 4;
        const val = maxVal * ratio;
        const y = chartHeight + paddingTop - (ratio * chartHeight);
        
        gridLinesHtml += `<line x1="${paddingLeft}" y1="${y}" x2="${width - paddingRight}" y2="${y}" stroke="var(--border-color)" stroke-dasharray="4,4" />`;
        yLabelsHtml += `<text x="${paddingLeft - 8}" y="${y + 4}" font-size="11" font-weight="500" fill="var(--text-muted)" text-anchor="end">₹${Math.round(val)}</text>`;
    }

    // Bars & X Labels
    data.forEach((d, idx) => {
        const x = paddingLeft + (idx * spacing) + (spacing - barWidth) / 2;
        const barHeight = (d.sales / maxVal) * chartHeight;
        const y = chartHeight + paddingTop - barHeight;

        // Interactive hover bar using transparent hover areas
        barsHtml += `
            <!-- Main Bar -->
            <rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="4" fill="url(#barGradient)" class="chart-bar">
                <title>${d.label}: ₹${d.sales.toFixed(2)}</title>
            </rect>
            <!-- Highlight glow for top of bar if active -->
            ${d.sales > 0 ? `<circle cx="${x + barWidth/2}" cy="${y}" r="3" fill="var(--primary)" />` : ''}
        `;

        xLabelsHtml += `
            <text x="${x + barWidth/2}" y="${height - paddingBottom + 18}" font-size="11" font-weight="600" fill="var(--text-muted)" text-anchor="middle">
                ${d.label}
            </text>
        `;
    });

    const svgHtml = `
        <svg width="100%" height="100%" viewBox="0 0 ${width} ${height}" style="overflow: visible;">
            <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="var(--primary)" />
                    <stop offset="100%" stop-color="var(--primary-dark)" stop-opacity="0.7" />
                </linearGradient>
            </defs>
            
            <!-- Grid backdrop -->
            ${gridLinesHtml}
            
            <!-- Y-Axis Labels -->
            ${yLabelsHtml}

            <!-- Bars -->
            ${barsHtml}

            <!-- X-Axis Labels -->
            ${xLabelsHtml}
        </svg>
    `;

    wrapper.innerHTML = svgHtml;
}

// Watch window resize to redraw SVG Chart
window.addEventListener('resize', () => {
    const activeTab = document.querySelector('.nav-tab.active');
    if (activeTab && activeTab.id === 'tab-sales') {
        updateSalesDashboard();
    }
});
