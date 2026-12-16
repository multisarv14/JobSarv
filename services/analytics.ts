import { getApp } from 'firebase/app';
import { getAnalytics, isSupported, logEvent, type Analytics } from 'firebase/analytics';

// Analytics runs only after the visitor accepts the cookie notice, and only
// when a measurement id is configured at build time (VITE_FIREBASE_MEASUREMENT_ID).
export const CONSENT_KEY = 'jobSarv-cookieConsent';

let analytics: Analytics | null = null;

export const getConsent = (): 'accepted' | 'declined' | null => {
    try {
        const v = localStorage.getItem(CONSENT_KEY);
        return v === 'accepted' || v === 'declined' ? v : null;
    } catch {
        return null;
    }
};

export const setConsent = (value: 'accepted' | 'declined') => {
    try { localStorage.setItem(CONSENT_KEY, value); } catch { /* storage blocked */ }
    if (value === 'accepted') void initAnalytics();
};

export const initAnalytics = async () => {
    if (analytics || getConsent() !== 'accepted') return;
    if (!import.meta.env.VITE_FIREBASE_MEASUREMENT_ID) return;
    try {
        if (!(await isSupported())) return;
        analytics = getAnalytics(getApp());
    } catch (error) {
        console.error('Analytics could not start', error);
    }
};

export const trackPage = (page: string) => {
    if (analytics) logEvent(analytics, 'page_view', { page_title: page });
};
