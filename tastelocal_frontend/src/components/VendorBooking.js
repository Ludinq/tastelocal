import React, { useState, useEffect } from "react";
import api from "../api/api";

const VendorBooking = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const res = await api.get("api/vendor/bookings/");
      setBookings(res.data);
    } catch (error) {
      console.error("Error fetching bookings", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleStatusUpdate = async (bookingId, newStatus) => {
    try {
      await api.patch(`api/booking/status/${bookingId}/`, {
        booking_status: newStatus,
      });      
      fetchBookings();
    } catch (error) {
      alert("Failed to update status");
    }
  };

  if (loading) return <p>Loading bookings...</p>;

  return (
    <div className="container mt-4">
      <h3>Manage Bookings</h3>
      {bookings.length === 0 ? (
        <p className="text-muted">No bookings found.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover border">
            <thead className="table-light">
              <tr>
                <th>Customer</th>
                <th>Date / Time</th>
                <th>Pax</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.booking_id}>
                  <td>{b.username}</td>                  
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
                      className={`badge ${
                        b.booking_status === "Confirmed"
                          ? "bg-success"
                          : b.booking_status === "Cancelled"
                          ? "bg-danger"
                          : "bg-warning text-dark"
                      }`}
                    >
                      {b.booking_status}
                    </span>
                  </td>
                  <td>
                    {b.booking_status === "Pending" && (
                      <div className="btn-group btn-group-sm">
                        <button
                          className="btn btn-outline-success"
                          onClick={() =>
                            handleStatusUpdate(b.booking_id, "Confirmed")
                          }
                        >
                          Confirm
                        </button>
                        <button
                          className="btn btn-outline-danger"
                          onClick={() =>
                            handleStatusUpdate(b.booking_id, "Cancelled")
                          }
                        >
                          Reject
                        </button>
                      </div>
                    )}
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

export default VendorBooking;
