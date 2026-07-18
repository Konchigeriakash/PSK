import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, loading } = useContext(CartContext);
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');

  const handleQtyChange = async (itemId, currentQty, newQty, maxStock) => {
    if (newQty > maxStock) {
      setErrorMsg(`Cannot set quantity. Only ${maxStock} items left in stock.`);
      setTimeout(() => setErrorMsg(''), 3000);
      return;
    }
    await updateQuantity(itemId, newQty);
  };

  const handleCheckout = () => {
    const outOfStock = cart.items.some(item => item.quantity > item.stockQuantity);
    if (outOfStock) {
      setErrorMsg('Some items in your cart exceed available stock. Please adjust quantities.');
      return;
    }
    navigate('/checkout');
  };

  if (loading && cart.items.length === 0) {
    return <div className="cart-loading">Loading your cart...</div>;
  }

  return (
    <div className="cart-page-container">
      <h2>Your Shopping Cart</h2>

      {errorMsg && <div className="notification notif-error">{errorMsg}</div>}

      {cart.items.length === 0 ? (
        <div className="empty-cart-view">
          <span className="empty-cart-icon">🛒</span>
          <p>Your shopping cart is empty!</p>
          <Link to="/" className="btn-empty-shop">Browse Cold Pressed Oils</Link>
        </div>
      ) : (
        <div className="cart-layout">
          {/* Cart Items List */}
          <div className="cart-items-list">
            {cart.items.map((item) => (
              <div key={item.id} className="cart-item-row">
                <div className="item-img-container">
                  <img src={item.productImageUrl} alt={item.productName} />
                </div>
                
                <div className="item-details">
                  <span className="item-category">{item.category}</span>
                  <Link to={`/products/${item.productId}`} className="item-title-link">
                    <h4>{item.productName}</h4>
                  </Link>
                  <p className="item-unit-price">₹{item.productPrice.toFixed(2)} / {item.productUnit}</p>
                </div>

                <div className="item-actions">
                  <div className="item-qty-selector">
                    <button 
                      onClick={() => handleQtyChange(item.id, item.quantity, item.quantity - 1, item.stockQuantity)}
                      className="qty-btn"
                    >
                      -
                    </button>
                    <span className="qty-number">{item.quantity}</span>
                    <button 
                      onClick={() => handleQtyChange(item.id, item.quantity, item.quantity + 1, item.stockQuantity)}
                      className="qty-btn"
                    >
                      +
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => removeFromCart(item.id)}
                    className="btn-remove-item"
                    title="Remove item"
                  >
                    🗑️
                  </button>
                </div>

                <div className="item-total-price">
                  ₹{(item.productPrice * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          {/* Cart Summary Card */}
          <div className="cart-summary-card">
            <h3>Order Summary</h3>
            <div className="summary-row">
              <span>Items Count:</span>
              <span>{cart.items.reduce((acc, i) => acc + i.quantity, 0)}</span>
            </div>
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>₹{cart.totalAmount.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Delivery Charge:</span>
              <span className="text-free">FREE</span>
            </div>
            <hr />
            <div className="summary-row total-row">
              <span>Grand Total:</span>
              <span>₹{cart.totalAmount.toFixed(2)}</span>
            </div>

            <button onClick={handleCheckout} className="btn-checkout">
              Proceed to Checkout
            </button>
            
            <Link to="/" className="continue-link">
              ← Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
