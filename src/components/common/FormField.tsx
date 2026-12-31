export interface TextFieldSpec {
  readonly id: string;
  readonly name: string;
  readonly label: string;
  readonly placeholder: string;
  readonly maxLength: number;
  readonly autoComplete?: string;
  readonly multilineRows?: number;
}

export interface FormFieldProps {
  readonly spec: TextFieldSpec;
  readonly value: string;
  readonly error?: string;
  readonly onChange: (nextValue: string) => void;
}

export default function FormField({
  spec,
  value,
  error,
  onChange,
}: FormFieldProps) {
  const errorId = error ? `${spec.id}-error` : undefined;

  return (
    <div className="field">
      <label htmlFor={spec.id}>{spec.label}</label>
      {spec.multilineRows ? (
        <textarea
          id={spec.id}
          name={spec.name}
          value={value}
          rows={spec.multilineRows}
          maxLength={spec.maxLength}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          onChange={(event) => onChange(event.target.value)}
          placeholder={spec.placeholder}
        />
      ) : (
        <input
          id={spec.id}
          name={spec.name}
          type="text"
          value={value}
          maxLength={spec.maxLength}
          autoComplete={spec.autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          onChange={(event) => onChange(event.target.value)}
          placeholder={spec.placeholder}
        />
      )}
      {error ? (
        <p className="field-error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
