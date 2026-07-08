import useRegister from "../../hooks/useRegister";
import CustomInput from "./CustomInput";
import "./form.css";

export const RegisterCustom = () => {
  const { handleSubmit, onSubmit, control, errors } = useRegister();

  return (
    <form className="register-card" onSubmit={handleSubmit(onSubmit)}>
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
      <CustomInput
        name="confirmPassword"
        control={control}
        label="confirmPassword"
        type="password"
        error={errors.confirmPassword}
      />

      <button type="submit">Send</button>
    </form>
  );
};
