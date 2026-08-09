import type {
   InputHTMLAttributes,
   ReactNode,
   TextareaHTMLAttributes,
} from "react";

const LABEL_CLASSES = "mb-3 block text-xs font-medium text-slate-600";
const CONTROL_CLASSES =
   "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none";

type AdminTextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
   label: ReactNode;
   containerClassName?: string;
};

export function AdminTextField({
   label,
   className,
   containerClassName,
   ...props
}: AdminTextFieldProps) {
   return (
      <label className={containerClassName ?? LABEL_CLASSES}>
         {label}
         <input className={`${CONTROL_CLASSES} ${className ?? ""}`} {...props} />
      </label>
   );
}

type AdminTextAreaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
   label: ReactNode;
};

export function AdminTextAreaField({
   label,
   className,
   ...props
}: AdminTextAreaFieldProps) {
   return (
      <label className={LABEL_CLASSES}>
         {label}
         <textarea className={`${CONTROL_CLASSES} ${className ?? ""}`} {...props} />
      </label>
   );
}

type AdminSelectFieldProps<T extends string> = {
   label: ReactNode;
   value: T;
   onChange: (value: T) => void;
   options: { value: T; label: string }[];
};

export function AdminSelectField<T extends string>({
   label,
   value,
   onChange,
   options,
}: AdminSelectFieldProps<T>) {
   return (
      <label className={LABEL_CLASSES}>
         {label}
         <select
            value={value}
            onChange={(e) => onChange(e.target.value as T)}
            className={CONTROL_CLASSES}
         >
            {options.map((option) => (
               <option key={option.value} value={option.value}>
                  {option.label}
               </option>
            ))}
         </select>
      </label>
   );
}

type AdminCheckboxFieldProps = InputHTMLAttributes<HTMLInputElement> & {
   label: ReactNode;
};

export function AdminCheckboxField({
   label,
   className,
   ...props
}: AdminCheckboxFieldProps) {
   return (
      <label className="mb-4 flex items-center gap-2 text-xs font-medium text-slate-600">
         <input
            type="checkbox"
            className={`h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary ${className ?? ""}`}
            {...props}
         />
         {label}
      </label>
   );
}
