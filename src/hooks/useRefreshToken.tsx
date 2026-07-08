import { useGlobalContext } from "../context/auth.context";
import { instance, axios } from "../config/index";

const useRefreshToken = () => {
  const { setAuth } = useGlobalContext();

  const refresh = async () => {
    console.log("Entró a refresh");
    try {
      const response = await instance.get("/refresh", {
        withCredentials: true,
      });

      console.log("Refresh OK", response.data);

      setAuth({
        username: response.data.username,
        roles: response.data.roles,
        accessToken: response.data.accessToken,
      });
      return response.data?.accessToken;
    } catch (error) {
      console.log("Refresh ERROR", error);
      if (error instanceof Error) {
        console.log(axios.isAxiosError(error));
      }
    }
  };
  return refresh;
};

export default useRefreshToken;
