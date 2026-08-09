export function BoardIcon({ className }: { className?: string }) {
   return (
      <svg
         viewBox="0 0 24 24"
         fill="none"
         className={className}
         xmlns="http://www.w3.org/2000/svg"
      >
         <path
            d="M4 12c0-4 2.5-7 8-7s8 3 8 7-2.5 7-8 7-8-3-8-7Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
         />
         <path
            d="M9 9.5v5M15 9.5v5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
         />
      </svg>
   );
}
