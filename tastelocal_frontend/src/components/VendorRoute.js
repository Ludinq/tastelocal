import { Navigate, Outlet } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { ACCESS_TOKEN } from "../constants";

const VendorRoute = () => {
  const token = localStorage.getItem(ACCESS_TOKEN);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const decoded = jwtDecode(token);

    if (decoded.account_type === "vendor") {
      return <Outlet />;
    } else {
      // If logged in but not a vendor, redirect to register
      return <Navigate to="/vendor/register" replace />;
    }
  } catch (error) {
    // If token is invalid, redirect to login
    return <Navigate to="/login" replace />;
  }
};

export default VendorRoute;
