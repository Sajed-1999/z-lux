import React, { useEffect } from "react";
import { Container } from "reactstrap";
import "../../styles/admin-theme.css";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

const AdminLayout = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  useEffect(() => {
    if (!token || role !== "admin") navigate("/login");
  }, [token, role, navigate]);

  const tabStyle = ({ isActive }) => ({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "10px 16px",
    borderRadius: 12,
    border: "1px solid rgba(212,175,55,0.35)",
    background: isActive ? "rgba(212,175,55,0.95)" : "rgba(0,0,0,0.35)",
    color: isActive ? "#000" : "#fff",
    textDecoration: "none",
    transition: "0.2s",
    fontWeight: 600,
  });

  return (
    <>
      {/* ✅ boxed buttons bar */}
      <div style={{ borderBottom: "1px solid rgba(212,175,55,0.18)" }}>
        <Container>
          <div
            style={{
              display: "flex",
              gap: 14,
              padding: "16px 0",
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <NavLink to="/admin" end style={tabStyle}>
              Dashboard
            </NavLink>
            <NavLink to="/admin/cars" style={tabStyle}>
              Cars (Add / List)
            </NavLink>
            <NavLink to="/admin/users" style={tabStyle}>
              Users
            </NavLink>
            <NavLink to="/admin/rentals" style={tabStyle}>
              Rentals Approval
            </NavLink>
          </div>
        </Container>
      </div>

      <main className="admin-page">
        <Outlet />
      </main>
    </>
  );
};

export default AdminLayout;
