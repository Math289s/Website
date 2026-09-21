'use client';

import { useState, useEffect } from 'react';
import { GoogleAnalytics } from '@next/third-parties/google';

export default function CookieBanner() {
  const [consent, setConsent] = useState<boolean | null>(null);

  // Check if the user has already answered
  useEffect(() => {
    const storedConsent = localStorage.getItem('cookie_consent');
    if (storedConsent === 'true') setConsent(true);
    if (storedConsent === 'false') setConsent(false);
  }, []);

  const acceptCookies = () => {
    localStorage.setItem('cookie_consent', 'true');
    setConsent(true);
  };

  const declineCookies = () => {
    localStorage.setItem('cookie_consent', 'false');
    setConsent(false);
  };

  return (
    <>
      {/* Google Analytics is ONLY loaded if consent is true */}
      {consent && <GoogleAnalytics gaId="G-D8FK3HLB9C" />}

      {/* Only show the banner if consent is null (user hasn't chosen yet) */}
      {consent === null && (
        <div className="fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 p-4 shadow-2xl z-50">
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-300 text-center sm:text-left">
              I use Google Analytics to see how many people visit my portfolio. 
              Do you accept cookies for this purpose?
            </p>
            <div className="flex gap-3">
              <button
                onClick={declineCookies}
                className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors"
              >
                Decline
              </button>
              <button
                onClick={acceptCookies}
                className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-500 text-white rounded-md transition-colors"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}