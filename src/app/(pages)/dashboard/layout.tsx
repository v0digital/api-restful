// src/app/(pages)/dashboard/layout.tsx
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar'; // 1. Importe o Sidebar aqui
import { Info } from '@/components/Info';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    const session = await getSession();

    // Proteção de rota simples e eficaz
    if (!session) {
        redirect('/login');
    }

    return (
        <div className="min-h-screen bg-white dark:bg-gray-950">
            <Header />
            <Sidebar />

            <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8 px-6 py-8">
                <Info />
                <main className="flex-1 w-full min-w-0">
                    {children}
                </main>
            </div>
        </div>
    );
}