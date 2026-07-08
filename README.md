# Refresh Token, Permissions, Authorization

---

- Defino mi axios

```bash
pnpm install axios
```

src / config / axios.ts

```ts
import axios from "axios";

export const instance = axios.create({
  baseURL: "http://localhost:4000",
});

export { axios };
```

Luego defino mis esquemas mediante zod y react-hook-form
src/schemas/register.schema.ts
src/schemas/login.schema.ts

```ts
import { z } from "zod";

export const schema = z
  .object({
    username: z.string().min(1, "Username is required"),
    password: z.string().min(6, "Password must be at least 6 characters long"),
    confirmPassword: z
      .string()
      .min(6, "Re-password must be at least 6 characters long"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords invalid",
    path: ["confirmPassword"],
  });

export type FormValues = z.infer<typeof schema>;
```

```ts
import { z } from "zod";

export const schemaLogin = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
});

export type LoginValues = z.infer<typeof schemaLogin>;
```

Luego voy a definir mis componentes de Login y register y un CustomInput generico para que me tome ambos FormValue y LoginValue

CustomInput.tsx

```tsx
import {
  Controller,
  type Control,
  type FieldError,
  type FieldValues,
  type Path,
} from "react-hook-form";

interface Props<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label: string;
  type?: string;
  error?: FieldError;
}

function CustomInput<T extends FieldValues>({
  name,
  control,
  label,
  type,
  error,
}: Props<T>) {
  return (
    <div className="input-group">
      <label htmlFor={name}>{label}</label>

      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <input
            id={name}
            type={type}
            {...field}
            className={`form-group ${error ? "is-invalid" : ""}`}
          />
        )}
      />

      {error && <p>{error.message}</p>}
    </div>
  );
}

export default CustomInput;
```

Luego voy a definir dos hooks tanto para el useRegister y el useLogin

useRegister.ts

```tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { type FormValues, schema } from "../schemas/index";
import { instance } from "../config/index";

const useRegister = () => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: {
      username: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    try {
      const response = await instance.post("/auth/newUser", data, {
        withCredentials: true,
      });

      console.log(response.data);
    } catch (error) {
      if (error instanceof Error) {
        console.log(error.message);
      }
    }
  };

  return {
    control,
    handleSubmit,
    onSubmit,
    errors,
  };
};

export default useRegister;
```

useLogin.tsx

```tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { type LoginValues, schemaLogin } from "../schemas/index";
import { useGlobalContext } from "../context/auth.context";
import { axios, instance } from "../config/index";

interface ResponseLogin {
  accessToken: string;
  roles: number[];
}

const useLogin = () => {
  const { setAuth } = useGlobalContext();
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

  const onSubmit: SubmitHandler<LoginValues> = async (data) => {
    try {
      const { username, password } = data;
      const response = await instance.post<ResponseLogin>("/auth/login", data);
      console.log(response.data);
      const accessToken = response.data.accessToken;
      const roles = response.data.roles;

      setAuth({ username, password, roles, accessToken });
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

  return {
    control,
    handleSubmit,
    onSubmit,
    errors,
  };
};

export default useLogin;
```

## USE CONTEXT

Luego voy a definir un contexto global llamados auth.context.ts y auth.provider.ts

auth.context.ts

```ts
import { createContext, useContext } from "react";

export type Auth = {
  username: string;
  password: string;
  roles: number[];
  accessToken: string;
};

interface AuthType {
  auth: Auth | undefined;
  setAuth: React.Dispatch<React.SetStateAction<Auth | undefined>>;
}

export const GlobalContext = createContext<AuthType | undefined>(undefined);

export const useGlobalContext = () => {
  const context = useContext(GlobalContext);

  if (context === undefined) {
    throw new Error(
      "GlobalContext must be used within a GlobalContextProvider",
    );
  }

  return context;
};
```

auth.provider.tsx

