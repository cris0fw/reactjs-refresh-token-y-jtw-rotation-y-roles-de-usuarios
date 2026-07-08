import { Link } from "react-router-dom";
import { User } from "../../components/index";

export const Admin = () => {
  return (
    <div>
      <Link to="/lounge">Lounge</Link>
      <Link to="/editor">Edite</Link>
      <Link to="/">Home</Link>

      <User />
    </div>
  );
};
