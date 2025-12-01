import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import "../App.css";

function VendorLists() {
  const [cuisineOptions, setCuisineOptions] = useState([]);
  const [dietaryOptions, setDietaryOptions] = useState([]);
  const [regionOptions, setRegionOptions] = useState([]);
  const [allVendors, setAllVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    cuisine_id: "",
    diet_id: "",
    region_id: "",
    search: "",
  });

  const [expanded, setExpanded] = useState({
    region: true, // true so they are open by default 
    cuisine: true,
    diet: true,
  });

  const toggleSection = (section) => {
    setExpanded((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // Fetch Filters
  useEffect(() => {
    api
      .get("api/filters/")
      .then((response) => {
        setCuisineOptions(response.data.cuisines);
        setDietaryOptions(response.data.diets);
        setRegionOptions(response.data.regions);
      })
      .catch((error) => console.error("Error fetching filters:", error));
  }, []);

  // Fetch Vendors
  const fetchVendors = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.cuisine_id) params.append("cuisine_id", filters.cuisine_id);
    if (filters.diet_id) params.append("diet_id", filters.diet_id);
    if (filters.region_id) params.append("region_id", filters.region_id);
    if (filters.search) params.append("search", filters.search);

    api
      .get(`api/allvendors/?${params.toString()}`)
      .then((response) => {
        setAllVendors(response.data.AllVendors);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching vendors:", error);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchVendors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterChange = (type, id) => {
    setFilters((prev) => ({
      ...prev,
      [type]: prev[type] === id ? "" : id,
    }));
  };

  return (
    <section className="All-Restaurants page-content-spacer">
      <div className="container">
        <div className="row">
          {/* === LEFT COLUMN: FILTERS === */}
          <div className="col-md-3 left-filter-col">
            {/* Search Bar */}
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Search restaurants..."
                value={filters.search}
                onChange={(e) =>
                  setFilters({ ...filters, search: e.target.value })
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") fetchVendors();
                }}
              />
            </div>

            <div className="filter-sidebar p-3 border rounded bg-light mb-4">
              <h2 className="mb-3 h4">Filters</h2>

              {/* === REGION FILTER === */}
              <div className="mb-3 border-bottom pb-2">
                {/* FIX: The onClick is now on the container so clicking text works */}
                <div
                  className="d-flex justify-content-between align-items-center"
                  onClick={() => toggleSection("region")}
                  style={{ cursor: "pointer" }}
                >
                  <h6 className="fw-bold mb-0">Region</h6>
                  <span>{expanded.region ? "▼" : "▶"}</span>
                </div>

                {expanded.region && (
                  <div className="mt-2">
                    {regionOptions.map((region) => (
                      <div className="form-check" key={region.region_id}>
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`region-${region.region_id}`}
                          checked={filters.region_id === region.region_id}
                          onChange={() =>
                            handleFilterChange("region_id", region.region_id)
                          }
                        />
                        <label
                          className="form-check-label"
                          htmlFor={`region-${region.region_id}`}
                        >
                          {region.region_name}
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* === CUISINE FILTER === */}
              <div className="mb-3 border-bottom pb-2">
                <div
                  className="d-flex justify-content-between align-items-center"
                  onClick={() => toggleSection("cuisine")}
                  style={{ cursor: "pointer" }}
                >
                  <h6 className="fw-bold mb-0">Cuisine</h6>
                  <span>{expanded.cuisine ? "▼" : "▶"}</span>
                </div>

                {expanded.cuisine && (
                  <div className="mt-2">
                    {cuisineOptions.map((cuisine) => (
                      <div className="form-check" key={cuisine.cuisine_id}>
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`cuisine-${cuisine.cuisine_id}`}
                          checked={filters.cuisine_id === cuisine.cuisine_id}
                          onChange={() =>
                            handleFilterChange("cuisine_id", cuisine.cuisine_id)
                          }
                        />
                        <label
                          className="form-check-label"
                          htmlFor={`cuisine-${cuisine.cuisine_id}`}
                        >
                          {cuisine.cuisine_name}
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* === DIETARY FILTER === */}
              <div className="mb-4">
                <div
                  className="d-flex justify-content-between align-items-center"
                  onClick={() => toggleSection("diet")}
                  style={{ cursor: "pointer" }}
                >
                  <h6 className="fw-bold mb-0">Dietary Preference</h6>
                  <span>{expanded.diet ? "▼" : "▶"}</span>
                </div>

                {expanded.diet && (
                  <div className="mt-2">
                    {dietaryOptions.map((diet) => (
                      <div className="form-check" key={diet.diet_id}>
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`diet-${diet.diet_id}`}
                          checked={filters.diet_id === diet.diet_id}
                          onChange={() =>
                            handleFilterChange("diet_id", diet.diet_id)
                          }
                        />
                        <label
                          className="form-check-label"
                          htmlFor={`diet-${diet.id}`}
                        >
                          {diet.diet_name}
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button className="btn btn-dark w-100" onClick={fetchVendors}>
                Apply Filters
              </button>
            </div>
          </div>

          {/* === RIGHT COLUMN: PRODUCT LIST === */}
          <div className="col-md-9 pt-5">
            <h1 className="section-title mb-4">Restaurants</h1>

            {loading ? (
              <p>Loading vendors...</p>
            ) : (
              <div className="row">
                {allVendors.length > 0 ? (
                  allVendors.map((vendor) => (
                    <div className="col-12 mb-3" key={vendor.vendor_id}>
                      <div className="card shadow-sm border-0">
                        <div className="card-body d-flex align-items-center">
                          {/* Image */}
                          <div className="product-image-container me-4">
                            <img
                              src={vendor.vendor_image}
                              alt={vendor.vendor_name}
                              className="product-image rounded"
                              style={{
                                width: "160px",
                                height: "140px",
                                objectFit: "cover",
                              }}
                            />
                          </div>

                          {/* Details */}
                          <div className="product-details flex-grow-1">
                            <div className="d-flex justify-content-between">
                              <h5 className="fw-bold mb-1">
                                <Link to={`/restaurant/${vendor.vendor_id}`}>
                                  {vendor.vendor_name}
                                </Link>
                              </h5>
                            </div>

                            <p className="text-muted mb-2 small">
                              {[
                                ...vendor.vendor_cuisine_preferences.map(
                                  (c) => c.cuisine_name // Ensure backend sends 'name' or 'cuisine_name'
                                ),
                                ...vendor.vendor_dietary_preferences.map(
                                  (d) => d.diet_name
                                ),
                              ].join(" • ")}
                            </p>

                            <p className="mb-2 text-truncate">
                              <small className="text-muted">
                                {vendor.region_name}
                              </small>
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-12">
                    <div className="alert alert-warning">
                      No vendors found matching your filters.
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default VendorLists;
