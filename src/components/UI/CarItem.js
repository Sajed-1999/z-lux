import React from "react";
import { Col } from "reactstrap";
import { Link } from "react-router-dom";
import "../../styles/car-item.css";

const CarItem = (props) => {
  const { item } = props;

  // Support DB cars + old static cars
  const title =
    item.carName || `${item.brand || ""} ${item.model || ""}`.trim();
  const price = item.price || item.price_per_day;

  const imgSrc = item.image_url
    ? `http://localhost:5000${item.image_url}`
    : item.imgUrl;

  // If your CarDetails uses slug from static data, DB cars won't have it.
  // For now we link DB cars to /cars/<id> if you want (we'll update route later)
  const detailsLink = item.slug ? `/cars/${item.slug}` : `/cars/${item.id}`;

  return (
    <Col lg="4" md="4" sm="6" className="mb-5">
      <div className="car__item">
        <div className="car__img">
          <img src={imgSrc} alt={title} className="w-100" />
        </div>

        <div className="car__item-content mt-4">
          <h4 className="section__title text-center">{title}</h4>

          <h6 className="rent__price text-center mt-">
            ${price}
            <span>/ Day</span>
          </h6>

          <div className="car__item-info d-flex align-items-center justify-content-between mt-3 mb-4">
            {/* Keep these icons/labels if your design has them.
                If DB doesn't include these fields, we show placeholders. */}
            <span className=" d-flex align-items-center gap-1">
              <i className="ri-car-line"></i> {item.model || "Model"}
            </span>

            <span className=" d-flex align-items-center gap-1">
              <i className="ri-settings-2-line"></i>{" "}
              {item.transmission ||
                (typeof item.automatic === "boolean"
                  ? item.automatic
                    ? "Automatic"
                    : "Manual"
                  : item.automatic) ||
                "N/A"}
            </span>

            <span className=" d-flex align-items-center gap-1">
              <i className="ri-timer-flash-line"></i>{" "}
              {item.fuel_kmpl !== null &&
              item.fuel_kmpl !== undefined &&
              item.fuel_kmpl !== ""
                ? `${item.fuel_kmpl}kmpl`
                : item.speed || "N/A"}
            </span>
          </div>

          <button className="w-50 car__item-btn car__btn-rent">
            <Link to={detailsLink}>Rent</Link>
          </button>

          <button className="w-50 car__item-btn car__btn-details">
            <Link to={detailsLink}>Details</Link>
          </button>
        </div>
      </div>
    </Col>
  );
};

export default CarItem;
