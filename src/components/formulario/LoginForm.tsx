import useLogin from "../../hooks/useLogin";
import CustomInput from "./CustomInput";
import "./form.css";

export const LoginCustom = () => {
  const {
    handleSubmit,
    onSubmit,
    control,
    errors,
    error,
    togglePersist,
    persist,
  } = useLogin();

  return (
    <form className="register-card" onSubmit={handleSubmit(onSubmit)}>
      {error ? (
        <h4 style={{ color: "white", marginBottom: "10px" }}>{error}</h4>
      ) : (
        ""
      )}

      <CustomInput
        name="username"
        control={control}
        label="username"
        type="text"
        error={errors.username}
      />

      <CustomInput
        name="password"
        control={control}
        label="password"
        type="password"
        error={errors.password}
      />

      <button type="submit">Login</button>
      <div className="persisCheck">
        <input
          type="checkbox"
          id="persist"
          onChange={togglePersist}
          checked={persist}
        />
        <label htmlFor="persist">Trust This Device</label>
      </div>
    </form>
  );
};
