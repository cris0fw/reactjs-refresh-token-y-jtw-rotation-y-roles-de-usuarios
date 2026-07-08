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
