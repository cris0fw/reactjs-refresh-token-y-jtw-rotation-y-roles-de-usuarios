import { useNavigate } from "react-router-dom";

export const Unathourized = () => {
  const navigate = useNavigate();
  const goBack = () => navigate(-1);

  return (
    <div>
      <h1>Inautorizado</h1>
      <div>
        <button onClick={goBack}>Back go</button>
      </div>
    </div>
  );
};