```tsx
import { type ReactNode, useState } from "react";
import { GlobalContext } from "./auth.context";
import { type Auth } from "./auth.context";

interface GlobalProps {
  children: ReactNode;
}

export const GlobalProvider = ({ children }: GlobalProps) => {
  const [auth, setAuth] = useState<Auth | undefined>(undefined);

  return (
    <GlobalContext.Provider value={{ auth, setAuth }}>
      {children}
    </GlobalContext.Provider>
  );
};
```

Encierro ese provider en mi main.ts

## Rutas protegidas

```bash
pnpm install react-router-dom
```

Lo primero que voy hacer es definir las rutas con el root de la aplicacion en Main.tsx

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { GlobalProvider } from "./context/auth.provider.tsx";
import { BrowserRouter, Routes, Route } from "react-router-dom";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <GlobalProvider>
        <Routes>
          <Route path="/*" element={<App />} />
        </Routes>
      </GlobalProvider>
    </BrowserRouter>
  </StrictMode>,
);
```

Lo segundo es que voy a declarar las rutas en mi App.tsx

```tsx
import "./App.css";
import {
  RegisterPage,
  LoginPage,
  Layout,
  LinkPage,
  Unathourized,
  Home,
  Editor,
  Admin,
  Lounge,
  Missing,
} from "./pages/index";
import { Routes, Route } from "react-router-dom";
import { RequireAuth } from "./components/index";

const LIST_ROLES = {
  USER: 2001,
  EDITOR: 1984,
  ADMIN: 5150,
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* Rutas publicas */}
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="linkpage" element={<LinkPage />} />
        <Route path="unathourized" element={<Unathourized />} />

        {/*Estas rutas estaran protegidas */}
        <Route element={<RequireAuth allowedRoles={[LIST_ROLES.USER]} />}>
          <Route path="/" element={<Home />} />
        </Route>
        <Route element={<RequireAuth allowedRoles={[LIST_ROLES.EDITOR]} />}>
          <Route path="editor" element={<Editor />} />
        </Route>

        <Route element={<RequireAuth allowedRoles={[LIST_ROLES.ADMIN]} />}>
          <Route path="admin" element={<Admin />} />
        </Route>

        <Route
          element={
            <RequireAuth allowedRoles={[LIST_ROLES.EDITOR, LIST_ROLES.ADMIN]} />
          }
        >
          <Route path="lounge" element={<Lounge />} />
        </Route>
        {/* Atrapar todo */}
        <Route path="*" element={<Missing />} />
      </Route>
    </Routes>
  );
}

export default App;
```

Esto va a contener todas las paginas:
Publicas: login, register, no autorizado, y una pagina de links
privadas: Home, editor, admin, lounge
error: missing

Require.tsx

```tsx
import { useLocation, Outlet, Navigate } from "react-router-dom";
import { useGlobalContext } from "../context/auth.context";

interface RequireAuthProps {
  allowedRoles: number[];
}

export const RequireAuth = ({ allowedRoles }: RequireAuthProps) => {
  const { auth } = useGlobalContext();
  const location = useLocation();

  console.log(auth);

  return auth?.roles.find((role) => allowedRoles.includes(role)) ? (
    <Outlet />
  ) : auth?.username ? (
    <Navigate to="/unathourized" state={{ from: location }} replace />
  ) : (
    <Navigate to="/login" state={{ from: location }} replace />
  );
};
```

Esto funciona asi si, RequireAuth espera un numero en su array ya sea 2001, 1984 o 5150
El auth que contendra los roles buscara si allowedRoles incluya el rol seleccionado
es decir si el usuario pepito tiene un rol 2001 y en requireAuth le pasas un 2001 es decir que lo incluye entra al Outlet que lo llevara a la pagina de home
y luego hago otra validacion mas si auth contiene el user pero no tiene permisos seria un no autorizado o /login en caso que sea undefined

Login.tsx

```tsx
import { Link, useNavigate, useLocation } from "react-router-dom";

const navigate = useNavigate();
const location = useLocation();
const from: string = location.state?.from?.pathname || "/";

