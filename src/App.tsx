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
import { RequireAuth, PersistLogin } from "./components/index";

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
              <RequireAuth
                allowedRoles={[LIST_ROLES.EDITOR, LIST_ROLES.ADMIN]}
              />
            }
          >
            <Route path="lounge" element={<Lounge />} />
          </Route>
        </Route>
        {/* Atrapar todo */}
        <Route path="*" element={<Missing />} />
      </Route>
    </Routes>
  );
}

export default App;
