import React, { useEffect, useMemo, useState } from "react";
import { Container, Card, CardBody, Table, Input } from "reactstrap";
import CommonSection from "../../components/UI/CommonSection";

const AdminUsers = () => {
  const token = localStorage.getItem("token");
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setErr("");
        const res = await fetch("http://localhost:5000/api/admin/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) return setErr(data.message || "Failed to load users");
        setUsers(data);
      } catch (e) {
        setErr("Server error");
      }
    };
    load();
  }, [token]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return users;
    return users.filter(
      (u) =>
        (u.fullname || "").toLowerCase().includes(s) ||
        (u.email || "").toLowerCase().includes(s) ||
        (u.role || "").toLowerCase().includes(s)
    );
  }, [users, q]);

  return (
    <>
      <CommonSection title="Users" />
      <section>
        <Container>
          <Card className="shadow-sm">
            <CardBody>
              <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap mb-3">
                <h4 className="mb-0">Registered Users ({users.length})</h4>
                <Input
                  style={{ maxWidth: 320 }}
                  placeholder="Search name, email, role..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>

              {err && <div className="alert alert-danger">{err}</div>}

              <div style={{ overflowX: "auto" }}>
                <Table responsive borderless className="mb-0">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Full Name</th>
                      <th>Email</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((u) => (
                      <tr key={u.id}>
                        <td>{u.id}</td>
                        <td>{u.fullname}</td>
                        <td>{u.email}</td>
                        <td>{u.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </CardBody>
          </Card>
        </Container>
      </section>
    </>
  );
};

export default AdminUsers;
