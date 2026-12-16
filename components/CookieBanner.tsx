import React, { useState } from 'react';
import { Page } from '../types';
import { getConsent, setConsent } from '../services/analytics';

const CookieBanner: React.FC<{ setCurrentPage: (page: Page) => void }> = ({ setCurrentPage }) => {
    const [visible, setVisible] = useState(() => getConsent() === null);
    if (!visible) return null;

    const choose = (value: 'accepted' | 'declined') => {
        setConsent(value);
        setVisible(false);
    };

    return (
        <div className="fixed bottom-0 inset-x-0 z-50 bg-white border-t border-gray-200 shadow-lg p-4">
            <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                <p className="text-sm text-gray-600">
                    We use essential storage to keep you signed in, and optional analytics to improve JobSarv.{' '}
                    <button onClick={() => setCurrentPage(Page.Cookies)} className="text-indigo-600 underline">Cookie notice</button>
                </p>
                <div className="flex gap-2 shrink-0">
                    <button onClick={() => choose('declined')} className="px-4 py-2 text-sm font-semibold rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">Decline</button>
                    <button onClick={() => choose('accepted')} className="px-4 py-2 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">Accept</button>
                </div>
            </div>
        </div>
    );
};

export default CookieBanner;
