import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { HashLink } from "react-router-hash-link";
import { cn } from "../../utils/cn";

type ButtonVariant = "accent" | "primary" | "ghost";
type ButtonRounded = "full" | "xl";

const VARIANT_STYLES: Record<ButtonVariant, string> = {
   accent: "bg-accent text-white hover:bg-orange-600",
   primary: "bg-primary text-white hover:bg-blue-800",
   ghost: "bg-white/15 backdrop-blur-sm text-white border border-white/30 hover:bg-white/25",
};

const ROUNDED_STYLES: Record<ButtonRounded, string> = {
   full: "rounded-full",
   xl: "rounded-xl",
};

interface ButtonStyleProps {
   variant?: ButtonVariant;
   rounded?: ButtonRounded;
   className?: string;
   children?: ReactNode;
}

type ButtonProps = ButtonStyleProps &
   (
      | ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
      | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)
   );

export function Button({
   variant = "accent",
   rounded = "full",
   className = "",
   children,
   ...props
}: ButtonProps) {
   const classes = cn(
      "inline-flex items-center justify-center gap-2 font-bold transition-all",
      VARIANT_STYLES[variant],
      ROUNDED_STYLES[rounded],
      className,
   );

   if (props.href !== undefined) {
      const { href, ...anchorProps } = props;

      if (href.startsWith("#")) {
         return (
            <HashLink to={href} className={classes} {...anchorProps}>
               {children}
            </HashLink>
         );
      }

      return (
         <Link to={href} className={classes} {...anchorProps}>
            {children}
         </Link>
      );
   }

   return (
      <button className={classes} {...props}>
         {children}
      </button>
   );
}
