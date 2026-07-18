import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const Checkout = () => {
  const { cart, clearCartState } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [paymentMode, setPaymentMode] = useState('COD');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const whatsappStoreNumber = '919663136842'; // Brand's official contact number

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!deliveryAddress.trim() || !phone.trim()) {
      setErrorMsg('Please fill in both the delivery address and contact phone.');
      return;
    }

    setLoading(true);
    try {
      const response = await API.post('/api/orders', { deliveryAddress, phone, paymentMode });
      setPlacedOrder(response.data);
      clearCartState(); // Local cart reset
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getWhatsAppLink = (order) => {
    const itemsText = order.items
      .map((item) => `- ${item.productName} (${item.productUnit}) x ${item.quantity} (₹${item.subtotal.toFixed(2)})`)
      .join('\n');

    const messageText = `Hello Parvati Shankar Oils, I would like to place an order.

*Order Summary:*
Order ID: #${order.id}
Date: ${new Date(order.createdAt).toLocaleDateString()}

*Items:*
${itemsText}

*Total Amount:* ₹${order.totalAmount.toFixed(2)}
*Payment Mode:* ${order.paymentMode === 'COD' ? 'Cash on Delivery (COD)' : 'Razorpay Online'}

*Delivery Address:*
${order.deliveryAddress}

*Customer Contact:*
${order.phone}

Thank you!`;

    const encodedText = encodeURIComponent(messageText);
    return `https://wa.me/${whatsappStoreNumber}?text=${encodedText}`;
  };

  const handleWhatsAppRedirect = async (order) => {
    try {
      await API.put(`/api/orders/${order.id}/whatsapp`);
      setPlacedOrder(prev => prev ? { ...prev, whatsappSent: true } : null);
    } catch (error) {
      console.error('Error marking WhatsApp sent:', error);
    }
    
    window.open(getWhatsAppLink(order), '_blank');
  };

  if (placedOrder) {
    return (
      <div className="checkout-success-view">
        <div className="success-card">
          <span className="success-icon">🎉</span>
          <h2>Order Placed Successfully!</h2>
          <p className="order-number-txt">Order ID: #{placedOrder.id}</p>
          <p>Your order of <strong>₹{placedOrder.totalAmount.toFixed(2)}</strong> has been registered in our system.</p>
          
          <div className="whatsapp-action-box">
            <p><strong>Next Step:</strong> Click the button below to send your order summary to our WhatsApp store to finalize details and confirm delivery.</p>
            
            <button 
              onClick={() => handleWhatsAppRedirect(placedOrder)}
              className="btn-whatsapp-send"
            >
              💬 Order on WhatsApp
            </button>
            
            {placedOrder.whatsappSent && (
              <span className="sent-indicator">✓ Order summary sent to WhatsApp</span>
            )}
          </div>

          <div className="success-nav-actions">
            <Link to="/orders" className="btn-success-history">View Order History</Link>
            <Link to="/" className="btn-success-home">Back to Shop</Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="checkout-empty-view">
        <h2>Your Cart is Empty</h2>
        <p>Add some cold-pressed oils before checking out.</p>
        <Link to="/" className="btn-back">Go to Shop</Link>
      </div>
    );
  }

  return (
    <div className="checkout-page-container">
      <h2>Checkout Details</h2>

      {errorMsg && <div className="notification notif-error">{errorMsg}</div>}

      <div className="checkout-layout">
        {/* Shipping Form */}
        <form onSubmit={handleSubmitOrder} className="checkout-form">
          <h3>Shipping & Contact Details</h3>
          
          <div className="form-group">
            <label htmlFor="phone">Contact Phone Number (For WhatsApp/Delivery)</label>
            <input 
              type="text" 
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 919663136842"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">Full Delivery Address (with Landmark)</label>
            <textarea 
              id="address"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Enter your complete home or work address for delivery"
              rows="4"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="paymentMode">Payment Mode</label>
            <select
              id="paymentMode"
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
              className="payment-select"
            >
              <option value="COD">Cash on Delivery (COD) [Default]</option>
              <option value="RAZORPAY">Pay via Razorpay (Online)</option>
            </select>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn-place-order"
          >
            {loading ? 'Processing Order...' : 'Confirm and Place Order'}
          </button>
        </form>

        {/* Order Preview */}
        <div className="checkout-preview-card">
          <h3>Items Summary</h3>
          <div className="preview-items-list">
            {cart.items.map((item) => (
              <div key={item.id} className="preview-item-row">
                <span>{item.productName} ({item.productUnit}) <strong>x{item.quantity}</strong></span>
                <span>₹{(item.productPrice * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <hr />
          <div className="preview-total-row">
            <span>Total Payable:</span>
            <span>₹{cart.totalAmount.toFixed(2)}</span>
          </div>
          <p className="payment-notice">⚡ Selected Payment Mode: {paymentMode === 'COD' ? 'Cash on Delivery (COD)' : 'Razorpay Online'}</p>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
