import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import "../App.css";
import logoImg from "../assets/tastelocal.avif";

function About() {
  return (
    <div className="page-wrapper">
      <Header />
      <div className="about-container">
        <div className="about-image-section">
          <img
            src={logoImg}
            alt="TasteLocal Logo"
            className="tastelocal-image"
          />
        </div>
      </div>
      <div className="about-text-section">
        <h1>TasteLocal: Discover the heritage flavour.</h1>
        <p>
          TasteLocal is the digital bridge to your neighborhoods best-kept
          culinary secrets. In a world saturated with homogenized chains, we
          bypass the generic to connect passionate food lovers with independent
          restaurants, family-owned cafes, and artisanal producers who define
          the true flavor of a community. We believe that the best food tells a
          story of its origin. TasteLocal isn't just about finding your next
          meal; its about championing regional diversity, supporting local
          economies, and experiencing authenticity on a plate.
        </p>
      </div>
      <Footer />
    </div>
  );
}

export default About;
