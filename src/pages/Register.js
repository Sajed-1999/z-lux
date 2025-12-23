import React, { useState } from "react";
import { Container, Row, Col } from "reactstrap";
import { Link, useNavigate } from "react-router-dom";
import Helmet from "../components/Helmet/Helmet";
import CommonSection from "../components/UI/CommonSection";
import "../styles/auth.css";

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullname: "",
    email: "",
    password: "",
  });

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setMsg("");

    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullname: form.fullname,
          email: form.email,
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErr(data.message || "Registration failed");
        return;
      }

      setMsg("Registered successfully! You can now login.");
      setTimeout(() => navigate("/login"), 1200);
    } catch (error) {
      console.error("Register error:", error);
      setErr("Server error, please try again.");
    }
  };

  return (
    <Helmet title="Register">
      <CommonSection title="Create Account" />
      <section className="auth__page">
        <Container>
          <Row>
            <Col lg="6" md="8" sm="10" className="m-auto">
              <div className="auth__form__wrapper">
                <form className="auth__form" onSubmit={handleSubmit}>
                  <h2>Register</h2>

                  {err && <div className="auth__error">{err}</div>}
                  {msg && <div className="auth__success">{msg}</div>}

                  <input
                    type="text"
                    name="fullname"
                    placeholder="Full name"
                    value={form.fullname}
                    onChange={handleChange}
                  />

                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                  />

                  <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                  />

                  <button type="submit" className="btn btn-primary">
                    Create account
                  </button>

                  <p className="auth__extra">
                    Already have an account? <Link to="/login">Login</Link>
                  </p>
                </form>
              </div>
            </Col>
          </Row>
        </Container>
      </section>
    </Helmet>
  );
};

export default Register;
