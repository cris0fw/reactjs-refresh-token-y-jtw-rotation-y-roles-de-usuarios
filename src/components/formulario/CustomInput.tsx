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
