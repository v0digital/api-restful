// src/app/(pages)/dashboard/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { ContributionGraph } from '@/components/dashboard/ContributionGraph';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { InfraStatus } from '@/components/dashboard/InfraStatus';

export default function DashboardPage() {
    const [data, setData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await fetch('/api/dashboard/stats', { cache: 'no-store' });
                if (res.ok) {
                    const json = await res.json();
                    setData(json);
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchStats();
        const interval = setInterval(fetchStats, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="w-full">
            {/* Header */}
            <div className="mb-6 pb-4">
                <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-50">
                    Painel de Controle
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-100 font-medium">
                    Visão geral de métricas e atividades da plataforma v0 Digital.
                </p>
            </div>

            {/* Gráfico de Contribuição */}
            <div className="mb-8">
                <ContributionGraph />
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Atividades */}
                <RecentActivity
                    activities={data?.activities || []}
                    isLoading={isLoading}
                />

                {/* Sidebar Status */}
                <InfraStatus status={data?.status} />
            </div>
        </div>
    );
}