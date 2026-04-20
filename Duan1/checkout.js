// checkout.js

document.addEventListener('DOMContentLoaded', () => {
    loadCheckoutSummary();
    prefillUserInfo();
});

function loadCheckoutSummary() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const summaryItems = document.getElementById('summaryItems');
    const summarySubtotal = document.getElementById('summarySubtotal');
    const summaryTotal = document.getElementById('summaryTotal');

    if (cart.length === 0) {
        window.location.href = 'cart.html';
        return;
    }

    let subtotal = 0;
    summaryItems.innerHTML = cart.map(item => {
        subtotal += item.price * item.quantity;
        return `
            <div class="summary-item">
                <img src="${item.img}" alt="${item.name}">
                <div class="summary-item-info">
                    <h4>${item.name}</h4>
                    <p>SL: ${item.quantity} x ${item.price.toLocaleString()} ₫</p>
                </div>
                <strong>${(item.price * item.quantity).toLocaleString()} ₫</strong>
            </div>
        `;
    }).join('');

    summarySubtotal.textContent = subtotal.toLocaleString() + ' ₫';
    summaryTotal.textContent = subtotal.toLocaleString() + ' ₫';
}

function prefillUserInfo() {
    const user = JSON.parse(localStorage.getItem('weddingUser'));
    if (user) {
        document.getElementById('checkoutName').value = user.name || '';
        document.getElementById('checkoutEmail').value = user.email || '';
        document.getElementById('checkoutPhone').value = user.phone || '';
        document.getElementById('checkoutAddress').value = user.address || '';
    }
}

function processOrder() {
    const form = document.getElementById('checkoutForm');
    
    // Simple validation check
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    // Capture payment method
    const payment = document.querySelector('input[name="payment"]:checked').value;
    
    // Generate Random Order ID
    const randomOrderID = '#BW-' + Math.floor(10000 + Math.random() * 90000);
    document.getElementById('orderID').textContent = randomOrderID;

    // Show Success Modal
    document.getElementById('orderSuccess').style.display = 'flex';

    // Clear Cart
    localStorage.removeItem('cart');
    
    // Dispatch event to update cart icons across pages
    if(typeof updateCartCount === 'function') updateCartCount();
}
