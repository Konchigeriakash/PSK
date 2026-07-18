import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await API.get(`/api/products/${id}`);
        setProduct(response.data);
      } catch (error) {
        console.error('Error fetching product details:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      setMessage({ type: 'error', text: 'Please login to add products to your cart.' });
      setTimeout(() => setMessage(''), 3000);
      return;
    }
    
    if (user.role === 'ADMIN') {
      setMessage({ type: 'error', text: 'Administrators cannot add items to the cart.' });
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    const response = await addToCart(product.id, quantity);
    if (response.success) {
      setMessage({ type: 'success', text: `${quantity} x ${product.name} added to cart!` });
      setTimeout(() => setMessage(''), 3000);
    } else {
      setMessage({ type: 'error', text: response.message });
      setTimeout(() => setMessage(''), 3000);
    }
  };

  if (loading) {
    return <div className="detail-loading">Loading details...</div>;
  }

  if (!product) {
    return (
      <div className="product-not-found">
        <h2>Product Not Found</h2>
        <Link to="/" className="btn-back">Back to Shop</Link>
      </div>
    );
  }

  return (
    <div className="detail-container">
      <Link to="/" className="btn-back-link">← Back to Shop</Link>
      
      <div className="detail-grid">
        <div className="detail-image-section">
          <img src={product.imageUrl} alt={product.name} className="detail-image" />
        </div>
        
        <div className="detail-info-section">
          <span className="detail-category">{product.category}</span>
          <h1 className="detail-title">{product.name}</h1>
          <p className="detail-price">₹{product.pricePerUnit.toFixed(2)} <span className="detail-unit">/ {product.unit}</span></p>
          
          <div className="detail-description">
            <h3>Description</h3>
            <p>{product.description}</p>
          </div>

          <div className="detail-features">
            <h3>Key Benefits</h3>
            <ul>
              <li>🌱 100% Cold-Pressed (Wood Ghana)</li>
              <li>🚫 No Added Preservatives or Chemicals</li>
              <li>🔋 High Nutrient & Antioxidant Retention</li>
              <li>🥗 Rich Natural Aroma & Authentic Taste</li>
            </ul>
          </div>

          <div className="detail-inventory-status">
            {product.stockQuantity <= 0 ? (
              <span className="status-badge out-of-stock">Out of Stock</span>
            ) : product.stockQuantity < 10 ? (
              <span className="status-badge low-stock">Low Stock: Only {product.stockQuantity} items remaining</span>
            ) : (
              <span className="status-badge in-stock">In Stock ({product.stockQuantity} available)</span>
            )}
          </div>

          {product.stockQuantity > 0 && (
            <div className="cart-action-panel">
              <div className="quantity-selector">
                <label>Qty:</label>
                <select 
                  value={quantity} 
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="qty-dropdown"
                >
                  {[...Array(Math.min(product.stockQuantity, 10)).keys()].map((x) => (
                    <option key={x + 1} value={x + 1}>{x + 1}</option>
                  ))}
                </select>
              </div>

              <button onClick={handleAddToCart} className="btn-detail-add">
                Add to Shopping Cart
              </button>
            </div>
          )}

          {message && (
            <div className={`notification ${message.type === 'success' ? 'notif-success' : 'notif-error'}`}>
              {message.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
