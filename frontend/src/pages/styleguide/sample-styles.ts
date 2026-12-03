// Shared class strings for the styleguide samples.
// Radii, borders, shadows and fonts are not here on purpose: they come from the Race kit rules
// in styleguide.css ([data-sg-style="race"]) through the sg-* classes.

/** Visible keyboard focus; --sg-focus is set per context (dark on light, light on dark). */
export const focusRing =
   "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sg-focus)";

/** Marks content placed on the dark palette colour: switches the focus and shadow colours. */
export const onDarkScope = "sg-dark";
