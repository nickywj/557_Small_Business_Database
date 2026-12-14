import { useEffect, useRef, useState } from "react";

const DEBOUNCE_MS = 300;

// Generic version of useInventorySearch: waits for typing to pause, then calls
// `fetcher`, ignoring responses that arrive after a newer query.
export function useDebouncedSearch<T>(query: string, fetcher: (q: string) => Promise<T[]>) {
    const [results, setResults] = useState<T[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fetcherRef = useRef(fetcher);
    fetcherRef.current = fetcher;

    useEffect(() => {
        const trimmed = query.trim();
        if (!trimmed) {
            setResults([]);
            setLoading(false);
            setError(null);
            return;
        }

        let cancelled = false;
        setLoading(true);
        const timer = setTimeout(async () => {
            try {
                const data = await fetcherRef.current(trimmed);
                if (!cancelled) {
                    setResults(data);
                    setError(null);
                }
            } catch (err) {
                if (!cancelled) {
                    setResults([]);
                    setError(err instanceof Error ? err.message : "Search failed.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }, DEBOUNCE_MS);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [query]);

    return { results, loading, error };
}
