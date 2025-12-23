import React, { useEffect, useState } from "react";
import { Container, Card, CardBody, Table, Badge } from "reactstrap";
import CommonSection from "../../components/UI/CommonSection";

const AdminRentals = () => {
  const token = localStorage.getItem("token");
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setErr("");
      setLoading(true);
      const res = await fetch("http://localhost:5000/api/admin/rentals", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) return setErr(data.message || "Failed to load rentals");
      setRows(data);
    } catch (e) {
      setErr("Server error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id, status) => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/admin/rentals/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );
      const data = await res.json();
      if (!res.ok) return alert(data.message || "Failed");
      load();
    } catch {
      alert("Server error");
    }
  };

  const badge = (s) => {
    if (s === "approved") return <Badge color="success">Approved</Badge>;
    if (s === "rejected") return <Badge color="danger">Rejected</Badge>;
    return <Badge color="warning">Pending</Badge>;
  };

  const formatPM = (pm) => {
    if (!pm) return "CARD";
    return String(pm).toUpperCase();
  };

  return (
    <>
      <CommonSection title="Rentals Approval" />
      <section>
        <Container>
          <Card className="shadow-sm">
            <CardBody>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h4 className="mb-0">Rental Requests</h4>
                <button className="btn btn-dark" onClick={load} disabled={loading}>
                  Refresh
                </button>
              </div>

              {err && <div className="alert alert-danger">{err}</div>}
              {loading && <p>Loading...</p>}

              {!loading && !err && (
                <div style={{ overflowX: "auto" }}>
                  <Table responsive borderless className="mb-0">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>User</th>
                        <th>Car</th>
                        <th>Dates</th>
                        <th>Payment</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.id}>
                          <td>{r.id}</td>
                          <td>
                            {r.fullname}
                            <br />
                            <small className="text-muted">{r.email}</small>
                          </td>
                          <td>
                            {r.brand} {r.model}
                          </td>
                          <td>
                            {String(r.start_date).slice(0, 10)} →{" "}
                            {String(r.end_date).slice(0, 10)}
                          </td>
                          <td><b>{formatPM(r.payment_method)}</b></td>
                          <td>{badge(r.status)}</td>
                          <td className="d-flex gap-2 flex-wrap">
                            <button
                              className="btn btn-primary"
                              onClick={() => setStatus(r.id, "approved")}
                              disabled={r.status !== "pending"}
                            >
                              Approve
                            </button>
                            <button
                              className="btn btn-dark"
                              onClick={() => setStatus(r.id, "rejected")}
                              disabled={r.status !== "pending"}
                            >
                              Reject
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </CardBody>
          </Card>
        </Container>
      </section>
    </>
  );
};

export default AdminRentals;
