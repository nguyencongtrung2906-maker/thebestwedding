// cart.js

document.addEventListener('DOMContentLoaded', () => {
    // For demo purposes: if cart is empty, add 2 sample products
    let cart = window.getCart();
    if (cart.length === 0) {
        cart = [
            { id: 1, name: "Váy Cưới Silk Minimalist", price: 15000000, img: "assets/product1.png", size: "M", qty: 1 },
            { id: 9, name: "Vest Nâu Bespoke", price: 8500000, img: "assets/hero_2.png", size: "L", qty: 1 }
        ];
        window.saveCart(cart);
    }
    renderCart();
});

function renderCart() {
    const cart = window.getCart();
    const tableBody = document.getElementById('cartItemsBody');
    const tableElement = document.getElementById('cartTable');
    const emptyMessage = document.getElementById('emptyCartMessage');
    const subtotalElem = document.getElementById('subtotal');
    const finalTotalElem = document.getElementById('finalTotal');

    // Clear previous content
    tableBody.innerHTML = '';

    if (cart.length === 0) {
        tableElement.style.display = 'none';
        emptyMessage.style.display = 'block';
        subtotalElem.innerText = '0 ₫';
        finalTotalElem.innerText = '0 ₫';
        return;
    }

    tableElement.style.display = 'table';
    emptyMessage.style.display = 'none';

    let subtotal = 0;

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.qty;
        subtotal += itemTotal;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td data-label="Sản Phẩm">
                <div class="cart-item-info">
                    <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <p>Kích cỡ: ${item.size}</p>
                    </div>
                </div>
            </td>
            <td data-label="Giá" class="cart-item-price">${item.price.toLocaleString('vi-VN')} ₫</td>
            <td data-label="Số Lượng">
                <div class="qty-cart-control">
                    <button class="qty-cart-btn" onclick="changeCartQty(${index}, -1)"><i class="fa-solid fa-minus"></i></button>
                    <input type="number" value="${item.qty}" readonly class="qty-cart-input">
                    <button class="qty-cart-btn" onclick="changeCartQty(${index}, 1)"><i class="fa-solid fa-plus"></i></button>
                </div>
            </td>
            <td data-label="Tổng" class="cart-item-total">${itemTotal.toLocaleString('vi-VN')} ₫</td>
            <td data-label="Xoá">
                <button class="remove-item-btn" onclick="removeCartItem(${index})"><i class="fa-solid fa-trash-can"></i></button>
            </td>
        `;
        tableBody.appendChild(row);
    });

    subtotalElem.innerText = subtotal.toLocaleString('vi-VN') + ' ₫';
    finalTotalElem.innerText = subtotal.toLocaleString('vi-VN') + ' ₫'; 
}

window.changeCartQty = function(index, delta) {
    let cart = window.getCart();
    let newQty = cart[index].qty + delta;
    
    if (newQty >= 1 && newQty <= 10) {
        cart[index].qty = newQty;
        window.saveCart(cart);
        renderCart();
    }
};

window.updateCartItemQty = function(index, newQty) {
    // Kept for backward compatibility if needed
    let cart = window.getCart();
    newQty = parseInt(newQty);
    
    if (newQty < 1) newQty = 1;
    if (newQty > 10) newQty = 10;

    cart[index].qty = newQty;
    window.saveCart(cart);
    renderCart();
};

window.removeCartItem = function(index) {
    let cart = window.getCart();
    const removedItem = cart[index];
    
    if (confirm(`Bạn có chắc chắn muốn xoá ${removedItem.name} khỏi giỏ hàng?`)) {
        cart.splice(index, 1);
        window.saveCart(cart);
        renderCart();
    }
};

window.goToCheckout = function() {
    const cart = (JSON.parse(localStorage.getItem('cart')) || []).length;
    if (cart === 0) {
        alert('Giỏ hàng của bạn đang trống!');
        return;
    }
    window.location.href = 'checkout.html';
};
