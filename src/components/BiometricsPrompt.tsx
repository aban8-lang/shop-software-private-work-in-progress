import React, { useState } from 'react';
import { Fingerprint, CheckCircle } from 'lucide-react';

export const BiometricsPrompt: React.FC<{ onAuthenticated: () => void }> = ({ onAuthenticated }) => {
    const [status, setStatus] = useState<'idle' | 'authenticating' | 'success'>('idle');

    const handleAuthenticate = async () => {
        setStatus('authenticating');
        // WebAuthn API stub simulation
        setTimeout(() => {
            setStatus('success');
            setTimeout(onAuthenticated, 800);
        }, 1500);
    };

    return (
        <div className="flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 max-w-sm mx-auto shadow-md">
            <div 
                className={`p-4 rounded-full mb-4 transition-all duration-500 cursor-pointer ${
                    status === 'idle' ? 'bg-blue-100 text-blue-600 hover:scale-105 shadow-inner' : 
                    status === 'authenticating' ? 'bg-blue-100 text-blue-400 animate-pulse' : 
                    'bg-emerald-100 text-emerald-600 rotate-[360deg]'
                }`}
                onClick={status === 'idle' ? handleAuthenticate : undefined}
                role="button"
                aria-label="Scan Fingerprint"
            >
                {status === 'success' ? <CheckCircle className="h-10 w-10" /> : <Fingerprint className="h-10 w-10" />}
            </div>
            
            <h3 className="text-lg font-medium text-slate-900 dark:text-white">
                {status === 'idle' ? 'Verify your identity' : 
                 status === 'authenticating' ? 'Awaiting biometrics...' : 
                 'Identity Verified'}
            </h3>
            <p className="text-sm text-slate-500 text-center mt-2">
                Use FaceID or Fingerprint to authorize this sensitive action.
            </p>
        </div>
    );
};
