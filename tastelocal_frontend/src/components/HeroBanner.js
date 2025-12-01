import React from "react";
import "../App.css";
import { Link } from "react-router-dom";

function HeroBanner() {
  return (
    <div className="hero-banner">
      <h1>TasteLocal</h1>
      <p>"Discover the heritage flavour"</p>
      <button>
        <Link to="/about" className="clean-link">
          Learn More
        </Link>        
      </button>
    </div>
  );
}

export default HeroBanner;
