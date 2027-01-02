import type { ReactNode } from "react";

/** A group of questions that belong together, one below the other. */
export const group = "grid grid-cols-1 gap-4";

/** What stands below a field, or in the place of one. */
export const note = "mt-1.75 text-[14px] leading-normal text-pretty";

/** A radio button or a checkbox. */
export const mark = "mt-0.75 size-4.5 flex-none accent-action";

export const questionTitle = "mb-3.5 text-[19px] leading-[1.4] font-semibold tracking-[-0.02em]";

/** One question with its title. A screen reader says the title with each field in it. */
export function Question({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className={`min-w-0 ${group}`}>
      <legend className={questionTitle}>{title}</legend>
      {children}
    </fieldset>
  );
}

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
    <Question title={title}>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer gap-3 rounded-[9px] border border-line-strong p-4 transition-[border-color]
              duration-160 has-checked:border-accent has-checked:bg-panel has-focus-visible:outline-2
              has-focus-visible:outline-offset-3 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              className={`${mark} focus-visible:outline-0`}
              name={name}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>
              <strong className="block font-[590]">{option.title}</strong>
              <small className="mt-1 block text-[14px] leading-[1.45] text-fg-muted">{option.text}</small>
            </span>
          </label>
        ))}
      </div>
    </Question>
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

export function TextField({
  id,
  label,
  isLabelHidden,
  help,
  problem,
  isNumber,
  type = "text",
  onChange,
  ...input
}: TextFieldProps) {
  const words = problem ?? help;
  return (
    <div>
      <label htmlFor={id} className={isLabelHidden ? "sr-only" : "mb-1.75 block text-[15px] font-[550]"}>
        {label}
      </label>
      <input
        {...input}
        id={id}
        type={type}
        inputMode={isNumber ? "numeric" : undefined}
        className={`h-12 w-full rounded-[9px] border border-line-strong bg-raised px-3.5 text-base
          placeholder:text-fg-subtle aria-invalid:border-bad ${isNumber ? "max-w-40" : ""}`}
        spellCheck={false}
        autoCapitalize={type === "email" ? undefined : "none"}
        autoCorrect="off"
        autoComplete="off"
        aria-invalid={problem ? true : undefined}
        aria-describedby={words ? id + "-note" : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {words && (
        <p id={id + "-note"} className={`${note} ${problem ? "text-bad" : "text-fg-muted"}`}>
          {words}
        </p>
      )}
    </div>
  );
}
