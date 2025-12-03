// cart-logic.js (Updated for Quantity Support)

// Load existing cart items from Local Storage
let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];

// ------------------------------------------------------------------
// Function to update the count display on the floating cart button
function updateCartCountDisplay() {
    // Total count calculated by summing up quantities
    const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const countEl = document.querySelector('.cart-fab .count');
    if (countEl) {
        countEl.textContent = totalCount;
    }
}

// Attach event listener to the floating cart button and run update on load
document.addEventListener('DOMContentLoaded', () => {
    updateCartCountDisplay();
    const cartFab = document.querySelector('.cart-fab');
    if (cartFab) {
        cartFab.addEventListener('click', () => {
            window.location.href = 'cart.html'; 
        });
    }
});
// ------------------------------------------------------------------


/**
 * Product ko cart mein add karta hai aur Local Storage update karta hai.
 * @param {object} productToAdd - Product object containing: {id, name, price, img, quantity}
 */
function addToCart(productToAdd) {
    if (!productToAdd || !productToAdd.id) return;
    
    // Default quantity to 1 if not passed from product page, though it should be.
    const qtyToAdd = productToAdd.quantity || 1; 

    const existingItem = cartItems.find(item => item.id === productToAdd.id);

    if (existingItem) {
        // Existing item ki quantity mein add ki gayi quantity jodna
        existingItem.quantity += qtyToAdd;
    } else {
        // Naya item add karna
        cartItems.push({
            id: productToAdd.id,
            name: productToAdd.name,
            price: productToAdd.price,
            img: productToAdd.img,
            quantity: qtyToAdd // Pass ki gayi quantity use karna
        });
    }

    // Save the updated cart array to Local Storage
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    
    // Update UI count
    updateCartCountDisplay();

    // Small confirmation toast
    const t = document.createElement('div');
    const totalPrice = productToAdd.price * qtyToAdd;
    t.textContent = `${qtyToAdd} × ${productToAdd.name} added — Rs ${totalPrice.toLocaleString('en-US')}`;
    Object.assign(t.style,{position:'fixed',right:'22px',bottom:'22px',background:'#111',color:'#fff',padding:'10px 14px',borderRadius:'10px',boxShadow:'0 12px 30px rgba(0,0,0,0.5)',zIndex:60});
    document.body.appendChild(t);
    setTimeout(()=>t.remove(), 2000);
}

// Functions ko globally available banayein taaki HTML files inhein call kar saken.
window.addToCart = addToCart;
window.updateCartCountDisplay = updateCartCountDisplay;

// --- cart-logic.js mein naya function add karein ---

/**
 * Cart ke items ko order history mein move karta hai aur cart clear karta hai.
 */
window.placeOrder = function() {
    // 1. Current Cart data get karein
    const cart = window.getCart();

    if (cart.length === 0) {
        window.displayToast(" Cart is empty. Add items first!");
        return false;
    }

    // 2. Order details prepare karein
    const orderDetails = {
        id: Date.now(), // Unique Order ID (Timestamp use kar rahe hain)
        date: new Date().toLocaleString(),
        items: cart,
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        status: "Pending"
    };

    // 3. Existing Orders history get karein
    let orders = JSON.parse(localStorage.getItem('orders')) || [];

    // 4. Naya Order history mein add karein
    orders.push(orderDetails);
    localStorage.setItem('orders', JSON.stringify(orders));

    // 5. Cart ko clear karein
    localStorage.removeItem('cart');

    // 6. UI aur Toast update karein
    window.updateCartCountDisplay();
    window.displayToast(" Order Placed Successfully!");
    
    // Agar cart page par hain to cart UI refresh karein (agar wahan koi render function hai)
    if (window.renderCart) {
        window.renderCart();
    }
    
    return true;
};