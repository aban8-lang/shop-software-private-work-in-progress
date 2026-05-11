import React from 'react';
import { TrendingUp, Activity, PieChart } from 'lucide-react';

export const DashboardInsights: React.FC = () => {
    return (
        <div className="p-6 bg-white dark:bg-slate-900 rounded-xl shadow-sm space-y-6">
            <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                Financial Wellness
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 border border-slate-100 dark:border-slate-800 rounded-lg flex items-center justify-between transition-transform hover:scale-[1.02]">
                    <div>
                        <p className="text-sm text-slate-500 animate-pulse">Net Income</p>
                        <p className="text-xl font-semibold text-slate-800 dark:text-slate-100">₹1,24,500</p>
                    </div>
                    <Activity className="h-8 w-8 text-emerald-500" />
                </div>
                
                <div className="p-4 border border-slate-100 dark:border-slate-800 rounded-lg flex items-center justify-between transition-transform hover:scale-[1.02]">
                    <div>
                        <p className="text-sm text-slate-500">Upcoming Deductions</p>
                        <p className="text-xl font-semibold text-slate-800 dark:text-slate-100">₹15,200</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-amber-500" />
                </div>

                <div className="p-4 border border-slate-100 dark:border-slate-800 rounded-lg flex items-center justify-between transition-transform hover:scale-[1.02]">
                    <div>
                        <p className="text-sm text-slate-500">Health Score</p>
                        <p className="text-xl font-semibold text-indigo-600 dark:text-indigo-400">Excellent</p>
                    </div>
                    <PieChart className="h-8 w-8 text-blue-500" />
                </div>
            </div>
        </div>
    );
};
