import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../static/styles/Header.css";
import { ACCESS_TOKEN } from "../constants";
import api from "../api/api";
import logoImg from "../assets/tastelocal.avif";

function Header() {
  const [user, setUser] = useState(null);
  // Stops me from seeing 'logout' button once token expired
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem(ACCESS_TOKEN)
  );

  useEffect(() => {
    if (isLoggedIn) {
      api
        .get("api/user/")
        .then((response) => {
          setUser(response.data);
        })
        .catch((error) => {
          console.log("Token invalid or expired", error);
          // 1. Remove the bad token
          localStorage.removeItem(ACCESS_TOKEN);
          // 2. Update state so UI switches to "Login" immediately
          setIsLoggedIn(false);
          setUser(null);
        });
    }
  }, [isLoggedIn]); 

  return (
    <header className="header">
      <div className="logo">
        <Link to="/">
          <img src={logoImg} alt="TasteLocal Logo" className="logo-image" />
        </Link>
      </div>
      <nav className="nav-menu">
        <Link to="/restaurants">Explore Restaurants</Link>

        {isLoggedIn && (
          <>
            <Link to="/profile">
              {user ? `${user.username} Profile` : "Profile"}
            </Link>
            <Link to="/mybookings">MyBookings</Link>
            <Link to="/vendor/portal">Business</Link>
          </>
        )}
        {isLoggedIn ? (
          <Link to="/logout">Logout</Link>
        ) : (
          <Link to="/login">SignUp/Login</Link>
        )}
      </nav>
    </header>
  );
}

export default Header;
