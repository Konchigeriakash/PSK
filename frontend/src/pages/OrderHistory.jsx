import React, { useState, useEffect } from 'react';
import API from '../services/api';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const whatsappStoreNumber = '919663136842';

  const fetchOrders = async () => {
    try {
      const response = await API.get('/api/orders/my');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching order history:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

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
      fetchOrders(); // Refresh order details
    } catch (error) {
      console.error('Error marking WhatsApp sent:', error);
    }
    
    window.open(getWhatsAppLink(order), '_blank');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PLACED': return 'status-pending';
      case 'CONFIRMED': return 'status-confirmed';
      case 'PACKED': return 'status-packed';
      case 'SHIPPED': return 'status-shipped';
      case 'DELIVERED': return 'status-delivered';
      case 'CANCELLED': return 'status-cancelled';
      default: return '';
    }
  };

  if (loading) {
    return <div className="history-loading">Loading order history...</div>;
  }

  return (
    <div className="history-page-container">
      <h2>Your Order History</h2>

      {orders.length === 0 ? (
        <div className="empty-history-view">
          <span className="empty-history-icon">📦</span>
          <p>You haven't placed any orders yet.</p>
          <a href="/" className="btn-shop-now">Shop Now</a>
        </div>
      ) : (
        <div className="history-layout">
          {/* Orders List Table */}
          <div className="orders-table-wrapper">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Total Amount</th>
                  <th>Payment Mode</th>
                  <th>Status</th>
                  <th>WhatsApp Sent</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>₹{order.totalAmount.toFixed(2)}</td>
                    <td>{order.paymentMode}</td>
                    <td>
                      <span className={`status-tag ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      {order.whatsappSent ? (
                        <span className="txt-sent">✓ Sent</span>
                      ) : (
                        <span className="txt-pending">✗ Not Sent</span>
                      )}
                    </td>
                    <td className="actions-cell">
                      <button 
                        onClick={() => setSelectedOrder(order)}
                        className="btn-view-details"
                      >
                        Details
                      </button>
                      <button 
                        onClick={() => handleWhatsAppRedirect(order)}
                        className="btn-whatsapp-action"
                        title="Resend details to store owner"
                      >
                        💬 WhatsApp
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Details Modal/Panel */}
          {selectedOrder && (
            <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
              <div className="order-details-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Order Details — #{selectedOrder.id}</h3>
                  <button className="close-btn" onClick={() => setSelectedOrder(null)}>×</button>
                </div>
                
                <div className="modal-body">
                  <div className="modal-meta-row">
                    <p><strong>Placed On:</strong> {new Date(selectedOrder.createdAt).toLocaleString()}</p>
                    <p><strong>Status:</strong> <span className={`status-tag ${getStatusColor(selectedOrder.status)}`}>{selectedOrder.status}</span></p>
                  </div>
                  
                  <h4>Delivery Details</h4>
                  <p><strong>Contact Phone:</strong> {selectedOrder.phone}</p>
                  <p><strong>Payment Mode:</strong> {selectedOrder.paymentMode === 'COD' ? 'Cash on Delivery (COD)' : 'Razorpay Online'}</p>
                  <p><strong>Shipping Address:</strong></p>
                  <p className="address-block">{selectedOrder.deliveryAddress}</p>
                  
                  <h4>Order Items</h4>
                  <div className="modal-items-list">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="modal-item-row">
                        <span>{item.productName} ({item.productUnit}) x{item.quantity}</span>
                        <span>₹{item.subtotal.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="modal-total-row">
                    <span>Grand Total:</span>
                    <span>₹{selectedOrder.totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                <div className="modal-footer">
                  <button 
                    onClick={() => handleWhatsAppRedirect(selectedOrder)}
                    className="btn-modal-wa"
                  >
                    Send to WhatsApp
                  </button>
                  <button 
                    onClick={() => setSelectedOrder(null)}
                    className="btn-modal-close"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
