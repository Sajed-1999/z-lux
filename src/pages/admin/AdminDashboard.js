import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, CardBody } from "reactstrap";
import CommonSection from "../../components/UI/CommonSection";

const StatCard = ({ title, value, subtitle }) => (
  <Card className="shadow-sm">
    <CardBody>
      <h6 className="section__subtitle">{title}</h6>
      <h2 className="mt-2">{value}</h2>
      <p className="section__description mt-2 mb-0">{subtitle}</p>
    </CardBody>
  </Card>
);

const AdminDashboard = () => {
  const token = localStorage.getItem("token");
  const [stats, setStats] = useState({ usersCount: 0, carsCount: 0, pendingRentals: 0 });
  const [err, setErr] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setErr("");
        const res = await fetch("http://localhost:5000/api/admin/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) return setErr(data.message || "Failed to load stats");
        setStats(data);
      } catch (e) {
        setErr("Server error");
      }
    };
    load();
  }, [token]);

  return (
    <>
      <CommonSection title="Admin Dashboard" />
      <section>
        <Container>
          {err && <div className="alert alert-danger">{err}</div>}
          <Row className="g-4">
            <Col lg="4" md="6">
              <StatCard title="Total Users" value={stats.usersCount} subtitle="Registered accounts" />
            </Col>
            <Col lg="4" md="6">
              <StatCard title="Cars In Database" value={stats.carsCount} subtitle="Available cars for listing" />
            </Col>
            <Col lg="4" md="12">
              <StatCard title="Pending Rentals" value={stats.pendingRentals} subtitle="Needs approval/reject" />
            </Col>
          </Row>
        </Container>
      </section>
    </>
  );
};

export default AdminDashboard;
