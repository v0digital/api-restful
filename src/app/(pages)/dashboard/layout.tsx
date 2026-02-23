// src/app/(pages)/dashboard/layout.tsx
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { DashboardContentWrapper } from '@/components/DashboardContentWrapper';
import { Toaster } from 'sonner';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    const session = await getSession();

    // Proteção de rota ERP
    if (!session) {
        redirect('/login');
    }

    return (
        <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-300 overflow-x-hidden">
            <Header />
            <Sidebar />

            <DashboardContentWrapper>
                {children}
                <Toaster
                    position="top-right"
                    richColors
                    expand={false}
                    theme="system"
                />
            </DashboardContentWrapper>
        </div>
    );
}