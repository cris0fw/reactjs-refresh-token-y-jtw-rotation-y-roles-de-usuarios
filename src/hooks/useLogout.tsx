import { instance } from "../config/index";
import { useGlobalContext } from "../context/auth.context";

const useLogout = () => {
  const { setAuth } = useGlobalContext();

  const logout = async () => {
    setAuth({ username: "", roles: [], accessToken: "" });
    try {
      await instance.get("/auth/logout", {
        withCredentials: true,
      });
    } catch (error) {
      if (error instanceof Error) {
        console.log(error.message);
      }
    }
  };

  return logout;
};

export default useLogout;
