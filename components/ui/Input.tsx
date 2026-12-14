import { cn } from "@/lib/utils";

// Shared field look for input, select and textarea.
export const FIELD =
  "flex h-10 w-full min-w-0 rounded-xl border border-input bg-card px-3.5 text-sm text-foreground shadow-soft transition-[color,box-shadow,border-color] hover:border-primary/30 " +
  "placeholder:text-muted-foreground/80 max-lg:h-11 outline-none " +
  "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25 " +
  "file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1 file:text-[13px] file:font-semibold file:text-secondary-foreground " +
  "disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-danger/20";

export const FIELD_LABEL = "text-[13px] leading-5 font-medium text-foreground";
export const FIELD_ERROR = "text-[13px] leading-5 text-danger";

type Labelled = { label: string; error?: string; hint?: string };

export function Field({ label, error, hint, id, children }: Labelled & { id: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className={FIELD_LABEL}>
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-[13px] text-muted-foreground">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className={FIELD_ERROR}>
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({ label, error, hint, id, name, className, ...props }: React.InputHTMLAttributes<HTMLInputElement> & Labelled) {
  const fieldId = id ?? name ?? label;
  return (
    <Field label={label} error={error} hint={hint} id={fieldId}>
      <input
        id={fieldId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={cn(FIELD, props.type === "file" && "h-auto py-2", className)}
        {...props}
      />
    </Field>
  );
}

export function Textarea({ label, error, hint, id, name, className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & Labelled) {
  const fieldId = id ?? name ?? label;
  return (
    <Field label={label} error={error} hint={hint} id={fieldId}>
      <textarea id={fieldId} name={name} aria-invalid={error ? true : undefined} className={cn(FIELD, "h-auto min-h-24 py-2", className)} {...props} />
    </Field>
  );
}

export function Select({
  label,
  error,
  hint,
  id,
  name,
  className,
  options,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & Labelled & { options: { value: string; label: string }[] }) {
  const fieldId = id ?? name ?? label;
  return (
    <Field label={label} error={error} hint={hint} id={fieldId}>
      <select id={fieldId} name={name} aria-invalid={error ? true : undefined} className={cn(FIELD, className)} {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
