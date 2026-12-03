import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { HashLink } from "react-router-hash-link";
import { cn } from "../../utils/cn";

type ButtonVariant = "accent" | "primary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";
/** Kept so existing callers compile; the Race kit is square, so it has no effect. */
type ButtonRounded = "full" | "xl";

interface ButtonStyleProps {
   /**
    * accent (default): yellow fill with teal text, the primary CTA. primary: teal fill with sand
    * text. outline: teal frame on a transparent fill. ghost: sand frame and text, only for dark
    * backgrounds (inside `.back-office` it is restyled for light surfaces).
    */
   variant?: ButtonVariant;
   size?: ButtonSize;
   /** No-op, accepted for backwards compatibility. */
   rounded?: ButtonRounded;
   /** Full-width block button. Insets itself so the skew and hard shadow stay inside the container. */
   full?: boolean;
   className?: string;
   children?: ReactNode;
}

type ButtonProps = ButtonStyleProps &
   (
      | ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
      | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)
   );

/**
 * Race kit button: skewed parallelogram with a hard shadow that collapses on press.
 * Renders a `<button>` by default; with `href` it renders a router `Link`, or a `HashLink` when
 * the href starts with `#`. Remaining props go to the rendered element. Disabled buttons use a
 * muted look; in `.back-office` the skew and shadow are removed.
 */
export function Button({
   variant = "accent",
   size = "md",
   rounded,
   full = false,
   className = "",
   children,
   ...props
}: ButtonProps) {
   void rounded;
   const classes = cn("race-btn", className);
   const label = <span className="race-btn-label">{children}</span>;

   if (props.href !== undefined) {
      const { href, ...anchorProps } = props;

      if (href.startsWith("#")) {
         return (
            <HashLink
               to={href}
               className={classes}
               data-variant={variant}
               data-size={size}
               data-full={full || undefined}
               {...anchorProps}
            >
               {label}
            </HashLink>
         );
      }

      return (
         <Link
            to={href}
            className={classes}
            data-variant={variant}
            data-size={size}
            data-full={full || undefined}
            {...anchorProps}
         >
            {label}
         </Link>
      );
   }

   return (
      <button
         className={classes}
         data-variant={variant}
         data-size={size}
         data-full={full || undefined}
         {...props}
      >
         {label}
      </button>
   );
}
