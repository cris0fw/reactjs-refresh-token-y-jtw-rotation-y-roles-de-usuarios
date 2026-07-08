import { Link } from "react-router-dom";

export const Editor = () => {
  return (
    <div>
      <Link to="/admin">Admin</Link>
      <Link to="/lounge">Lounge</Link>
    </div>
  );
};
