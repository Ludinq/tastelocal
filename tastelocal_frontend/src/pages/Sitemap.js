import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";


function Sitemap() {
  return (    
      <div className="page-wrapper">
        <Header />
        <main className="sitemap-container page-content-spacer">
        <div className="sitemap-header">
          <h1>Sitemap</h1>
          <p>Navigate through TasteLocal</p>
        </div>
        <div className="sitemap-grid">
          {/* Section 1: General Information */}
          <div className="sitemap-column">
            <h3>TasteLocal</h3>
            <ul className="sitemap-list">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
            </ul>
            </div>
          </div>
          </main>
          <Footer />
        </div> 

  );
}

export default Sitemap;
