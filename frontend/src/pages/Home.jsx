import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  const categories = [
    { value: 'GROUNDNUT', label: 'Groundnut Oil' },
    { value: 'COCONUT', label: 'Coconut Oil' },
    { value: 'SESAME', label: 'Sesame Oil' },
    { value: 'MUSTARD', label: 'Mustard Oil' },
    { value: 'SUNFLOWER', label: 'Sunflower Oil' },
    { value: 'OTHER', label: 'Other Oils' }
  ];

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/products', {
        params: {
          category: category || undefined,
          search: search || undefined,
          page: page,
          size: 6
        }
      });
      setProducts(response.data.content);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    fetchProducts();
  };

  const handleAddToCart = async (product) => {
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

    const response = await addToCart(product.id, 1);
    if (response.success) {
      setMessage({ type: 'success', text: `${product.name} added to cart!` });
      setTimeout(() => setMessage(''), 3000);
    } else {
      setMessage({ type: 'error', text: response.message });
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Parvati Shankar Cold Pressed Edible Oil Unit</h1>
          <p className="hero-tagline">
            100% Pure Cold-Pressed Oils from Adur, Karnataka
          </p>
          <p className="hero-details">
            📍 Adur Market Rd, near Q7G2+C7M | 📞 +91 9663136842
          </p>
          <p className="hero-desc">
            Traditionally extracted wood-pressed oils. Unrefined, chemical-free, and natural, retaining all nutrients.
          </p>
          <a href="#catalog" className="btn-hero">Explore Catalog</a>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="benefits">
        <div className="benefit-card">
          <span className="benefit-icon">🪵</span>
          <h3>Traditional Wood Pressed</h3>
          <p>Extracted at low temperatures in a wooden ghani, preserving all essential nutrients.</p>
        </div>
        <div className="benefit-card">
          <span className="benefit-icon">🍃</span>
          <h3>100% Chemical Free</h3>
          <p>No mineral oils, no artificial preservatives, and zero refine/bleach steps.</p>
        </div>
        <div className="benefit-card">
          <span className="benefit-icon">❤️</span>
          <h3>Healthy & Pure</h3>
          <p>Packed with natural antioxidants, healthy fats, and artisanal rich aroma.</p>
        </div>
      </section>

      {/* Catalog Header */}
      <div id="catalog" className="catalog-anchor"></div>
      <section className="catalog-section">
        <h2 className="section-title">Our Cold-Pressed Oils</h2>

        {message && (
          <div className={`notification ${message.type === 'success' ? 'notif-success' : 'notif-error'}`}>
            {message.text}
          </div>
        )}

        {/* Search & Filter Controls */}
        <div className="controls">
          <div className="category-filters">
            <button 
              className={`filter-btn ${category === '' ? 'active' : ''}`}
              onClick={() => { setCategory(''); setPage(0); }}
            >
              All Oils
            </button>
            {categories.map((cat) => (
              <button 
                key={cat.value}
                className={`filter-btn ${category === cat.value ? 'active' : ''}`}
                onClick={() => { setCategory(cat.value); setPage(0); }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearchSubmit} className="search-form">
            <input 
              type="text" 
              placeholder="Search products..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-btn">Search</button>
          </form>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="spinner">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="no-products">No products found matching your criteria.</div>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <div key={product.id} className="product-card">
                <Link to={`/products/${product.id}`} className="card-image-link">
                  <div className="card-image-wrapper">
                    <img src={product.imageUrl} alt={product.name} className="product-image" />
                    {product.stockQuantity <= 0 && <span className="badge-out">Out of Stock</span>}
                    {product.stockQuantity > 0 && product.stockQuantity < 10 && (
                      <span className="badge-low">Only {product.stockQuantity} Left</span>
                    )}
                  </div>
                </Link>
                <div className="product-info">
                  <span className="product-cat">{product.category}</span>
                  <Link to={`/products/${product.id}`}>
                    <h3 className="product-name">{product.name}</h3>
                  </Link>
                  <p className="product-desc-excerpt">
                    {product.description?.substring(0, 75)}...
                  </p>
                  <div className="product-price-row">
                    <div className="price-unit-col">
                      <span className="product-price">₹{product.pricePerUnit.toFixed(2)}</span>
                      <span className="product-unit"> / {product.unit}</span>
                    </div>
                    <button 
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stockQuantity <= 0}
                      className="btn-add-cart"
                    >
                      {product.stockQuantity <= 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button 
              disabled={page === 0} 
              onClick={() => setPage(page - 1)}
              className="page-btn"
            >
              Previous
            </button>
            <span className="page-info">Page {page + 1} of {totalPages}</span>
            <button 
              disabled={page === totalPages - 1} 
              onClick={() => setPage(page + 1)}
              className="page-btn"
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
