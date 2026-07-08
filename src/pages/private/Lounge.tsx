import { Link } from "react-router-dom";

export const Lounge = () => {
  return (
    <div>
      <Link to="/admin">Admin</Link>
      <Link to="/editor">Editor</Link>
    </div>
  );
};