//dentro de mi funcion de onSubmit al final de todo colocare
navigate(from, { replace: true });
```

RequireAuth detecta que el usuario no está logueado y lo envía al login:

```ts
<Navigate
  to="/login"
  state={{ from: location }}
  replace
/>
```

Además de enviarlo a /login, guarda la página que intentaba visitar.
Por ejemplo, si quería entrar a:
/admin

```ts
state = {
  from: {
    pathname: "/admin",
  },
};
```

En el Login, recuperas esa información:

```ts
const from = location.state?.from?.pathname || "/";
```

Si existe from, será:
/admin

Si el usuario entró directamente a /login, como no existe from, toma: "/"

Después de iniciar sesión correctamente, haces:

```ts
navigate(from, { replace: true });
```

Si venía de /admin, vuelve a /admin.
Si venía de /editor, vuelve a /editor.
Si entró directamente al login, va a /.

Y cabe destacar que en mis paginas Admin, Editor etc voy a colocar <Link> de react-router-dom para ir de una pagina a otra

## Autenticacion de inicio de session con tokens de acceso y actualizacion JWT

Lo primero que voy a definir va a ser un componente User.tsx

```tsx
import { useEffect, useState } from "react";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { axios } from "../config/axios";

interface UserI {
  roles: number[];
  username: string;
  _id: string;
}

export const User = () => {
  const [users, setUsers] = useState<UserI[]>([]);

  const axiosPrivate = useAxiosPrivate();

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const getUser = async () => {
      try {
        const response = await axiosPrivate.get("/auth/users");

        console.log(response.data);

        isMounted && setUsers(response.data);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          console.log(error);
        }
      }
    };

    getUser();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  return (
    <article>
      <h2>Users list</h2>

      {users.length ? (
        <ul>
          {users.map((user, i) => (
            <li key={i}>{user.username}</li>
          ))}
        </ul>
      ) : (
        <p>No users to display</p>
      )}
    </article>
  );
};
```

Luego voy a definir un hook llamado useRefreshToken

```tsx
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
```

## Explicacion

**useGlobalContext()** u contexto global donde guardas la información del usuario y el accessToken
**instance** tu instancia personalizada de Axios.
**axios** la librería original para usar funciones como axios.isAxiosError().

La funcion refresh va a solicitar un nuevo token de acceso cada vez que el token se vence llamo a esta funcion en cualquier componente puedo probarlo con un simple boton
<button onClick={() => refresh()}>Refresh</button>

**withCredentials: true** significa que el navegador enviará automáticamente la cookie donde está almacenado el Refresh Token.

**setAuth((prev) => {** No reemplazas el estado directamente. Usas la versión funcional. "Tomá el estado anterior (prev) y devolvé el nuevo."

Supongamos que teniamos

```ts
prev = {
  user: {
    id: 1,
    name: "Cristian",
  },
  accessToken: "TOKEN_VIEJO",
};
```

Luego hacemos

```ts
return {
  ...prev,
  accessToken: response.data.accessToken,
};
```

Y el resultado sera:

```ts
{
    user:{
        id:1,
        name:"Cristian"
    },
    accessToken:"TOKEN_NUEVO"
}
```

Luego modifico el axios en mi config/axios.ts

```ts
const BASE_URL = "http://localhost:4000";

export const axiosPrivate = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});
```

Hago un hook useAxiosPrivate.ts

```ts
import { axiosPrivate } from "../config/index";
import useRefreshToken from "./useRefreshToken";
import { useGlobalContext } from "../context/auth.context";
import { useEffect } from "react";

