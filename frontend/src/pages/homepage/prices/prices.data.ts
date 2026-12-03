export const FEATURED_PACKAGES = [
   {
      i18nKey: "liftRental",
      backendCode: "RENTAL",
      /** The highlighted package is rendered as a dark Card with a yellow tag. */
      highlighted: false,
      buttonVariant: "primary" as const,
   },
   {
      i18nKey: "threeHour",
      backendCode: "LIMITED_3H",
      highlighted: true,
      buttonVariant: "accent" as const,
   },
   {
      i18nKey: "priority",
      backendCode: "PRIORITY",
      highlighted: false,
      buttonVariant: "primary" as const,
   },
];
