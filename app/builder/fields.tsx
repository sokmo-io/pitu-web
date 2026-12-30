import type { ReactNode } from "react";

/** Two answers beside each other. The chosen one has the frame in colour, and the round mark says it without colour. */
export function Choices<T extends string>({
  name,
  title,
  options,
  value,
  onChange,
}: {
  name: string;
  title: string;
  options: { value: T; title: string; text: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend>{title}</legend>
      <div className="choices">
        {options.map((option) => (
          <label key={option.value} className="choice">
            <input type="radio" name={name} checked={value === option.value} onChange={() => onChange(option.value)} />
            <span>
              <strong>{option.title}</strong>
              <small>{option.text}</small>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export interface TextFieldProps {
  id: string;
  label: string;
  /** The question above already says it. A screen reader still needs the name. */
  isLabelHidden?: boolean;
  help?: ReactNode;
  problem?: string;
  value: string;
  placeholder?: string;
  /** A number of a few digits: a short field, and the digits on a phone. */
  isNumber?: boolean;
  type?: "text" | "email";
  onChange: (value: string) => void;
}

export function TextField({ id, label, isLabelHidden, help, problem, isNumber, type = "text", onChange, ...input }: TextFieldProps) {
  const note = problem ?? help;
  return (
    <div className="field">
      <label htmlFor={id} className={isLabelHidden ? "sr-only" : undefined}>
        {label}
      </label>
      <input
        {...input}
        id={id}
        type={type}
        inputMode={isNumber ? "numeric" : undefined}
        className={isNumber ? "short" : undefined}
        spellCheck={false}
        autoCapitalize={type === "email" ? undefined : "none"}
        autoCorrect="off"
        autoComplete="off"
        aria-invalid={problem ? true : undefined}
        aria-describedby={note ? id + "-note" : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {note && (
        <p id={id + "-note"} className={problem ? "wrong" : undefined}>
          {note}
        </p>
      )}
    </div>
  );
}
