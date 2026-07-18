import React, { useState, useEffect } from 'react';
import API from '../services/api';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [message, setMessage] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/admin/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching admin orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await API.patch(`/api/admin/orders/${orderId}/status`, { status: newStatus });
      setMessage({ type: 'success', text: `Order #${orderId} status changed to ${newStatus}` });
      fetchOrders();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error changing order status:', error);
      setMessage({ type: 'error', text: 'Failed to update order status.' });
      setTimeout(() => setMessage(''), 3000);
    }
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

  const filteredOrders = filterStatus === 'ALL' 
    ? orders 
    : orders.filter(o => o.status === filterStatus);

  if (loading && orders.length === 0) {
    return <div className="admin-loading">Loading store orders...</div>;
  }

  const orderStatuses = ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  return (
    <div className="admin-orders-container">
      <h2>Manage Customer Orders</h2>

      {message && (
        <div className={`notification ${message.type === 'success' ? 'notif-success' : 'notif-error'}`}>
          {message.text}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="orders-filter-row">
        <label>Filter by Status:</label>
        <div className="filter-tabs">
          <button 
            className={`filter-tab-btn ${filterStatus === 'ALL' ? 'active' : ''}`}
            onClick={() => setFilterStatus('ALL')}
          >
            All Orders ({orders.length})
          </button>
          {orderStatuses.map(status => {
            const count = orders.filter(o => o.status === status).length;
            return (
              <button 
                key={status}
                className={`filter-tab-btn ${filterStatus === status ? 'active' : ''}`}
                onClick={() => setFilterStatus(status)}
              >
                {status} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List Table */}
      {filteredOrders.length === 0 ? (
        <div className="no-orders-msg">No orders found under this status.</div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Contact</th>
                <th>Date</th>
                <th>Total</th>
                <th>Payment Mode</th>
                <th>WhatsApp</th>
                <th>Status Transition</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>
                    <div className="cust-info">
                      <strong>{order.customerName}</strong>
                      <span>{order.customerEmail}</span>
                    </div>
                  </td>
                  <td>{order.phone}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>₹{order.totalAmount.toFixed(2)}</td>
                  <td>{order.paymentMode}</td>
                  <td>
                    <span className={order.whatsappSent ? 'text-success fw-bold' : 'text-muted'}>
                      {order.whatsappSent ? '✓ Sent' : '✗ Unsent'}
                    </span>
                  </td>
                  <td>
                    <select 
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`status-select-dropdown ${getStatusColor(order.status)}`}
                    >
                      {orderStatuses.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button 
                      onClick={() => setSelectedOrder(order)}
                      className="btn-admin-details"
                    >
                      👁️ Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Details Modal */}
      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="order-details-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Order Details — #{selectedOrder.id}</h3>
              <button className="close-btn" onClick={() => setSelectedOrder(null)}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="modal-meta-row">
                <p><strong>Customer Name:</strong> {selectedOrder.customerName}</p>
                <p><strong>Customer Email:</strong> {selectedOrder.customerEmail}</p>
              </div>

              <div className="modal-meta-row">
                <p><strong>Order Status:</strong> <span className={`status-tag ${getStatusColor(selectedOrder.status)}`}>{selectedOrder.status}</span></p>
                <p><strong>Order Date:</strong> {new Date(selectedOrder.createdAt).toLocaleString()}</p>
              </div>

              <h4>Delivery Details</h4>
              <p><strong>Contact Phone:</strong> {selectedOrder.phone}</p>
              <p><strong>Payment Mode:</strong> {selectedOrder.paymentMode === 'COD' ? 'Cash on Delivery (COD)' : 'Razorpay Online'}</p>
              <p><strong>Shipping Address:</strong></p>
              <p className="address-block">{selectedOrder.deliveryAddress}</p>

              <h4>Order Line Items</h4>
              <div className="modal-items-list">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="modal-item-row">
                    <span>{item.productName} ({item.productUnit}) <strong>x{item.quantity}</strong></span>
                    <span>₹{item.subtotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="modal-total-row">
                <span>Total Amount:</span>
                <span>₹{selectedOrder.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="modal-footer">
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
  );
};

export default AdminOrders;
