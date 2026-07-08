import { useLocation, Outlet, Navigate } from "react-router-dom";
import { useGlobalContext } from "../context/auth.context";
import { jwtDecode } from "jwt-decode";

interface RequireAuthProps {
  allowedRoles: number[];
}

interface DecodedToken {
  UserInfo: {
    username: string;
    roles: number[];
  };
  exp: number;
}

export const RequireAuth = ({ allowedRoles }: RequireAuthProps) => {
  const { auth } = useGlobalContext();
  const location = useLocation();

  // console.log(auth);
  const decoded = auth?.accessToken
    ? jwtDecode<DecodedToken>(auth.accessToken)
    : undefined;

  const roles = decoded?.UserInfo?.roles || [];

  return roles?.find((role) => allowedRoles.includes(role)) ? (
    <Outlet />
  ) : auth?.username ? (
    <Navigate to="/unathourized" state={{ from: location }} replace />
  ) : (
    <Navigate to="/login" state={{ from: location }} replace />
  );
};