const useAxiosPrivate = () => {
  const refresh = useRefreshToken();
  const { auth } = useGlobalContext();

  useEffect(() => {
    const requestIntercept = axiosPrivate.interceptors.request.use(
      (config) => {
        if (!config.headers["Authorization"]) {
          config.headers["Authorization"] = `Bearer ${auth?.accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error),
    );

    const responseIntercept = axiosPrivate.interceptors.response.use(
      (response) => {
        console.log("Respuesta OK");

        return response;
      },

      async (error) => {
        console.log("Respuesta ERROR", error.response?.status);

        const prevRequest = error?.config;
        if (error?.response?.status === 403 && !prevRequest?.sent) {
          prevRequest.sent = true;
          const newAccessToken = await refresh();
          prevRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
          return axiosPrivate(prevRequest);
        }
        return Promise.reject(error);
      },
    );

    return () => {
      axiosPrivate.interceptors.response.eject(responseIntercept);
      axiosPrivate.interceptors.request.eject(requestIntercept);
    };
  }, [refresh, auth]);
  return axiosPrivate;
};

export default useAxiosPrivate;
```

## Explicacion

Este hook es el encargado de que todas las peticiones protegidas agreguen el Access Token automáticamente y, si este vence, lo renueven sin que el usuario tenga que volver a iniciar sesión.

El request interceptor se ejecuta antes de cada petición.
Pregunta por la autorizacion. ¿Esta petición ya tiene un Authorization?
Si no lo tiene agrega el token auth?.accessToken

Pasa de esto [GET / users] a esto [GET / users Authorization: Bearer gsfgsdafg]

Response interceptor Este interceptor se ejecuta después de recibir la respuesta.
Si todo sale bien devuelve la respuesta, pero si responde mal
El servidor responde 401, 403, 500, 404. Por ejemplo imprime 403
Guardo la peticion original:

```ts
const prevRequest = error.config;
```

Supongamos que el usuario hizo:

```ts
axiosPrivate.get("/users");
```

Pero el token estaba vencido axios guarda esa peticion en prevRquest Contendra algo parecido a:

```ts
{
   url:"/users",
   method:"GET",
   headers:{
      Authorization:"Bearer TOKEN_VIEJO"
   }
}
```

Si el response es un 403 el access token ya no sirve.
Cuando hacemos esto !prevRequest.sent nos estamos evitando de un bucle infinito, sin esa condicion pasaria algo asi: [GET / users 403 -> GET / users 403 -> GET / users 403]
por eso se agrega:

```ts
prevRequest.sent = true;
```

Luego obtengo un nuevo token de acceso const newAccessToken = await refresh();
reemplazo el token viejo por el nuevo

```ts
prevRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
```

## Flujo completo

Usuario hace una petición
axiosPrivate.get("/users")
Request Interceptor
Agrega:
Authorization: Bearer TOKEN_VIEJO
Backend pregunta
¿Token válido?
si -> respuesta ok
no
403 Forbidden
Response Interceptor
Llama a refresh()
GET /refresh
(cookie con Refresh Token)
Backend genera TOKEN_NUEVO
Actualiza el contexto
Reemplaza el Authorization
Bearer TOKEN_NUEVO
Repite automáticamente la petición original
El usuario recibe la respuesta sin notar
que el Access Token había expirado

### Persistencia de usuario

Voy a definir un componente llamado PersisLogin en donde va a persistir mis rutas privadas

PersisLogin.tsx

```tsx
import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import useRefreshToken from "../hooks/useRefreshToken";
import { useGlobalContext } from "../context/auth.context";

export const PersistLogin = () => {
  const [isLoading, setIsLoading] = useState(true);
  const refresh = useRefreshToken();
  const { auth } = useGlobalContext();

  useEffect(() => {
    const verifyRefreshToken = async () => {
      try {
        await refresh();
      } catch (error) {
        if (error instanceof Error) {
          console.log(error.message);
        }
      } finally {
        setIsLoading(false);
      }
    };
    !auth?.accessToken ? verifyRefreshToken() : setIsLoading(false);
  }, []);

  useEffect(() => {
    console.log(`Is loading ${isLoading}`);
    console.log(`at: ${auth?.accessToken}`);
  }, []);

  return <>{isLoading ? <p>Loading..</p> : <Outlet />}</>;
};
```

Luego lo colocare en mis arboles de rutas protegidas que es App.tsx

```tsx
<Routes>
  <Route path="/" element={<Layout />}>
    {/* Rutas publicas */}
    <Route path="login" element={<LoginPage />} />
    <Route path="register" element={<RegisterPage />} />
    <Route path="linkpage" element={<LinkPage />} />
    <Route path="unathourized" element={<Unathourized />} />

    {/*Estas rutas estaran protegidas */}
    <Route element={<PersistLogin />}>
      <Route element={<RequireAuth allowedRoles={[LIST_ROLES.USER]} />}>
        <Route path="/" element={<Home />} />
      </Route>
      <Route element={<RequireAuth allowedRoles={[LIST_ROLES.EDITOR]} />}>
        <Route path="editor" element={<Editor />} />
      </Route>

      <Route element={<RequireAuth allowedRoles={[LIST_ROLES.ADMIN]} />}>
        <Route path="admin" element={<Admin />} />
      </Route>

      <Route
        element={
          <RequireAuth allowedRoles={[LIST_ROLES.EDITOR, LIST_ROLES.ADMIN]} />
        }
      >
        <Route path="lounge" element={<Lounge />} />
      </Route>
    </Route>
    {/* Atrapar todo */}
    <Route path="*" element={<Missing />} />
  </Route>
</Routes>
```

Luego voy a ser un hook para el logout osea el cierre de sesion
useLogout.tsx

```tsx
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
```

Y lo coloco ejemplo en Home.tsx

```tsx
import { Link } from "react-router-dom";
import useLogout from "../../hooks/useLogout";
import { useNavigate } from "react-router-dom";

export const Home = () => {
  const logout = useLogout();
  const navigate = useNavigate();

  const signOut = async () => {
    await logout();
    navigate("/linkpage");
  };

  return (
    <div>
      <Link to="/admin">Admin</Link>
      <Link to="/editor">Edit</Link>

      <button onClick={signOut}>Salir</button>
    </div>
  );
};
```

### CONFIAR EN ESTE DISPOSITVO

-Si bien es opcional pero sirve basicamente si le das checked se loguea y si recargas la persistencia se mantiene en la pagina, pero si no le das checked se loguea pero si persistis la pagina se te vuelve a login y se pierde la sesion

-En auth.context.ts vamos a modicar esto

```ts
interface AuthType {
  auth: Auth | undefined;
  setAuth: React.Dispatch<React.SetStateAction<Auth | undefined>>;
  persist: boolean;
  setPersist: React.Dispatch<React.SetStateAction<boolean>>;
}
```

-En auth.provider.tsx vamos a modificar esto

```ts
  const [persist, setPersist] = useState<boolean>(
    JSON.parse(localStorage.getItem("persist") ?? "false"),
  );

   return (
    <GlobalContext.Provider value={{ auth, setAuth, persist, setPersist }}>
      {children}
    </GlobalContext.Provider>
  );
```

-Luego voy a useLogin.tsx

```tsx
const { setAuth, persist, setPersist } = useGlobalContext();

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
```

-Luego voy a mi PersistLogin.tsx

```tsx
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

return <>{!persist ? <Outlet /> : isLoading ? <p>Loading..</p> : <Outlet />}</>;
```

Y en mi FormLogin.tsx lo agrego

```tsx
const {
  handleSubmit,
  onSubmit,
  control,
  errors,
  error,
  togglePersist,
  persist,
} = useLogin();

<div className="persisCheck">
  <input
    type="checkbox"
    id="persist"
    onChange={togglePersist}
    checked={persist}
  />
  <label htmlFor="persist">Trust This Device</label>
</div>;
```

### Mejores practicas (CABE DESTACAR QUE EN EL BACKEND HAY CAMBIOS)

-En auth.context.ts vamos a mejorarlo de esta forma

```ts
export type Auth = {
  username: string;
  accessToken: string;
};
```

-Luego vamos a descargar este paquete

```bash
pnpm install jwt-decode
```

-Y nos vamos a requireAuth.tsx

```ts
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

```

---
