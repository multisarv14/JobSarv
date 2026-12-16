import React from 'react';
import { Page } from '../types';
import { COMPANY } from '../company';

interface Section { heading: string; body: string[]; }

const DOCS: Partial<Record<Page, { title: string; sections: Section[] }>> = {
    [Page.Terms]: {
        title: 'Terms of Use',
        sections: [
            { heading: 'About these terms', body: [`${COMPANY.product} is operated by ${COMPANY.legalName} ("we", "us"). By creating an account or using the site you agree to these terms.`] },
            { heading: 'Accounts', body: ['You must give accurate information and keep your password safe. You are responsible for activity on your account. You must be at least 18 years old to use the site.'] },
            { heading: 'Job seekers', body: ['Applications you send are shared with the employer you apply to. We do not guarantee that you will be shortlisted or hired.'] },
            { heading: 'Employers', body: ['Job posts must be genuine, lawful and not discriminatory. You must not charge candidates any fee for a job listed here. We may review, reject or remove a job post or account that breaks these rules.'] },
            { heading: 'Prohibited use', body: ['No fake listings, spam, scraping, impersonation, or attempts to break or overload the service.'] },
            { heading: 'Liability', body: ['We provide the platform as is. We are not a party to any hiring decision or employment contract between a seeker and an employer, and are not liable for it, to the extent allowed by law.'] },
            { heading: 'Governing law', body: ['These terms are governed by the laws of India. Courts at Pune, Maharashtra have jurisdiction.'] },
            { heading: 'Contact', body: [`${COMPANY.legalName}, ${COMPANY.address}. Email: ${COMPANY.supportEmail}.`] },
        ],
    },
    [Page.Privacy]: {
        title: 'Privacy Policy',
        sections: [
            { heading: 'What we collect', body: ['Account details (name, email, role), profile and resume information you enter, files you upload (such as a resume), job applications and messages, and basic usage data (pages visited, device and browser type).'] },
            { heading: 'How we use it', body: ['To run your account, show jobs, pass your application to the employer you choose, send service emails, keep the site secure, and improve the product.'] },
            { heading: 'Who sees it', body: ['Employers see your application and resume only for jobs you apply to. We use service providers (Google Firebase for sign-in, database, storage, hosting and analytics) to run the site. We do not sell your personal data.'] },
            { heading: 'Storage and security', body: ['Data is stored with Google Firebase. Access is limited by security rules and authentication. No system is perfectly secure, so please use a strong password.'] },
            { heading: 'Your choices', body: [`You can edit your profile, and ask us to delete your account and data by emailing ${COMPANY.supportEmail}. You can decline analytics cookies in the cookie notice.`] },
            { heading: 'Retention', body: ['We keep data while your account is active and for a reasonable period after, unless the law requires longer.'] },
            { heading: 'Contact', body: [`${COMPANY.legalName}, ${COMPANY.address}. Email: ${COMPANY.supportEmail}.`] },
        ],
    },
    [Page.Refund]: {
        title: 'Refund Policy',
        sections: [
            { heading: 'Free use', body: ['Searching and applying for jobs is free for job seekers. Nothing to refund.'] },
            { heading: 'Paid employer plans', body: ['If you buy a paid plan and have not used its paid features, you may ask for a refund within 7 days of purchase. Once job posts or other paid features are used, the plan is not refundable for the used portion.'] },
            { heading: 'Mistaken or duplicate charges', body: ['If you were charged twice or in error, we will refund the extra amount in full.'] },
            { heading: 'How to ask', body: [`Email ${COMPANY.supportEmail} with your account email and payment reference. Approved refunds go back to the original payment method, usually within 7 to 10 working days.`] },
        ],
    },
    [Page.Cookies]: {
        title: 'Cookie Notice',
        sections: [
            { heading: 'What we use', body: ['Essential storage: keeps you signed in and remembers things like saved jobs and your cookie choice. This is needed for the site to work.', 'Analytics: measures page visits so we can improve the site. It runs only if you accept it.'] },
            { heading: 'Your choice', body: ['You can accept or decline analytics in the notice shown on your first visit. To change your choice, clear this site\'s data in your browser and the notice will appear again.'] },
            { heading: 'Contact', body: [`Questions: ${COMPANY.supportEmail}.`] },
        ],
    },
};

const LegalPage: React.FC<{ page: Page }> = ({ page }) => {
    const doc = DOCS[page];
    if (!doc) return null;
    return (
        <div className="bg-white min-h-screen">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
                <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900">{doc.title}</h1>
                <p className="mt-2 text-sm text-gray-400">{COMPANY.legalName} · Last updated {COMPANY.lastUpdated}</p>
                {doc.sections.map(s => (
                    <section key={s.heading} className="mt-8">
                        <h2 className="text-lg font-bold text-gray-900">{s.heading}</h2>
                        {s.body.map((p, i) => <p key={i} className="mt-2 text-gray-600 leading-relaxed">{p}</p>)}
                    </section>
                ))}
            </div>
        </div>
    );
};

export default LegalPage;
