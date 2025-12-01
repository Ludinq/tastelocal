import { useState } from "react";
import api from "../api/api";
import { Link } from "react-router-dom";

function UserRequestPasswordReset() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // This calls the Django view that sends the email
      await api.post("api/request-reset-email/", { email });
      setMessage("If an account exists, an email has been sent.");
    } catch (error) {
      setMessage("Error sending email. Please try again.");
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: "400px" }}>
      <h3>Reset Password</h3>
      <p className="text-muted">Enter your email to receive a reset link.</p>

      {message && <div className="alert alert-info">{message}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <input
            type="email"
            className="form-control"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary w-100">
          Send Link
        </button>
      </form>
      <div className="mt-3">
        <Link to="/login" className="text-decoration-none">
          Back
        </Link>
      </div>
    </div>
  );
}

export default UserRequestPasswordReset;
