import React, { useState, useEffect, useCallback } from "react";
import api from "../api/api";
import { ACCESS_TOKEN } from "../constants";
import { jwtDecode } from "jwt-decode";
// You might need a star rating component (npm install react-rating-stars-component)
// or just use a simple select dropdown for now.

const VendorReview = ({ vendorId }) => {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [currentUserId, setCurrentUserId] = useState(null);

  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(5);
  const [editingReviewId, setEditingReviewId] = useState(null); 
  const [responseMessage, setResponseMessage] = useState("");

useEffect(() => {
  const token = localStorage.getItem(ACCESS_TOKEN);

  if (token) {
    try {
      const decoded = jwtDecode(token);
      setCurrentUserId(parseInt(decoded.user_id));
    } catch (error) {
      console.error("Invalid token");
    }
  }
}, []);

  const fetchReviews = useCallback(async () => {
    if (!vendorId) return; // Add safety check
    try {
      const response = await api.get(`api/review/${vendorId}/`);
      setReviews(response.data.VendorReviews);
      setAverageRating(response.data.average_rating);
    } catch (error) {
      console.error("Error fetching reviews", error);
    }
  }, [vendorId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResponseMessage("");

    const payload = { rating, review_text: reviewText };

    try {
      if (editingReviewId) {
        await api.patch(`api/review/update/${editingReviewId}/`, payload);
        setResponseMessage("Review updated!");
      } else {
        await api.post(`api/review/create/${vendorId}/`, payload);
        setResponseMessage("Review posted!");
      }

      setReviewText("");
      setRating(5);
      setEditingReviewId(null);
      fetchReviews();
    } catch (error) {
      console.error("Submit error", error);
      if (error.response && error.response.data.detail) {
        setResponseMessage(error.response.data.detail);
      } else {
        setResponseMessage("Failed to save review.");
      }
    }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm("Delete this review?")) return;

    try {
      await api.delete(`api/review/update/${reviewId}/`);
      setResponseMessage("Review deleted.");
      fetchReviews();
    } catch (error) {
      console.error("Delete error", error);
      setResponseMessage("Failed to delete.");
    }
  };

  const handleEditClick = (review) => {
    setEditingReviewId(review.review_id);
    setReviewText(review.review_text);
    setRating(review.rating);
    setResponseMessage("");
  };

  const handleCancelEdit = () => {
    setEditingReviewId(null);
    setReviewText("");
    setRating(5);
    setResponseMessage("");
  };

  const userHasReview = reviews.some((r) => r.user_id === currentUserId);
  
  // console.log("Debug Status:", {
  //   currentUserId,
  //   userHasReview,
  //   editingReviewId,
  //   showForm: !!currentUserId && (!!editingReviewId || !userHasReview),
  // });

  return (
    <div className="vendor-reviews mb-5">
      <h3>Reviews (Avg: {averageRating} / 5)</h3>

      {/* Message Alert */}
      {responseMessage && (
        <div className="alert alert-info">{responseMessage}</div>
      )}

      {/* === REVIEW FORM === */}
      {/* Show form if: User is logged in AND (Editing OR User hasn't reviewed yet) */}
      {currentUserId && (editingReviewId || !userHasReview) && (
        <div className="card mb-4 bg-light">
          <div className="card-body">
            <h5>{editingReviewId ? "Edit Your Review" : "Leave a Review"}</h5>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Rating</label>
                <select
                  className="form-select w-auto"
                  value={rating}
                  onChange={(e) => setRating(parseInt(e.target.value))}
                >
                  <option value="5">5</option>
                  <option value="4">4</option>
                  <option value="3">3</option>
                  <option value="2">2</option>
                  <option value="1">1</option>
                </select>
              </div>
              <div className="mb-3">
                <textarea
                  className="form-control"
                  rows="3"
                  placeholder="Share your experience..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary me-2">
                {editingReviewId ? "Update Review" : "Post Review"}
              </button>
              {editingReviewId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              )}
            </form>
          </div>
        </div>
      )}

      {/* === REVIEWS LIST === */}
      <div className="list-group">
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <div key={review.review_id} className="list-group-item">
              <div className="d-flex w-100 justify-content-between">
                <h5 className="mb-1">
                  {review.user}{" "}
                  <small className="text-warning">
                    {"★".repeat(review.rating)}
                  </small>
                </h5>
                <small className="text-muted">{review.review_date}</small>
              </div>
              <p className="mb-1">{review.review_text}</p>

              {/* Show Edit/Delete ONLY if it belongs to current user */}
              {currentUserId === review.user_id && (
                <div className="mt-2">
                  <button
                    className="btn btn-sm btn-outline-secondary me-2"
                    onClick={() => handleEditClick(review)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDelete(review.review_id)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          <p className="text-muted">No reviews yet. Be the first!</p>
        )}
      </div>
    </div>
  );
};

export default VendorReview;
