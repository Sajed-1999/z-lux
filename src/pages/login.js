import React, { useState } from "react";
import { Container, Row, Col } from "reactstrap";
import { Link, useNavigate } from "react-router-dom";
import Helmet from "../components/Helmet/Helmet";
import CommonSection from "../components/UI/CommonSection";
import "../styles/auth.css";

const Login = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "", // will be "Email or Username"
    password: "",
  });

  const [err, setErr] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email, // user email OR admin username
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErr(data.message || "Login failed");
        return;
      }

      // Save token + user + role
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("role", data.role); // "admin" or "user"
      window.dispatchEvent(new Event("authChanged"));
      // Redirect based on role
      if (data.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/home"); // or "/profile"
      }
    } catch (error) {
      console.error("Login error:", error);
      setErr("Server error, please try again.");
    }
  };

  return (
    <Helmet title="Login">
      <CommonSection title="Login" />
      <section className="auth__page">
        <Container>
          <Row>
            <Col lg="6" md="8" sm="10" className="m-auto">
              <div className="auth__form__wrapper">
                <form className="auth__form" onSubmit={handleSubmit}>
                  <h2>Login</h2>

                  {err && <div className="auth__error">{err}</div>}

                  {/* CHANGED: text instead of email */}
                  <input
                    type="text"
                    name="email"
                    placeholder="Email or Username"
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
                    Login
                  </button>

                  <p className="auth__extra">
                    Don&apos;t have an account?{" "}
                    <Link to="/register">Register</Link>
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

export default Login;
