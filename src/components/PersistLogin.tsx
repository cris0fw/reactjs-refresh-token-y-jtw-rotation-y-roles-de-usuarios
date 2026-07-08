import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import useRefreshToken from "../hooks/useRefreshToken";
import { useGlobalContext } from "../context/auth.context";

export const PersistLogin = () => {
  const [isLoading, setIsLoading] = useState(true);
  const refresh = useRefreshToken();
  const { auth, persist } = useGlobalContext();

  useEffect(() => {
    let isMounted = true;
    const verifyRefreshToken = async () => {
      try {
        await refresh();
      } catch (error) {
        if (error instanceof Error) {
          console.log(error.message);
        }
      } finally {
        isMounted && setIsLoading(false);
      }
    };
    !auth?.accessToken ? verifyRefreshToken() : setIsLoading(false);

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    console.log(`Is loading ${isLoading}`);
    console.log(`at: ${auth?.accessToken}`);
  }, []);

  return (
    <>{!persist ? <Outlet /> : isLoading ? <p>Loading..</p> : <Outlet />}</>
  );
};
