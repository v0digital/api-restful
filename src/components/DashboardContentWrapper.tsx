// src/components/DashboardContentWrapper.tsx
'use client';

import { usePathname } from 'next/navigation';
import { Info } from '@/components/Info';

export function DashboardContentWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    // REGRA: O <Info /> SÓ aparece se o caminho for EXATAMENTE /dashboard
    // Nas demais páginas (profile, settings, etc), ele não será renderizado.
    const isDashboardHome = pathname === '/dashboard';

    return (
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8 px-6 py-8">
            {isDashboardHome && (
                <aside className="w-full md:w-80 shrink-0 animate-in fade-in slide-in-from-left-4 duration-500">
                    <Info />
                </aside>
            )}

            <main className="flex-1 w-full min-w-0 transition-all duration-500">
                {children}
            </main>
        </div>
    );
}