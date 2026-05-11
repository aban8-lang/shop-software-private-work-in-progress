import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';

export function Layout() {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-dark-bg dark:text-slate-100">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8 print:p-0 print:overflow-visible print:bg-white print:text-black">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
