import React from 'react';

interface DataStateProps {
    loading: boolean;
    error: string;
    isEmpty: boolean;
    emptyTitle: string;
    emptyMessage?: string;
    onRetry?: () => void;
    children: React.ReactNode;
}

/** Shows loading, error or empty feedback; renders children only when there is data. */
const DataState: React.FC<DataStateProps> = ({ loading, error, isEmpty, emptyTitle, emptyMessage, onRetry, children }) => {
    if (loading) {
        return (
            <div className="py-12 text-center text-slate-500" role="status" aria-live="polite">
                <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />
                Loading...
            </div>
        );
    }
    if (error) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center" role="alert">
                <p className="font-semibold text-red-700">{error}</p>
                {onRetry && <button onClick={onRetry} className="mt-3 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Try again</button>}
            </div>
        );
    }
    if (isEmpty) {
        return (
            <div className="rounded-lg border border-dashed border-slate-300 p-10 text-center">
                <h3 className="text-lg font-semibold text-slate-800">{emptyTitle}</h3>
                {emptyMessage && <p className="mt-1 text-sm text-slate-500">{emptyMessage}</p>}
            </div>
        );
    }
    return <>{children}</>;
};

export default DataState;
