import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { type LoginValues, schemaLogin } from "../schemas/index";
import { useGlobalContext } from "../context/auth.context";
import { axios, instance } from "../config/index";
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

interface ResponseLogin {
  accessToken: string;
  roles: number[];
}

const useLogin = () => {
  const { setAuth, persist, setPersist } = useGlobalContext();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(schemaLogin),
    mode: "onBlur",
    defaultValues: {
      username: "",
      password: "",
    },
  });
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const from: string = location.state?.from?.pathname || "/";

  const onSubmit: SubmitHandler<LoginValues> = async (data) => {
    try {
      const { username } = data;
      const response = await instance.post<ResponseLogin>("/auth/login", data, {
        withCredentials: true,
      });
      // console.log(response.data);
      const accessToken = response.data.accessToken;
      const roles = response.data.roles;

      setAuth({ username, roles, accessToken });
      navigate(from, { replace: true });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          setError(error.response.data.message);
        } else if (error.response?.status === 409) {
          setError(error.response.data.message);
        } else if (error.response?.status === 500) {
          setError("Error desde el servidor");
        }

        console.log(error.response);
      }
    }
  };

  const togglePersist = () => {
    setPersist((prev) => !prev);
  };

  useEffect(() => {
    localStorage.setItem("persist", JSON.stringify(persist));
  }, [persist]);

  return {
    control,
    handleSubmit,
    onSubmit,
    errors,
    error,
    togglePersist,
    persist,
  };
};

export default useLogin;
