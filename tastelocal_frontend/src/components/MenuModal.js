import React from "react";
import "../static/styles/Modal.css";

function MenuModal({ show, handleClose, vendorName, menuItems }) {
  //If show is false, render null
  if (!show) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1" role= "dialog" style={{backgroundColor: "rgba(0, 0, 0, 0.5)"}}>
      <div className="modal-dialog modal-lg" role="document">
        <div className="modal-content">
          {/* Header */}
          <div className="modal-header">
            <h5 className="modal-title">{vendorName} - Menu</h5>
            <button type="button" className="btn-close" onClick={handleClose} aria-label="Close"></button>
              </div>
              {/* Body */}
              <div className="modal-body">
                {/* check if there are items */}
                {menuItems && menuItems.length > 0 ? (
                <div className="row">
                 {/* loop menu item */}
                  {menuItems.map((menuItems) => (
                    <div key={menuItems.id || menuItems.item_name} className="col-md-6 mb-4">
                    <div className="card h-100 shadow-sm">

                {menuItems.item_image ? (
            <img
              src={menuItems.item_image}
              alt={menuItems.item_name}
              className="card-img-top"
              style={{ objectFit: "cover", height: "200px" }}
            />
            ) : (
                        <div className="bg-light text-center py-5">No Image</div>
          )}
            <div className="card-body">
            <h5 className="card-item_name">{menuItems.item_name}</h5>
            <h5 className="card-item_price">${menuItems.item_price}</h5>            
                </div>
                </div>
                </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <p>No menu items available for this vendor.</p>
              </div>
            )}
          </div>

                {/* Footer */}
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={handleClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );




}

export default MenuModal;