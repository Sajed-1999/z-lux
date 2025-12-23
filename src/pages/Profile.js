import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, CardBody, Table, Badge } from "reactstrap";
import { useNavigate } from "react-router-dom";
import Helmet from "../components/Helmet/Helmet";
import CommonSection from "../components/UI/CommonSection";

const Profile = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const [me, setMe] = useState(null);
  const [rentals, setRentals] = useState([]);
  const [summary, setSummary] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const statusBadge = (s) => {
    if (s === "approved") return <Badge color="success">Approved</Badge>;
    if (s === "rejected") return <Badge color="danger">Rejected</Badge>;
    return <Badge color="warning">Pending</Badge>;
  };

  const daysBetween = (a, b) => {
    if (!a || !b) return 0;
    const start = new Date(a); start.setHours(0,0,0,0);
    const end = new Date(b); end.setHours(0,0,0,0);
    const d = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return isNaN(d) ? 0 : d;
  };

  useEffect(() => {
    if (!token) return navigate("/login");
    if (role && role !== "user") return navigate("/admin"); // optional

    const load = async () => {
      setErr("");
      setLoading(true);
      try {
        const resMe = await fetch("http://localhost:5000/api/user/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const meData = await resMe.json();
        if (!resMe.ok) throw new Error(meData.message || "Failed to load profile");

        const resR = await fetch("http://localhost:5000/api/user/my-rentals", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const rText = await resR.text();
        let rData = {};
        try { rData = JSON.parse(rText); } catch { rData = { message: rText }; }
        if (!resR.ok) throw new Error(rData.message || "Failed to load rentals");

        setMe(meData);
        setRentals(rData.rentals || []);
        setSummary(rData.summary || { pending: 0, approved: 0, rejected: 0 });
      } catch (e) {
        console.error(e);
        setErr(e.message || "Server error");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [token, role, navigate]);

  return (
    <Helmet title="My Profile">
      <CommonSection title="My Profile" />

      <section>
        <Container>
          {err && <div className="alert alert-danger">{err}</div>}
          {loading && <p>Loading...</p>}

          {!loading && me && (
            <Row className="g-4">
              {/* Profile card */}
              <Col lg="4">
                <Card className="shadow-sm">
                  <CardBody>
                    <h4 className="mb-2" style={{ color: "#f2f2f2" }}>
                      {me.fullname}
                    </h4>
                    <p className="mb-2" style={{ color: "rgba(242,242,242,0.75)" }}>
                      {me.email}
                    </p>

                    <div className="d-flex gap-2 flex-wrap mt-3">
                      <span className="badge" style={{ background: "rgba(212,175,55,0.2)", color: "#d4af37", padding: "8px 10px" }}>
                        Pending: {summary.pending || 0}
                      </span>
                      <span className="badge" style={{ background: "rgba(0,255,0,0.12)", color: "#8dff8d", padding: "8px 10px" }}>
                        Approved: {summary.approved || 0}
                      </span>
                      <span className="badge" style={{ background: "rgba(255,0,0,0.12)", color: "#ff9a9a", padding: "8px 10px" }}>
                        Rejected: {summary.rejected || 0}
                      </span>
                    </div>

                    <button
                      className="btn btn-dark w-100 mt-4"
                      onClick={() => {
                        localStorage.removeItem("token");
                        localStorage.removeItem("user");
                        localStorage.removeItem("role");
                        navigate("/home");
                      }}
                    >
                      Logout
                    </button>
                  </CardBody>
                </Card>
              </Col>

              {/* Rentals table */}
              <Col lg="8">
                <Card className="shadow-sm">
                  <CardBody>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h4 className="mb-0" style={{ color: "#f2f2f2" }}>My Rentals</h4>
                    </div>

                    <div style={{ overflowX: "auto" }}>
                      <Table responsive borderless className="mb-0">
                        <thead>
                          <tr>
                            <th style={{ color: "#f2f2f2" }}>Car</th>
                            <th style={{ color: "#f2f2f2" }}>Dates</th>
                            <th style={{ color: "#f2f2f2" }}>Days</th>
                            <th style={{ color: "#f2f2f2" }}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rentals.map((r) => {
                            const img = r.image_url ? `http://localhost:5000${r.image_url}` : null;
                            const title = `${r.brand || ""} ${r.model || ""}`.trim() || `Car #${r.car_id}`;
                            const days = daysBetween(r.start_date, r.end_date);

                            return (
                              <tr key={r.id}>
                                <td>
                                  <div className="d-flex align-items-center gap-3">
                                    {img ? (
                                      <img
                                        src={img}
                                        alt=""
                                        style={{ width: 70, height: 44, objectFit: "cover", borderRadius: 10 }}
                                      />
                                    ) : (
                                      <div style={{ width: 70, height: 44, borderRadius: 10, background: "rgba(255,255,255,0.06)" }} />
                                    )}
                                    <div>
                                      <div style={{ color: "#f2f2f2", fontWeight: 600 }}>{title}</div>
                                      <div style={{ color: "rgba(242,242,242,0.6)", fontSize: 13 }}>
                                        #{r.id}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td style={{ color: "#f2f2f2" }}>
                                  <div><b>From:</b> {r.start_date}</div>
                                  <div><b>To:</b> {r.end_date}</div>
                                </td>
                                <td style={{ color: "#d4af37", fontWeight: 700 }}>
                                  {days}
                                </td>
                                <td>{statusBadge(r.status)}</td>
                              </tr>
                            );
                          })}

                          {rentals.length === 0 && (
                            <tr>
                              <td colSpan="4" style={{ color: "rgba(242,242,242,0.7)" }}>
                                No rentals yet. Book a car to see it here.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </Table>
                    </div>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          )}
        </Container>
      </section>
    </Helmet>
  );
};

export default Profile;
