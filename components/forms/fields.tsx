"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";

type Base = {
  label: string;
  hint?: string;
  error?: FieldError;
  optionalLabel?: string;
  reg: UseFormRegisterReturn;
};

function describedBy(hintId: string, errId: string, hint?: string, error?: FieldError) {
  return [hint ? hintId : null, error ? errId : null].filter(Boolean).join(" ") || undefined;
}

export function TextField({
  label,
  hint,
  error,
  optionalLabel,
  reg,
  list,
  ...rest
}: Base & Omit<InputHTMLAttributes<HTMLInputElement>, "name"> & { list?: string }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errId = `${id}-err`;
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {optionalLabel && <span className="ms-2 text-sm font-normal text-muted">{optionalLabel}</span>}
      </label>
      <input
        id={id}
        className="field-input"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hintId, errId, hint, error)}
        list={list}
        {...rest}
        {...reg}
      />
      {hint && <p id={hintId} className="field-hint">{hint}</p>}
      {error?.message && <p id={errId} className="field-error">{error.message}</p>}
    </div>
  );
}

export function SelectField({
  label,
  hint,
  error,
  optionalLabel,
  reg,
  options,
  placeholder,
}: Base & { options: { value: string; label: string }[]; placeholder: string }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errId = `${id}-err`;
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {optionalLabel && <span className="ms-2 text-sm font-normal text-muted">{optionalLabel}</span>}
      </label>
      <select
        id={id}
        className="field-input appearance-none bg-[length:12px] bg-no-repeat pe-10 rtl:bg-[position:left_14px_center] ltr:bg-[position:right_14px_center]"
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%230b0b0c' stroke-width='1.5'/%3E%3C/svg%3E\")" }}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hintId, errId, hint, error)}
        {...reg}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {hint && <p id={hintId} className="field-hint">{hint}</p>}
      {error?.message && <p id={errId} className="field-error">{error.message}</p>}
    </div>
  );
}

export function RadioGroup({
  legend,
  options,
  reg,
  optionalLabel,
  hint,
}: {
  legend: string;
  options: { value: string; label: string }[];
  reg: UseFormRegisterReturn;
  optionalLabel?: string;
  hint?: string;
}) {
  const id = useId();
  return (
    <fieldset aria-describedby={hint ? `${id}-hint` : undefined}>
      <legend className="field-label">
        {legend}
        {optionalLabel && <span className="ms-2 text-sm font-normal text-muted">{optionalLabel}</span>}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="relative cursor-pointer">
            <input type="radio" value={o.value} className="peer sr-only" {...reg} />
            <span className="flex min-h-[46px] items-center rounded-sm border border-line bg-white px-4 text-[0.95rem] transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-dark">
              {o.label}
            </span>
          </label>
        ))}
      </div>
      {hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
    </fieldset>
  );
}

export function CheckboxField({ label, reg, error, children }: { label: string; reg: UseFormRegisterReturn; error?: FieldError; children?: ReactNode }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          className="mt-1 h-5 w-5 shrink-0 accent-ink"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          {...reg}
        />
        <label htmlFor={id} className="text-[0.95rem]">{label}{children}</label>
      </div>
      {error?.message && <p id={`${id}-err`} className="field-error">{error.message}</p>}
    </div>
  );
}

export function CheckboxGroup({
  legend,
  options,
  reg,
  optionalLabel,
  hint,
}: {
  legend: string;
  options: { value: string; label: string }[];
  reg: UseFormRegisterReturn;
  optionalLabel?: string;
  hint?: string;
}) {
  const id = useId();
  return (
    <fieldset aria-describedby={hint ? `${id}-hint` : undefined}>
      <legend className="field-label">
        {legend}
        {optionalLabel && <span className="ms-2 text-sm font-normal text-muted">{optionalLabel}</span>}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="relative cursor-pointer">
            <input type="checkbox" value={o.value} className="peer sr-only" {...reg} />
            <span className="flex min-h-[46px] items-center rounded-sm border border-line bg-white px-4 text-[0.95rem] transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-dark">
              {o.label}
            </span>
          </label>
        ))}
      </div>
      {hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
    </fieldset>
  );
}

/** קבוצת כפתורי בחירה עם שגיאה (לשדות חובה) */
export function RequiredRadio({
  legend,
  options,
  reg,
  error,
  hint,
}: {
  legend: string;
  options: { value: string; label: string }[];
  reg: UseFormRegisterReturn;
  error?: FieldError;
  hint?: string;
}) {
  const id = useId();
  return (
    <fieldset aria-describedby={[hint ? `${id}-hint` : "", error ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined} aria-invalid={error ? true : undefined}>
      <legend className="field-label">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="relative cursor-pointer">
            <input type="radio" value={o.value} className="peer sr-only" {...reg} />
            <span className={`flex min-h-[46px] items-center rounded-sm border bg-white px-4 text-[0.95rem] transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-dark ${error ? "border-error" : "border-line"}`}>
              {o.label}
            </span>
          </label>
        ))}
      </div>
      {hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
      {error?.message && <p id={`${id}-err`} className="field-error">{error.message}</p>}
    </fieldset>
  );
}
