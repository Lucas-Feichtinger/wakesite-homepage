import { useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "../../utils/cn";
import { INPUT_CLASSES, formLabelClassName, type LabelVariant } from "./form-field-styles";

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
   /** Visible label, linked to the input via `htmlFor`. */
   label: string;
   /** Label colour: `default` (foreground) or `muted`. */
   variant?: LabelVariant;
   /** Content on the right of the label row, e.g. a "forgot password" link. */
   labelRight?: ReactNode;
   /** Element overlaid inside the input on the right (e.g. a show/hide button); adds right padding. */
   rightElement?: ReactNode;
   containerClassName?: string;
   /** Error message shown under the input; also sets aria-invalid. */
   error?: ReactNode;
};

/**
 * Labelled text input. Generates an id when none is given and wires the error message to the
 * input with `aria-describedby`. Other props go to the `<input>`.
 */
export function FormField({
   label,
   variant = "default",
   labelRight,
   rightElement,
   containerClassName,
   className,
   error,
   id,
   ...inputProps
}: FormFieldProps) {
   const generatedId = useId();
   const inputId = id ?? generatedId;
   const errorId = `${inputId}-error`;
   const hasError = error !== undefined && error !== null && error !== false && error !== "";

   return (
      <div className={containerClassName}>
         <div className="flex items-center justify-between mb-1.5">
            <label htmlFor={inputId} className={formLabelClassName(variant)}>
               {label}
            </label>
            {labelRight}
         </div>
         <div className="relative">
            <input
               id={inputId}
               aria-invalid={hasError ? true : undefined}
               aria-describedby={hasError ? errorId : undefined}
               className={cn(INPUT_CLASSES, rightElement ? "pr-11" : false, className)}
               {...inputProps}
            />
            {rightElement}
         </div>
         {hasError && (
            <p id={errorId} className="mt-1.5 text-sm font-semibold text-destructive">
               {error}
            </p>
         )}
      </div>
   );
}
