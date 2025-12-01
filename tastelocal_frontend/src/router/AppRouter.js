import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import Home from "../pages/Home";
import VendorPortal from "../pages/VendorPortal";
import Login from "../pages/LoginForm";
import NotFound from "../pages/NotFound";
import Profile from "../pages/Profile";
import Restaurants from "../pages/Restaurants";
import ProtectedRoute from "../components/ProtectedRoute";
import UserSignup from "../pages/UserSignup";
import RestaurantDetail from "../pages/RestaurantDetail";
import VendorRegister from "../pages/VendorRegister";
import VendorRoute from "../components/VendorRoute";
import UserPasswordReset from "../components/UserPasswordReset";
import UserRequestPasswordReset from "../components/UserRequestPasswordReset";
import Mybookings from "../pages/Mybookings";
import About from "../pages/About";
import Privacy from "../pages/Privacy";
import Contact from "../pages/Contact";
import Sitemap from "../pages/Sitemap";

function Logout() {
  localStorage.clear();
  return <Navigate to="/login" />;
}


const AppRouter = () => (
  <BrowserRouter>
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/restaurants" element={<Restaurants />} />
      <Route path="/restaurant/:id" element={<RestaurantDetail />} />
      <Route path="/signup" element={<UserSignup />} />
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/sitemap" element={<Sitemap />} />
      <Route path="/forgot-password" element={<UserRequestPasswordReset />} />
      <Route path="/password-reset/:uid/:token" element={<UserPasswordReset />} />          
            
      {/* Protected routes */}
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />      
      <Route path="/vendor/register" element={<ProtectedRoute><VendorRegister /></ProtectedRoute>} />
      <Route path="/mybookings" element={<ProtectedRoute><Mybookings /></ProtectedRoute>} />
      <Route path="/logout" element={<ProtectedRoute><Logout /></ProtectedRoute>} />

      {/* Vendor protected routes */}
      <Route element={<ProtectedRoute><Outlet /></ProtectedRoute>}>     

      <Route element={<VendorRoute />}>
          <Route path="/vendor/portal" element={<VendorPortal />} />
      </Route>
      </Route>

      <Route path="*" element={<NotFound />} />

    </Routes>
  </BrowserRouter>
);

export default AppRouter;