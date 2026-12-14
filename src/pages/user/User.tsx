import { observer } from "mobx-react-lite";
import React, { Fragment, lazy } from "react";
import { Navigate, Route, Routes } from "react-router";
import { useRootStore } from "../../stores/root";
// import useJwtAuth from "../../utils/jwt";
// import { UserProvider } from "../../context";

const Login = lazy(() => import("./Login"));
const ResetPassword = lazy(() => import("./ResetPassword"));
const ResetPasswordCallback = lazy(() => import("./ResetPasswordCallback"));
const UserHome = lazy(() => import("./home/UserHome"));
const Confirmation = lazy(() => import("./EmailConfirm"));

const User: React.FC<unknown> = observer(() => {
  const {
    jwtToken,
    decodedToken,
    user: { userinfo },
  } = useRootStore();

  return (
    <Fragment>
      <Routes>
        <Route
          index
          element={
            !decodedToken || !jwtToken || !userinfo ? (
              <Navigate to="/user/login" replace />
            ) : (
              !!userinfo && <UserHome />
            )
          }
        />
        <Route
          path="login/*"
          element={
            !!decodedToken && !!userinfo && !!jwtToken ? (
              <Navigate to="/user" replace />
            ) : (
              <Login />
            )
          }
        />
        <Route path="forgot" element={<ResetPassword />} />
        <Route path="forgot/callback/*" element={<ResetPasswordCallback />} />
        <Route path="confirmation/*" element={<Confirmation />} />
      </Routes>
    </Fragment>
  );
});

export default User;
