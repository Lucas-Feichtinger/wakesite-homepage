export function DescriptionBlock({ description }: { description?: string }) {
   if (!description) return null;

   const [intro, bulletBlock] = description.split(/\n\s*\n/, 2);
   const bullets = bulletBlock
      ?.split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

   return (
      <div className="text-sm text-muted-foreground space-y-2">
         <p>{intro}</p>
         {bullets && bullets.length > 0 && (
            <ul className="list-disc list-inside space-y-1">
               {bullets.map((bullet, index) => (
                  <li key={index}>{bullet}</li>
               ))}
            </ul>
         )}
      </div>
   );
}
