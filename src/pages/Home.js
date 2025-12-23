import React, { useEffect, useState } from "react";
import { Container, Row, Col } from "reactstrap";

import HeroSlider from "../components/UI/HeroSlider";
import Helmet from "../components/Helmet/Helmet";

import AboutSection from "../components/UI/AboutSection";
import ServicesList from "../components/UI/ServicesList";

import CarItem from "../components/UI/CarItem";
import BecomeDriverSection from "../components/UI/BecomeDriverSection";
import Testimonial from "../components/UI/Testimonial";
import BlogList from "../components/UI/BlogList";

const Home = () => {
  const [cars, setCars] = useState([]);
  const [loadingCars, setLoadingCars] = useState(true);
  const [errCars, setErrCars] = useState("");

  useEffect(() => {
    const loadCars = async () => {
      try {
        setErrCars("");
        setLoadingCars(true);

        const res = await fetch("http://localhost:5000/api/cars");
        const data = await res.json();

        if (!res.ok) {
          setErrCars(data.message || "Failed to load cars");
          setCars([]);
          return;
        }

        // show only available cars + max 6 on home
        const onlyAvailable = (data || []).filter(
          (c) => c.available === 1 || c.available === true
        );

        setCars(onlyAvailable.slice(0, 6));
      } catch (e) {
        console.error(e);
        setErrCars("Server error while loading cars");
        setCars([]);
      } finally {
        setLoadingCars(false);
      }
    };

    loadCars();
  }, []);

  return (
    <Helmet title="Home">
      {/* ============= hero section =========== */}
      <section className="p-0 hero__slider-section">
        <HeroSlider />
      </section>

      {/* =========== about section ================ */}
      <AboutSection />

      {/* ========== services section ============ */}
      <section>
        <Container>
          <Row>
            <Col lg="12" className="mb-5 text-center">
              <h6 className="section__subtitle">See our</h6>
              <h2 className="section__title">Popular Services</h2>
            </Col>

            <ServicesList />
          </Row>
        </Container>
      </section>

      {/* =========== car offer section ============= */}
      <section>
        <Container>
          <Row>
            <Col lg="12" className="text-center mb-5">
              <h6 className="section__subtitle">Come with</h6>
              <h2 className="section__title">Hot Offers</h2>
            </Col>

            <Col lg="12" className="mb-3">
              {loadingCars && <p>Loading cars...</p>}
              {errCars && <p style={{ color: "red" }}>{errCars}</p>}
            </Col>

            {!loadingCars &&
              !errCars &&
              cars.map((item) => <CarItem item={item} key={item.id} />)}

            {!loadingCars && !errCars && cars.length === 0 && (
              <Col lg="12">
                <p>No cars found in database.</p>
              </Col>
            )}
          </Row>
        </Container>
      </section>

      {/* =========== become a driver section ============ */}
      <BecomeDriverSection />

      {/* =========== testimonial section =========== */}
      <section>
        <Container>
          <Row>
            <Col lg="12" className="mb-4 text-center">
              <h6 className="section__subtitle">Our clients says</h6>
              <h2 className="section__title">Testimonials</h2>
            </Col>

            <Testimonial />
          </Row>
        </Container>
      </section>

      {/* =============== blog section =========== */}
      <section>
        <Container>
          <Row>
            <Col lg="12" className="mb-5 text-center">
              <h6 className="section__subtitle">Explore our blogs</h6>
              <h2 className="section__title">Latest Blogs</h2>
            </Col>

            <BlogList />
          </Row>
        </Container>
      </section>
    </Helmet>
  );
};

export default Home;
