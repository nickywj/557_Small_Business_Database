import { useEffect, useState } from "react";

import { searchInventory } from "../services/inventory";
import type { InventorySearchResult } from "../types/inventory";

const DEBOUNCE_MS = 300;

export function useInventorySearch(query: string) {
    const [results, setResults] = useState<InventorySearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const trimmed = query.trim();

        if (!trimmed) {
            setResults([]);
            setLoading(false);
            setError(null);
            return;
        }

        // `cancelled` stops a slow, older response from overwriting a newer one.
        let cancelled = false;
        setLoading(true);

        const timer = setTimeout(async () => {
            try {
                const data = await searchInventory(trimmed);
                if (!cancelled) {
                    setResults(data);
                    setError(null);
                }
            } catch (err) {
                if (!cancelled) {
                    setResults([]);
                    setError(
                        err instanceof Error ? err.message : "Search failed."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }, DEBOUNCE_MS);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [query]);

    return { results, loading, error };
}
