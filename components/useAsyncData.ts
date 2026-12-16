import { useCallback, useEffect, useState } from 'react';

export interface AsyncData<T> {
    data: T[];
    loading: boolean;
    error: string;
    reload: () => void;
}

/** Runs a loader and exposes loading / error / data state for list screens. */
export function useAsyncData<T>(loader: () => Promise<T[]>, deps: unknown[] = []): AsyncData<T> {
    const [data, setData] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [tick, setTick] = useState(0);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError('');
        loader()
            .then(result => { if (active) setData(result); })
            .catch(err => {
                console.error('Failed to load data:', err);
                if (active) setError('Could not load data. Please check your connection and try again.');
            })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [...deps, tick]);

    const reload = useCallback(() => setTick(value => value + 1), []);
    return { data, loading, error, reload };
}
