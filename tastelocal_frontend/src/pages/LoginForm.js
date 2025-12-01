import Login from "../components/Login";
import Header from "../components/Header";
import { Link } from "react-router-dom";

function LoginForm() {
  return (
  <div>
    <Header />
    <Login route="/api/token/" method="login" />

    <div className="text-center mt-3">
        <p>Don't have an account?</p>
        <Link to="/signup" className="btn btn-outline-secondary">
            Signup
        </Link>
    </div>
  </div>
  );
}

export default LoginForm;
