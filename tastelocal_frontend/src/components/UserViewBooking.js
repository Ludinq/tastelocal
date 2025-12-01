import React, { useState, useEffect } from "react";
import api from "../api/api";
import { Link } from "react-router-dom";

const UserViewBooking = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      // Ensure you have this endpoint on your backend to filter by request.user
      const res = await api.get("api/booking/user/");
      setBookings(res.data);
    } catch (error) {
      console.error("Error fetching your bookings", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  if (loading)
    return <div className="container mt-5">Loading your bookings...</div>;

  return (
    <div className="container page-content-spacer">
      <h2 className="mb-4">My Bookings</h2>

      {bookings.length === 0 ? (
        <div className="alert alert-info">
          You haven't made any bookings yet.{" "}
          <Link to="/">Explore vendors!</Link>
        </div>
      ) : (
        <div className="table-responsive shadow-sm rounded">
          <table className="table table-hover mb-0 align-middle">
            <thead className="table-light">
              <tr>
                <th>Vendor</th>
                <th>Date & Time</th>
                <th>Pax</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.booking_id}>
                  {/* Link to the vendor detail page for convenience */}
                  <td>
                    <Link
                      to={`/vendor/${b.vendor_id}`}
                      className="text-decoration-none fw-bold text-dark"
                    >
                      {b.vendor_name}
                    </Link>
                  </td>
                  <td>
                    {new Date(b.booking_timeslot).toLocaleDateString()} <br />
                    <small className="text-muted">
                      {new Date(b.booking_timeslot).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </small>
                  </td>
                  <td>{b.booking_pax}</td>
                  <td>
                    <span
                      className={`badge rounded-pill ${
                        b.booking_status === "Confirmed"
                          ? "bg-success"
                          : b.booking_status === "Cancelled"
                          ? "bg-secondary"
                          : "bg-warning text-dark"
                      }`}
                    >
                      {b.booking_status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UserViewBooking;
