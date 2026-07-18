import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const response = await API.get('/api/admin/dashboard/summary');
      setStats(response.data);
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return <div className="admin-loading">Loading sales statistics...</div>;
  }

  return (
    <div className="admin-dashboard-container">
      <h2>Sales & Inventory Dashboard</h2>

      {stats && (
        <>
          {/* Summary KPIs */}
          <div className="kpi-grid">
            <div className="kpi-card card-revenue">
              <span className="kpi-icon">💰</span>
              <div className="kpi-info">
                <h4>Total Revenue</h4>
                <p className="kpi-val">₹{stats.totalRevenue.toFixed(2)}</p>
              </div>
            </div>

            <div className="kpi-card card-orders">
              <span className="kpi-icon">📦</span>
              <div className="kpi-info">
                <h4>Total Orders</h4>
                <p className="kpi-val">{stats.totalOrders}</p>
              </div>
            </div>

            <div className="kpi-card card-pending">
              <span className="kpi-icon">⏳</span>
              <div className="kpi-info">
                <h4>Pending Orders</h4>
                <p className="kpi-val">{stats.pendingOrdersCount}</p>
              </div>
            </div>
            
            <div className={`kpi-card card-alerts ${stats.lowStockProducts.length > 0 ? 'bg-alert-warn' : 'bg-alert-ok'}`}>
              <span className="kpi-icon">⚠️</span>
              <div className="kpi-info">
                <h4>Low Stock Items</h4>
                <p className="kpi-val">{stats.lowStockProducts.length} Alerts</p>
              </div>
            </div>
          </div>

          <div className="dashboard-layout-row">
            {/* Low Stock Alerts */}
            <div className="dashboard-panel panel-alerts">
              <h3>Low Stock Inventory Warnings</h3>
              {stats.lowStockProducts.length === 0 ? (
                <div className="alert-ok-message">✓ All product inventory levels are healthy.</div>
              ) : (
                <div className="alert-list">
                  {stats.lowStockProducts.map((prod) => (
                    <div key={prod.id} className="alert-item-row">
                      <div className="alert-item-details">
                        <strong>{prod.name}</strong>
                        <span>Unit: {prod.unit} | Category: {prod.category}</span>
                      </div>
                      <div className="alert-stock-badge">
                        Stock: <span className="text-danger">{prod.stockQuantity}</span> Units
                      </div>
                      <Link to={`/admin/products`} className="btn-alert-edit">
                        Restock
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Top-Selling Products */}
            <div className="dashboard-panel panel-top-selling">
              <h3>Top Selling Products</h3>
              {stats.topSellingProducts.length === 0 ? (
                <div className="alert-ok-message">No sales recorded yet.</div>
              ) : (
                <table className="top-selling-table">
                  <thead>
                    <tr>
                      <th>Product Name</th>
                      <th>Quantity Sold</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.topSellingProducts.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.productName}</td>
                        <td><strong>{item.quantitySold}</strong> units</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="dashboard-panel panel-actions" style={{ marginTop: '2rem' }}>
            <h3>Quick Store Actions</h3>
            <div className="action-links-grid">
              <Link to="/admin/products" className="quick-action-link">
                📁 Create New Product
              </Link>
              <Link to="/admin/orders" className="quick-action-link">
                📋 Review Incoming Orders
              </Link>
              <a href="/" className="quick-action-link view-store-link">
                👁️ View Public Storefront
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
