import React, { useEffect, useState } from "react";
import { Container, Row, Col } from "reactstrap";
import Helmet from "../components/Helmet/Helmet";
import { useParams } from "react-router-dom";
import BookingForm from "../components/UI/BookingForm";
import PaymentMethod from "../components/UI/PaymentMethod";

const CarDetails = () => {
  const { slug } = useParams(); // we use it as car ID from DB
  const [car, setCar] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("card");


  useEffect(() => {
    window.scrollTo(0, 0);

    const load = async () => {
      try {
        setErr("");
        setLoading(true);

        const res = await fetch(`http://localhost:5000/api/cars/${slug}`);
        const data = await res.json();

        if (!res.ok) {
          setErr(data.message || "Car not found");
          setCar(null);
          return;
        }

        setCar(data);
      } catch (e) {
        console.error(e);
        setErr("Server error loading car details");
        setCar(null);
      } finally {
        setLoading(false);
      }
    };

    if (slug) load();
  }, [slug]);

  if (loading) {
    return (
      <Helmet title="Car Details">
        <section>
          <Container>
            <p>Loading...</p>
          </Container>
        </section>
      </Helmet>
    );
  }

  if (err || !car) {
    return (
      <Helmet title="Car Details">
        <section>
          <Container>
            <p style={{ color: "red" }}>{err || "Not found"}</p>
          </Container>
        </section>
      </Helmet>
    );
  }

  const title = `${car.brand || ""} ${car.model || ""}`.trim() || car.carName || "Car";
  const price = car.price_per_day ?? car.price ?? 0;

  // if backend returns "/uploads/xxx.jpg"
  const imgSrc = car.image_url
    ? `http://localhost:5000${car.image_url}`
    : car.imgUrl;

  return (
    <Helmet title={title}>
      <section>
        <Container>
          <Row>
            <Col lg="6">
              <img src={imgSrc} alt={title} className="w-100" />
            </Col>

            <Col lg="6">
              <div className="car__info">
                <h2 className="section__title">{title}</h2>

                <div className="d-flex align-items-center gap-5 mb-4 mt-3">
                  <h6 className="rent__price fw-bold fs-4">${price}.00 / Day</h6>
                </div>

                <p className="section__description">{car.description || "No description."}</p>

                <div className="d-flex align-items-center mt-3" style={{ columnGap: "4rem" }}>
                  <span className="d-flex align-items-center gap-1 section__description">
                    <i className="ri-roadster-line" style={{ color: "#f9a826" }}></i>{" "}
                    {car.model || "N/A"}
                  </span>

                  <span className="d-flex align-items-center gap-1 section__description">
                    <i className="ri-settings-2-line" style={{ color: "#f9a826" }}></i>{" "}
                    {car.transmission || (car.automatic ? "Automatic" : "Manual")}
                  </span>

                  <span className="d-flex align-items-center gap-1 section__description">
                    <i className="ri-timer-flash-line" style={{ color: "#f9a826" }}></i>{" "}
                    {car.fuel_kmpl ? `${car.fuel_kmpl} kmpl` : car.speed || "N/A"}
                  </span>
                </div>
              </div>
            </Col>

            <Col lg="7" className="mt-5">
              <BookingForm carId={car.id} paymentMethod={paymentMethod} />
            </Col>

            <Col lg="5" className="payment__info mt-5">
              <PaymentMethod value={paymentMethod} onChange={setPaymentMethod} />
            </Col>
          </Row>
        </Container>
      </section>
    </Helmet>
  );
};

export default CarDetails;
