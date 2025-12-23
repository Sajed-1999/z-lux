import React from "react";
import { Container } from "reactstrap";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/header.css";
import logo from "../../assets/all-images/logo/Zlogo.png";

export default function AdminHeader() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    window.dispatchEvent(new Event("authChanged"));
    navigate("/home");
  };

  return (
    <header className="header">
      <div className="header__top">
        <Container className="d-flex align-items-center justify-content-between">
          <div className="header__top__left">
            <span>Admin Panel</span>
          </div>

          <div className="header__top__right d-flex align-items-center gap-3">
            <button
              onClick={handleLogout}
              className="d-flex align-items-center gap-1"
              style={{
                background: "transparent",
                border: "none",
                color: "inherit",
                cursor: "pointer",
                padding: 0,
              }}
            >
              <i className="ri-logout-circle-line"></i> Logout
            </button>
          </div>
        </Container>
      </div>

      <div className="header__middle">
        <Container>
          <div className="logo">
            <h1>
               <Link to="/admin" className="d-flex align-items-center gap-2">
      <img src={logo} alt="Z-LUX" className="brand__logo" />
                <span>
                  Z-LUX
                  <br /> Admin
                </span>
              </Link>
            </h1>
          </div>
        </Container>
      </div>

      {/* ✅ Removed main__navbar completely to avoid duplicate nav row */}
    </header>
  );
}
