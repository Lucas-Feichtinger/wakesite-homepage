import { useCallback, useEffect, useState } from "react";

export function useCrudResource<T extends { id: string }>(
   loadFn: () => Promise<T[]>,
) {
   const [items, setItems] = useState<T[]>([]);
   // Starts as loading because the initial load is kicked off on mount.
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);

   const load = useCallback(() => {
      return loadFn()
         .then(setItems)
         .catch((err) => setError(err instanceof Error ? err.message : String(err)))
         .finally(() => setLoading(false));
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, []);

   const reload = useCallback(() => {
      setLoading(true);
      setError(null);
      return load();
   }, [load]);

   useEffect(() => {
      void load();
   }, [load]);

   const addItem = useCallback((item: T) => setItems((prev) => [...prev, item]), []);

   const replaceItem = useCallback(
      (item: T) =>
         setItems((prev) => prev.map((existing) => (existing.id === item.id ? item : existing))),
      [],
   );

   const removeItem = useCallback(
      (id: string) => setItems((prev) => prev.filter((item) => item.id !== id)),
      [],
   );

   return { items, setItems, loading, error, setError, reload, addItem, replaceItem, removeItem };
}
