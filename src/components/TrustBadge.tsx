import React from 'react';
import { ShieldCheck, Lock } from 'lucide-react';

export const TrustBadge: React.FC<{ label?: string }> = ({ label = 'Secured by AES-256 Encryption' }) => {
    return (
        <div className="inline-flex items-center space-x-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full text-xs font-medium border border-emerald-100 shadow-sm transition-all hover:shadow-md hover:bg-emerald-100 cursor-default" title="WCAG 3.0 Compliant Contrast">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <Lock className="h-3 w-3 opacity-70" />
            <span>{label}</span>
        </div>
    );
};
