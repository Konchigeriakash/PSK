import React from 'react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3>🪵 Parvati Shankar Cold Pressed Edible Oil Unit</h3>
          <p>
            Traditionally extracted wood-pressed (lakdi ghana) oils. 100% natural, unrefined, chemical-free, and healthy for your family.
          </p>
        </div>
        <div className="footer-section">
          <h4>Our Catalog</h4>
          <ul>
            <li>Groundnut Oil</li>
            <li>Coconut Oil</li>
            <li>Sesame Oil</li>
            <li>Mustard Oil</li>
          </ul>
        </div>
        <div className="footer-section">
          <h4>Contact Us</h4>
          <p>📍 Adur Market Rd, near Q7G2+C7M, Adur, Karnataka 581101</p>
          <p>📞 Phone: <a href="tel:+919663136842" className="footer-link">+91 9663136842</a></p>
          <p>✉️ Email: <a href="mailto:shrisk1975@gmail.com" className="footer-link">shrisk1975@gmail.com</a></p>
          <p>🗺️ Map: <a href="https://www.google.com/maps/search/?api=1&query=Q7G2%2BC7M+Adur+Karnataka" target="_blank" rel="noopener noreferrer" className="footer-link">View Location (Plus Code: Q7G2+C7M)</a></p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Parvati Shankar Cold Pressed Edible Oil Unit. All Rights Reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
