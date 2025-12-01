// Footer.js
import React from "react";
import "../static/styles/Footer.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "react-router-dom";
import {
  faFacebook,
  faTwitter,
  faInstagram,
  faLinkedin,
} from "@fortawesome/free-brands-svg-icons";


const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="col">
          <p className="footer-text">
            <div className="row">
              <Link to="/about" className="clean-link">About</Link>
            </div>
            <div className="row">
              <Link to="/contact" className="clean-link">Contact Us</Link>
            </div>
            <div className="row">
              <Link to="/privacy" className="clean-link">Privacy Policy</Link>
            </div>
            <div className="row">
              <Link to="/sitemap" className="clean-link">Sitemap</Link>
            </div>
            </p>
        </div>
        <div className="col">
          <p className="footer-text">
            © {new Date().getFullYear()} TASTELOCAL. All Rights Reserved.
          </p>
        </div>
        <div className="col">
          <div className="footer-icons">
            {/* Social Media Icons */}
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-icon"
            >
              <FontAwesomeIcon icon={faFacebook} size="2x" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-icon"
            >
              <FontAwesomeIcon icon={faTwitter} size="2x" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-icon"
            >
              <FontAwesomeIcon icon={faInstagram} size="2x" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-icon"
            >
              <FontAwesomeIcon icon={faLinkedin} size="2x" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
