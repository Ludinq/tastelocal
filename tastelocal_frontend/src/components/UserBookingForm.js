import React, { useState, useEffect } from "react";
import api from "../api/api";

const UserBookingForm = ({ vendorId, vendor }) => {

  const [pax, setPax] = useState(2);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Convert JS Day (0=Sun) to Backend Day (0=Mon)
  const getBackendDayIndex = (jsDate) => {
    const day = jsDate.getDay(); // 0 (Sun) to 6 (Sat)
    // Convert to: 0 (Mon) ... 6 (Sun)
    return day === 0 ? 6 : day - 1;
  };
   
  // console.log("DEBUG VENDOR:", vendor);

   useEffect(() => {     
     if (!date || !vendor || !vendor.vendor_hours) {
       setAvailableSlots([]);
       return;
     }

     // Fix Date Parsing
     const selectedDateObj = new Date(date.replace(/-/g, "/"));
     const dayIndex = getBackendDayIndex(selectedDateObj);

     // Find hours for the day
     const hoursForDay = vendor.vendor_hours.find(
       (h) => h.day_of_week === dayIndex
     );

     // Safety Check (Closed?)
     if (!hoursForDay || !hoursForDay.open_time || !hoursForDay.close_time) {
       setAvailableSlots([]);
       return;
     }

     // Parse Open/Close Times
     const [openHour, openMin] = hoursForDay.open_time.split(":").map(Number);
     const [closeHour, closeMin] = hoursForDay.close_time
       .split(":")
       .map(Number);

     const now = new Date();
     const isToday =
       selectedDateObj.getFullYear() === now.getFullYear() &&
       selectedDateObj.getMonth() === now.getMonth() &&
       selectedDateObj.getDate() === now.getDate();

     const currentHour = now.getHours();
     const currentMin = now.getMinutes();

     const slots = [];

     for (let h = openHour; h <= closeHour; h++) {
       for (let m = 0; m < 60; m += 30) {
         // A. Skip slots before opening time
         if (h === openHour && m < openMin) continue;

         // B. Skip slots after closing time
         if (h > closeHour || (h === closeHour && m >= closeMin)) continue;

         // If Today, skip slots in the past
         if (isToday) {
           // If the hour is past (e.g., currently 10am, slot is 9am)
           if (h < currentHour) continue;

           // If hour is same, but minute is past (e.g., currently 10:15, slot is 10:00)
           if (h === currentHour && m < currentMin) continue;
         }

         const timeString = `${h.toString().padStart(2, "0")}:${m
           .toString()
           .padStart(2, "0")}`;
         slots.push(timeString);
       }
     }
     setAvailableSlots(slots);
   }, [date, vendor]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const combinedDateTime = `${date}T${time}`;

    try {
      await api.post(`api/booking/create/${vendorId}/`, {
        booking_pax: pax,
        booking_timeslot: combinedDateTime,
      });
      setMessage("Success! Booking request sent.");
      setDate("");
      setTime("");
    } catch (error) {
      console.error(error);
      setMessage("Failed to make booking.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card shadow-sm p-4 bg-light">
      <h4 className="mb-3">Make a Reservation</h4>
      {message && (
        <div
          className={`alert ${
            message.toLowerCase().includes("success")
              ? "alert-success"
              : "alert-danger"
          }`}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Number of Guests</label>
          <input
            type="number"
            min="1"
            className="form-control"
            value={pax}
            onChange={(e) => setPax(e.target.value)}
            required
          />
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-control"
              value={date}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">Time</label>
            <select
              className="form-select"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
              disabled={availableSlots.length === 0} // Disable if closed
            >
              <option value="">
                {availableSlots.length > 0
                  ? "Select a time"
                  : "Closed on this date"}
              </option>

              {availableSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary w-100"
          disabled={loading || availableSlots.length === 0}
        >
          {loading ? "Processing..." : "Request Booking"}
        </button>
      </form>
    </div>
  );
};

export default UserBookingForm;
