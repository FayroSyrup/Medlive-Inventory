// label + input together. id defaults to name
export default function Field({ label, name, id, type = "text", ...rest }) {
  const fieldId = id || name;
  return (
    <div className="mb-3">
      <label htmlFor={fieldId} className="label">{label}</label>
      <input id={fieldId} name={name} type={type} className="input" {...rest} />
    </div>
  );
}