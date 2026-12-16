import React, { useState } from 'react';
import { Mail, MapPin, Send } from 'lucide-react';
import { COMPANY } from '../company';

const AboutContactPage: React.FC = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');

    // The form opens the visitor's mail app with the message filled in (no backend needed).
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const body = `${message}\n\n${name}\n${email}`;
        window.location.href = `mailto:${COMPANY.supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    const inputClass = 'w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500';

    return (
        <div className="bg-white min-h-screen">
            <section className="py-16 md:py-20 bg-indigo-900 text-white">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl md:text-5xl font-extrabold mb-6 leading-tight">About {COMPANY.product}</h1>
                    <p className="text-lg md:text-xl text-indigo-100 leading-relaxed">
                        {COMPANY.product} is a job portal built by {COMPANY.legalName}, based in Pune. We connect job seekers with employers,
                        so candidates can find and apply for roles, and employers can post jobs and manage applications in one place.
                    </p>
                    <p className="mt-4 text-indigo-200 leading-relaxed">
                        We are a new platform and are growing with our first employers and job seekers. Tell us what would make it better.
                    </p>
                </div>
            </section>

            <section className="py-16">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-gray-50 rounded-3xl p-6 md:p-12 border border-gray-100">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div>
                                <h2 className="text-2xl md:text-3xl font-bold mb-4 text-gray-900">Contact us</h2>
                                <p className="text-gray-500 mb-8">Questions, feedback or support. We will reply by email.</p>
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm"><Mail className="h-6 w-6" /></div>
                                        <div>
                                            <p className="text-sm text-gray-400 font-medium">Email</p>
                                            <a href={`mailto:${COMPANY.supportEmail}`} className="text-lg font-bold text-gray-900 break-all">{COMPANY.supportEmail}</a>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm"><MapPin className="h-6 w-6" /></div>
                                        <div>
                                            <p className="text-sm text-gray-400 font-medium">{COMPANY.legalName}</p>
                                            <p className="text-lg font-bold text-gray-900">{COMPANY.address}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-lg space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                                    <input required type="text" value={name} onChange={e => setName(e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                                    <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Subject</label>
                                    <input required type="text" value={subject} onChange={e => setSubject(e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Message</label>
                                    <textarea required rows={4} value={message} onChange={e => setMessage(e.target.value)} className={inputClass}></textarea>
                                </div>
                                <button type="submit" className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 flex items-center justify-center gap-2">
                                    Send by email <Send className="h-4 w-4" />
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default AboutContactPage;
