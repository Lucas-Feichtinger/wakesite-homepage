import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "../../utils/cn";
import { INPUT_CLASSES, formLabelClassName, type LabelVariant } from "./form-field-styles";

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
   label: string;
   variant?: LabelVariant;
   labelRight?: ReactNode;
   rightElement?: ReactNode;
   containerClassName?: string;
};

export function FormField({
   label,
   variant = "default",
   labelRight,
   rightElement,
   containerClassName,
   className,
   ...inputProps
}: FormFieldProps) {
   return (
      <div className={containerClassName}>
         <div className="flex items-center justify-between mb-1.5">
            <label className={formLabelClassName(variant)}>{label}</label>
            {labelRight}
         </div>
         <div className="relative">
            <input
               className={cn(INPUT_CLASSES, rightElement ? "pr-11" : false, className)}
               {...inputProps}
            />
            {rightElement}
         </div>
      </div>
   );
}
