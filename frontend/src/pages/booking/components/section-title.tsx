export function SectionTitle({ children }: { children: React.ReactNode }) {
   return (
      <p className="font-display text-sm font-bold uppercase tracking-widest text-muted-foreground mb-2.5">
         {children}
      </p>
   );
}
