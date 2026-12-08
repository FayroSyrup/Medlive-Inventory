"use client";
import { useState } from "react";

const eye = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const eyeOff = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M17.94 17.94A10.9 10.9 0 0 1 12 19C5 19 1 12 1 12a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A10.9 10.9 0 0 1 12 5c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24" />
    <path d="M1 1l22 22" />
  </svg>
);

export default function PasswordField({ label, name = "password", id, error, showLabel, hideLabel, ...rest }) {
  const [show, setShow] = useState(false);
  const fieldId = id || name;
  const errId = `${fieldId}-err`;
  return (
    <div className="mb-3">
      <label htmlFor={fieldId} className="label">
        {label}
        {rest.required && <span className="req" aria-hidden="true"> *</span>}
      </label>
      <div className="pw-wrap">
        <input
          id={fieldId}
          name={name}
          type={show ? "text" : "password"}
          className="input"
          aria-required={rest.required ? "true" : undefined}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? errId : undefined}
          {...rest}
        />
        <button type="button" className="pw-toggle" onClick={() => setShow(!show)} aria-pressed={show} aria-label={show ? hideLabel : showLabel}>
          {show ? eyeOff : eye}
        </button>
      </div>
      {error && <p id={errId} role="alert" className="field-error">{error}</p>}
    </div>
  );
}