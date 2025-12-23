import React, { useEffect, useMemo, useState } from "react";
import { Container, Row, Col, Card, CardBody, Table, Badge } from "reactstrap";
import CommonSection from "../../components/UI/CommonSection";

const AdminCars = () => {
  const token = localStorage.getItem("token");

  const [cars, setCars] = useState([]);
  const [loadingCars, setLoadingCars] = useState(true);
  const [errCars, setErrCars] = useState("");

  const [form, setForm] = useState({
    brand: "",
    model: "",
    price_per_day: "",
    transmission: "Automatic",
    fuel_kmpl: "",
    description: "",
    available: true,
  });

  const [file, setFile] = useState(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({
    brand: "",
    model: "",
    price_per_day: "",
    transmission: "Automatic",
    fuel_kmpl: "",
    description: "",
    available: true,
  });

  const loadCars = async () => {
    try {
      setErrCars("");
      setLoadingCars(true);
      const res = await fetch("http://localhost:5000/api/cars");
      const data = await res.json();
      if (!res.ok) return setErrCars(data.message || "Failed to load cars");
      setCars(data);
    } catch (e) {
      setErrCars("Server error");
    } finally {
      setLoadingCars(false);
    }
  };

  useEffect(() => {
    loadCars();
  }, []);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setMsg("");
    setSaving(true);

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
      if (file) fd.append("image", file);

      const res = await fetch("http://localhost:5000/api/cars", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) {
        setErr(data.message || "Failed to add car");
        return;
      }

      setMsg("✅ Car added successfully!");
      setForm({
        brand: "",
        model: "",
        price_per_day: "",
        transmission: "Automatic",
        fuel_kmpl: "",
        description: "",
        available: true,
      });
      setFile(null);
      await loadCars();
    } catch (e2) {
      console.error(e2);
      setErr("Server error");
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (car) => {
    setEditing(car);
    setEditForm({
      brand: car.brand || "",
      model: car.model || "",
      price_per_day: car.price_per_day ?? "",
      transmission: car.transmission || "Automatic",
      fuel_kmpl: car.fuel_kmpl ?? "",
      description: car.description || "",
      available: !!car.available,
    });
  };

  const saveEdit = async () => {
    if (!editing) return;
    try {
      const res = await fetch(`http://localhost:5000/api/cars/${editing.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editForm),
      });

      const data = await res.json();
      if (!res.ok) return alert(data.message || "Failed to update car");

      setEditing(null);
      await loadCars();
    } catch (e) {
      alert("Server error");
    }
  };

  const deleteCar = async (id) => {
    const ok = window.confirm("Delete this car permanently?");
    if (!ok) return;

    try {
      const res = await fetch(`http://localhost:5000/api/cars/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) return alert(data.message || "Failed to delete car");

      await loadCars();
    } catch (e) {
      alert("Server error");
    }
  };

  const toggleAvailable = async (car) => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/cars/${car.id}/availability`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ available: !car.available }),
        }
      );

      const data = await res.json();
      if (!res.ok) return alert(data.message || "Failed to update status");

      await loadCars();
    } catch (e) {
      alert("Server error");
    }
  };

  return (
    <>
      <CommonSection title="Cars Management" />
      <section>
        <Container>
          <Row className="g-4">
            <Col lg="7">
              <Card className="shadow-sm">
                <CardBody>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <h4 className="mb-0">Cars List</h4>
                    <button className="btn btn-dark" onClick={loadCars} disabled={loadingCars}>
                      Refresh
                    </button>
                  </div>

                  {errCars && <div className="alert alert-danger">{errCars}</div>}
                  {loadingCars && <p>Loading cars...</p>}

                  {!loadingCars && !errCars && (
                    <div style={{ overflowX: "auto" }}>
                      <Table responsive borderless className="mb-0">
                        <thead>
                          <tr>
                            <th>Photo</th>
                            <th>Car</th>
                            <th>Price/Day</th>
                            <th>Trans.</th>
                            <th>Fuel</th>
                            <th>Status</th>
                            <th style={{ minWidth: 210 }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cars.map((c) => (
                            <tr key={c.id}>
                              <td>
                                {c.image_url ? (
                                  <img
                                    src={`http://localhost:5000${c.image_url}`}
                                    alt=""
                                    style={{ width: 60, height: 40, objectFit: "cover", borderRadius: 8 }}
                                  />
                                ) : (
                                  <span className="text-muted">No photo</span>
                                )}
                              </td>
                              <td>
                                <div style={{ fontWeight: 600 }}>
                                  {c.brand} {c.model}
                                </div>
                                <small className="text-muted">ID: {c.id}</small>
                              </td>
                              <td>${c.price_per_day}</td>
                              <td>{c.transmission || "—"}</td>
                              <td>{c.fuel_kmpl ? `${c.fuel_kmpl} kmpl` : "—"}</td>
                              <td>
                                {c.available ? <Badge color="success">Available</Badge> : <Badge color="secondary">Hidden</Badge>}
                              </td>
                              <td className="d-flex gap-2 flex-wrap">
                                <button className="btn btn-dark" onClick={() => openEdit(c)}>Edit</button>
                                <button className="btn btn-primary" onClick={() => toggleAvailable(c)}>
                                  {c.available ? "Disable" : "Enable"}
                                </button>
                                <button className="btn btn-danger" onClick={() => deleteCar(c.id)}>Delete</button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  )}
                </CardBody>
              </Card>
            </Col>

            <Col lg="5">
              <Card className="shadow-sm">
                <CardBody>
                  <h4 className="mb-2">Add New Car</h4>

                  {err && <div className="alert alert-danger">{err}</div>}
                  {msg && <div className="alert alert-success">{msg}</div>}

                  <form onSubmit={onSubmit}>
                    <Row className="g-3">
                      <Col md="6">
                        <input className="form-control" name="brand" placeholder="Brand"
                          value={form.brand} onChange={onChange} required />
                      </Col>
                      <Col md="6">
                        <input className="form-control" name="model" placeholder="Model"
                          value={form.model} onChange={onChange} required />
                      </Col>

                      <Col md="6">
                        <input className="form-control" type="number" name="price_per_day" placeholder="Price per day"
                          value={form.price_per_day} onChange={onChange} required />
                      </Col>

                      <Col md="6" className="d-flex align-items-center gap-2">
                        <input type="checkbox" name="available" checked={form.available} onChange={onChange} />
                        <span>Available</span>
                      </Col>

                      <Col md="6">
                        <select className="form-select" name="transmission" value={form.transmission} onChange={onChange}>
                          <option value="Automatic">Automatic</option>
                          <option value="Manual">Manual</option>
                        </select>
                      </Col>

                      <Col md="6">
                        <input className="form-control" type="number" name="fuel_kmpl" placeholder="Fuel (kmpl)"
                          value={form.fuel_kmpl} onChange={onChange} />
                      </Col>

                      <Col md="12">
                        <textarea className="form-control" name="description" placeholder="Description" rows="3"
                          value={form.description} onChange={onChange} />
                      </Col>

                      <Col md="12">
                        <input className="form-control" type="file" accept="image/*"
                          onChange={(e) => setFile(e.target.files?.[0] || null)} />
                      </Col>

                      <Col md="12">
                        <div
                          style={{
                            width: "100%",
                            height: 180,
                            borderRadius: 12,
                            border: "1px dashed rgba(212,175,55,0.35)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            overflow: "hidden",
                            background: "rgba(255,255,255,0.03)",
                          }}
                        >
                          {preview ? (
                            <img src={preview} alt="preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <div className="text-muted text-center">
                              <div style={{ fontSize: 32 }}>🖼️</div>
                              <div>Image preview</div>
                            </div>
                          )}
                        </div>
                      </Col>

                      <Col md="12">
                        <button className="btn btn-primary w-100" disabled={saving}>
                          {saving ? "Saving..." : "Add Car"}
                        </button>
                      </Col>
                    </Row>
                  </form>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {editing && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 9999,
          }}
          onClick={() => setEditing(null)}
        >
          <div
            style={{
              width: "min(720px, 96vw)",
              background: "#111",
              border: "1px solid rgba(212,175,55,0.35)",
              borderRadius: 16,
              padding: 16,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h4 style={{ marginBottom: 12, color: "#d4af37" }}>
              Edit Car (ID: {editing.id})
            </h4>

            <div className="row g-3">
              <div className="col-md-6">
                <input className="form-control" placeholder="Brand"
                  value={editForm.brand}
                  onChange={(e) => setEditForm((p) => ({ ...p, brand: e.target.value }))} />
              </div>

              <div className="col-md-6">
                <input className="form-control" placeholder="Model"
                  value={editForm.model}
                  onChange={(e) => setEditForm((p) => ({ ...p, model: e.target.value }))} />
              </div>

              <div className="col-md-6">
                <input className="form-control" type="number" placeholder="Price per day"
                  value={editForm.price_per_day}
                  onChange={(e) => setEditForm((p) => ({ ...p, price_per_day: e.target.value }))} />
              </div>

              <div className="col-md-6">
                <select className="form-select"
                  value={editForm.transmission}
                  onChange={(e) => setEditForm((p) => ({ ...p, transmission: e.target.value }))}>
                  <option value="Automatic">Automatic</option>
                  <option value="Manual">Manual</option>
                </select>
              </div>

              <div className="col-md-6">
                <input className="form-control" type="number" placeholder="Fuel (kmpl)"
                  value={editForm.fuel_kmpl}
                  onChange={(e) => setEditForm((p) => ({ ...p, fuel_kmpl: e.target.value }))} />
              </div>

              <div className="col-md-6 d-flex align-items-center gap-2">
                <input type="checkbox"
                  checked={editForm.available}
                  onChange={(e) => setEditForm((p) => ({ ...p, available: e.target.checked }))} />
                <span style={{ color: "#fff" }}>Available</span>
              </div>

              <div className="col-12">
                <textarea className="form-control" rows="3" placeholder="Description"
                  value={editForm.description}
                  onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))} />
              </div>
            </div>

            <div className="d-flex gap-2 justify-content-end mt-3">
              <button className="btn btn-dark" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={saveEdit}>
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminCars;
