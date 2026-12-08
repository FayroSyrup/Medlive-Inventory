// label + input. a red star shows when the field is required. error text shows under the input
export default function Field({ label, name, id, type = "text", error, hint, ...rest }) {
  const fieldId = id || name;
  const errId = `${fieldId}-err`;
  return (
    <div className="mb-3">
      <label htmlFor={fieldId} className="label">
        {label}
        {rest.required && <span className="req" aria-hidden="true"> *</span>}
      </label>
      <input
        id={fieldId}
        name={name}
        type={type}
        className="input"
        aria-required={rest.required ? "true" : undefined}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? errId : undefined}
        {...rest}
      />
      {hint && <p className="hint">{hint}</p>}
      {error && <p id={errId} role="alert" className="field-error">{error}</p>}
    </div>
  );
}