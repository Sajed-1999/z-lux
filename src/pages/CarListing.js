import React, { useEffect, useState } from "react";
import { Container, Row, Col } from "reactstrap";
import Helmet from "../components/Helmet/Helmet";
import CommonSection from "../components/UI/CommonSection";
import CarItem from "../components/UI/CarItem";

const CarListing = () => {
  const [cars, setCars] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCars = async () => {
      try {
        setErr("");
        setLoading(true);

        const res = await fetch("http://localhost:5000/api/cars");
        const data = await res.json();

        if (!res.ok) {
          setErr(data.message || "Failed to load cars");
          setCars([]);
          return;
        }

        setCars(data);
      } catch (e) {
        console.error(e);
        setErr("Server error while loading cars");
      } finally {
        setLoading(false);
      }
    };

    loadCars();
  }, []);

  return (
    <Helmet title="Cars">
      <CommonSection title="Car Listing" />

      <section>
        <Container>
          <Row>
            <Col lg="12" className="mb-4">
              {loading && <p>Loading cars...</p>}
              {err && <p style={{ color: "red" }}>{err}</p>}
            </Col>

            {!loading && !err && cars.length === 0 && (
              <Col lg="12">
                <p>No cars found in database.</p>
              </Col>
            )}

            {cars.map((item) => (
              <CarItem item={item} key={item.id} />
            ))}
          </Row>
        </Container>
      </section>
    </Helmet>
  );
};

export default CarListing;
