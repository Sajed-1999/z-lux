import React, { Fragment } from "react";
import { useLocation } from "react-router-dom";
import Header from "../Header/Header";
import AdminHeader from "../Header/AdminHeader";
import Footer from "../Footer/Footer";
import Routers from "../../routers/Routers";

const Layout = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <Fragment>
      {isAdminRoute ? <AdminHeader /> : <Header />}

      <div>
        <Routers />
      </div>

      {/* optional: keep footer for admin too or remove it */}
      {!isAdminRoute && <Footer />}
    </Fragment>
  );
};

export default Layout;
