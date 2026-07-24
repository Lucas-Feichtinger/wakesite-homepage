export function SectionTitle({ children }: { children: React.ReactNode }) {
   return (
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2.5">
         {children}
      </p>
   );
}
