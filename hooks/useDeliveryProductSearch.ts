import { useEffect, useState } from "react";

import { searchDeliveryProducts } from "../services/deliveries";
import type { DeliveryProductOption } from "../types/delivery";

const DEBOUNCE_MS = 300;

// Same debounce/cancel pattern as useInventorySearch, but returns the extra
// fields the delivery form needs (shelf life, supplier price).
export function useDeliveryProductSearch(
    query: string,
    supplierId: number | null
) {
    const [results, setResults] = useState<DeliveryProductOption[]>([]);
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

        let cancelled = false;
        setLoading(true);

        const timer = setTimeout(async () => {
            try {
                const data = await searchDeliveryProducts(trimmed, supplierId);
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
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }, DEBOUNCE_MS);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [query, supplierId]);

    return { results, loading, error };
}
