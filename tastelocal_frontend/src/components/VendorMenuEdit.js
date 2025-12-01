import React, { useState, useEffect } from "react";
import api from "../api/api";


const VendorMenuEdit = () => {
  const [formData, setFormData] = useState({
    item_name: "",
    item_price: "",
    item_image: null,
  });
  const [currentImageUrl, setCurrentImageUrl] = useState(null);
  const [responseMessage, setResponseMessage] = useState("");
  const [menuItems, setMenuItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await api.get(`api/menu/me/`);
        setMenuItems(response.data.MenuItem || []);
      } catch (error) {
        console.error("Failed to load menu", error);
        setResponseMessage("Error loading menu items.");
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleNewItemClick = () => {
    setEditingItem(null);
    setIsAdding(true);
    setFormData({ item_name: "", item_price: "", item_image: null });
    setCurrentImageUrl(null);
    setResponseMessage("");
  };

  const handleEditClick = (item) => {
    setEditingItem(item.item_id);
    setFormData({
      item_name: item.item_name,
      item_price: item.item_price,
      item_image: null,
    });
    setCurrentImageUrl(item.item_image);
    setResponseMessage("");
  };

  const handleCancel = () => {
    setEditingItem(null);
    setIsAdding(false);
    setFormData({ item_name: "", item_price: "", item_image: null });
    setCurrentImageUrl(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFormData({ ...formData, item_image: e.target.files[0] });
      setCurrentImageUrl(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // STOP page reload
    setIsLoading(true);
    setResponseMessage("");

    // Create FormData object for file upload
    const dataToSend = new FormData();
    dataToSend.append("item_name", formData.item_name);
    dataToSend.append("item_price", formData.item_price);

    if (formData.item_image) {
      dataToSend.append("item_image", formData.item_image);
    }

    try {
      let endpoint;
      let method;

      if (editingItem) {
        endpoint = `api/menu/update/${editingItem}/`;
        method = api.patch;
      } else if (isAdding) {
        endpoint = `api/menu/create/`;
        method = api.post;

        if (!formData.item_image) {
          setResponseMessage("Error: Image is required for new menu items.");
          setIsLoading(false);
          return;
        }
      } else {
        setIsLoading(false);
        return;
      }

      await method(endpoint, dataToSend, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setResponseMessage(
        `Item ${editingItem ? "updated" : "added"} successfully!`
      );

      const refreshRes = await api.get(`api/menu/me/`);
      setMenuItems(refreshRes.data.MenuItem || []);

      handleCancel();
    } catch (error) {
      console.error(
        "Submission Error:",
        error.response ? error.response.data : error.message
      );

      let errorMsg = "Failed to save item.";
      if (error.response && error.response.data) {
        const data = error.response.data;
        if (data.vendor) {
          errorMsg = `Error: Vendor link missing.`;
        } else {

          const firstFieldError = Object.values(data).flat()[0];
          errorMsg = `Error: ${
            firstFieldError || "Unknown validation failure."
          }`;
        }
      }
      setResponseMessage(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) return <div className="container mt-5">Loading...</div>;

  const menuForm = (
    <div className="card-body bg-light">
      <h4>{editingItem ? "Edit Item" : "Add New Item"}</h4>
      <form onSubmit={handleSubmit}>
        {/* Image Preview & Input */}
        <div className="mb-3 text-center">
          {currentImageUrl && (
            <img
              src={currentImageUrl}
              alt="Preview"
              style={{
                height: "100px",
                objectFit: "cover",
                marginBottom: "10px",
              }}
            />
          )}
          <label className="form-label">
            {currentImageUrl ? "Change Image" : "Upload Image"}
          </label>
          <input
            type="file"
            className="form-control"
            onChange={handleFileChange}
            required={isAdding && !currentImageUrl}
          />
        </div>

        {/* Item Name Input */}
        <div className="mb-3">
          <label className="form-label">Item Name</label>
          <input
            type="text"
            className="form-control"
            name="item_name"
            value={formData.item_name}
            onChange={handleChange}
            required
          />
        </div>

        {/* Item Price Input */}
        <div className="mb-3">
          <label className="form-label">Price</label>
          <input
            type="number"
            step="0.01" // Allows decimal prices
            className="form-control"
            name="item_price"
            value={formData.item_price}
            onChange={handleChange}
            required
          />
        </div>

        {/* Buttons */}
        <div className="d-flex gap-2">
          <button
            type="submit"
            className="btn btn-success flex-grow-1"
            disabled={isLoading}
          >
            {isLoading ? (editingItem ? "Updating..." : "Adding...") : "Save"}
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="btn btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );

  return (
    <div className="container mt-5 menu-edit-form">
      <h3 className="mb-3">Manage Menu</h3>

      {responseMessage && (
        <div
          className={`alert ${
            responseMessage.includes("Error") ? "alert-danger" : "alert-success"
          }`}
        >
          {responseMessage}
        </div>
      )}

      {/* ADD MENU ITEM BUTTON */}
      <button
        onClick={handleNewItemClick}
        className="btn btn-primary mb-4"
        disabled={editingItem !== null || isAdding} 
      >
        Add Menu Item
      </button>

      {isAdding && <div className="card shadow-lg mb-4">{menuForm}</div>}

      {/* List/Edit View */}
      <div className="row">
        {menuItems && menuItems.length > 0
          ? menuItems.map((item) => (
              <div key={item.item_id} className="col-md-6 mb-4">
                <div className="card h-100 shadow-sm">
                  {editingItem === item.item_id ? (
                    // Render Edit Form inside the card
                    menuForm
                  ) : (
                    <>
                      {item.item_image ? (
                        <img
                          src={item.item_image}
                          alt={item.item_name}
                          className="card-img-top"
                          style={{ objectFit: "cover", height: "200px" }}
                        />
                      ) : (
                        <div className="bg-light text-center py-5">
                          No Image
                        </div>
                      )}

                      <div className="card-body">
                        <h5 className="card-title">{item.item_name}</h5>
                        <h6 className="card-subtitle mb-2 text-muted">
                          ${item.item_price}
                        </h6>

                        <button
                          onClick={() => handleEditClick(item)}
                          className="btn btn-primary w-100 mt-3"
                          disabled={isAdding} // Disable edit button while adding a new item
                        >
                          Edit Item
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))
          : 
            !isAdding && (
              <div className="text-center py-4 col-12">
                <p>
                  You have no menu items. Click "Add New Menu Item" above to get
                  started!
                </p>
              </div>
            )}
      </div>
    </div>
  );
};

export default VendorMenuEdit;