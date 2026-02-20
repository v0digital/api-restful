// src/app/(pages)/dashboard/page.tsx
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Database, Server, GitCommit, ShieldCheck, Activity, Clock, Info } from 'lucide-react';
import { Badge, Skeleton } from '@/components/ui';

type ActivityLog = {
    id: string;
    action: string;
    resource: string;
    createdAt: string;
    user?: { name: string };
};

type Stats = {
    activities: ActivityLog[];
    heatmap: Record<string, number>;
    status: {
        database: string;
        api: string;
        version: string;
    };
};

export default function DashboardPage() {
    const [data, setData] = useState<Stats | null>(null);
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

    const { weeks, monthLabels } = useMemo(() => {
        const weeksArr = [];
        const today = new Date();
        const start = new Date(today);
        start.setDate(today.getDate() - 364);

        const firstSunday = new Date(start);
        firstSunday.setDate(start.getDate() - start.getDay());

        const labels: { label: string; index: number }[] = [];
        let currentMonth = -1;

        for (let w = 0; w < 53; w++) {
            const week = [];
            for (let d = 0; d < 7; d++) {
                const day = new Date(firstSunday);
                day.setDate(firstSunday.getDate() + (w * 7) + d);

                // Formatação manual YYYY-MM-DD para evitar erro de fuso horário
                const y = day.getFullYear();
                const m = String(day.getMonth() + 1).padStart(2, '0');
                const dd = String(day.getDate()).padStart(2, '0');
                const dateStr = `${y}-${m}-${dd}`;

                if (day.getMonth() !== currentMonth && d === 0) {
                    labels.push({
                        label: day.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''),
                        index: w
                    });
                    currentMonth = day.getMonth();
                }

                week.push({
                    date: dateStr,
                    count: data?.heatmap?.[dateStr] || 0
                });
            }
            weeksArr.push(week);
        }
        return { weeks: weeksArr, monthLabels: labels };
    }, [data?.heatmap]);

    const getHeatmapColor = (count: number) => {
        if (!count || count === 0) return 'bg-gray-100 dark:bg-gray-900';
        if (count < 2) return 'bg-green-200 dark:bg-green-900/30';
        if (count < 5) return 'bg-green-400 dark:bg-green-700/50';
        if (count < 8) return 'bg-green-600 dark:bg-green-600';
        return 'bg-green-800 dark:bg-green-400';
    };

    const getTimeAgo = (date: string) => {
        const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
        if (seconds < 60) return 'agora mesmo';
        if (seconds < 3600) return `há ${Math.floor(seconds / 60)}m`;
        return `há ${Math.floor(seconds / 3600)}h`;
    };

    return (
        <div className="w-full">
            {/* Header */}
            <div className="mb-6 pb-4 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-50">
                        Painel de Controle
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-100 font-medium">
                        Visão geral de métricas e atividades da plataforma v0 Digital.
                    </p>
                </div>
            </div>

            {/* Gráfico de Contribuição Estilo GitHub */}
            <div className="mb-8 p-6 border rounded-lg border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-sm font-bold text-gray-800 dark:text-gray-50 flex items-center gap-2 uppercase tracking-tighter">
                        <Activity className="w-4 h-4 text-gray-400" />
                        {Object.values(data?.heatmap || {}).reduce((a, b) => a + b, 0)} contribuições no último ano
                    </h3>
                </div>

                <div className="w-full flex flex-col select-none overflow-x-auto">
                    {/* Cabeçalho de Meses Dinâmico */}
                    <div className="relative h-4 mb-2 ml-8">
                        {monthLabels.map((m, i) => (
                            <span
                                key={i}
                                className="absolute text-[10px] font-bold text-gray-400 uppercase"
                                style={{ left: `${m.index * 14.5}px` }}
                            >
                                {m.label}
                            </span>
                        ))}
                    </div>

                    <div className="flex gap-2">
                        {/* Dias Semana Lateral */}
                        <div className="flex flex-col justify-between text-[9px] text-gray-400 h-24 py-1 w-6 uppercase font-bold">
                            <span>Seg</span>
                            <span>Qua</span>
                            <span>Sex</span>
                        </div>

                        {/* Grid de Semanas */}
                        <div className="flex gap-1">
                            {isLoading ? (
                                Array.from({ length: 53 }).map((_, wi) => (
                                    <div key={wi} className="flex flex-col gap-1">
                                        {Array.from({ length: 7 }).map((_, di) => (
                                            <div key={di} className="w-2.5 h-2.5 rounded-xs bg-gray-50 dark:bg-gray-900 animate-pulse" />
                                        ))}
                                    </div>
                                ))
                            ) : (
                                weeks.map((week, wi) => (
                                    <div key={wi} className="flex flex-col gap-1">
                                        {week.map((day, di) => (
                                            <div
                                                key={di}
                                                title={`${day.date}: ${day.count} contribuições`}
                                                className={`w-2.5 h-2.5 rounded-xs transition-colors duration-200 border border-black/5 dark:border-white/5 ${getHeatmapColor(day.count)}`}
                                            />
                                        ))}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Sincronização em tempo real</span>
                        <div className="flex items-center gap-1.5 text-[10px] text-gray-500 font-bold uppercase">
                            <span>Less</span>
                            <div className="flex gap-1">
                                {[0, 1, 4, 7, 10].map((v) => (
                                    <div key={v} className={`w-2.5 h-2.5 rounded-xs ${getHeatmapColor(v)}`} />
                                ))}
                            </div>
                            <span>More</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Coluna Principal: Atividades Recentes */}
                <div className="flex-1 space-y-6">
                    <h2 className="text-sm font-bold text-gray-800 dark:text-gray-50 uppercase tracking-widest flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        Atividade recente
                    </h2>

                    <div className="relative border-l border-gray-200 dark:border-gray-800 ml-3 pl-6 space-y-8">
                        {!data?.activities || data.activities.length === 0 ? (
                            <p className="text-sm text-gray-400">Nenhuma atividade registrada hoje.</p>
                        ) : (
                            data.activities.map((log) => (
                                <div key={log.id} className="relative group">
                                    <div className="absolute -left-8.5 bg-white dark:bg-gray-950 p-1 rounded-full border border-gray-200 dark:border-gray-800">
                                        <GitCommit className="w-4 h-4 text-gray-400 dark:text-gray-200" />
                                    </div>
                                    <div className="p-5 border rounded-lg border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 hover:bg-gray-50 dark:hover:bg-gray-900/30 transition-all">
                                        <div className="flex items-center gap-2 mb-2">
                                            <p className="text-sm font-bold text-gray-800 dark:text-gray-50">
                                                {log.user?.name || 'Sistema'}
                                            </p>
                                            <Badge className="bg-gray-800 dark:bg-gray-50! text-white dark:text-gray-950 border-transparent text-[9px] font-black uppercase tracking-tighter">
                                                {log.action}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-gray-400 dark:text-gray-200 leading-relaxed font-medium">
                                            Processamento de {log.resource} concluído com êxito.
                                        </p>
                                        <div className="flex items-center gap-1.5 text-[10px] text-gray-400 mt-4 font-bold uppercase tracking-widest">
                                            <div className="w-1 h-1 rounded-full bg-green-500"></div>
                                            {getTimeAgo(log.createdAt)}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Sidebar Status */}
                <div className="w-full lg:w-72 shrink-0 space-y-6">
                    <div className="p-5 border rounded-lg border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-xs">
                        <h2 className="text-xs font-bold mb-5 text-gray-800 dark:text-gray-50 uppercase tracking-widest">Status da Infra</h2>
                        <ul className="space-y-5">
                            <li className="flex justify-between items-center">
                                <span className="flex items-center gap-2 text-gray-500 dark:text-gray-100 font-bold text-[10px] uppercase">
                                    <Database className="w-3.5 h-3.5" />
                                    Database
                                </span>
                                <Badge variant="outline" className={`text-[10px] font-bold border-gray-200 dark:border-gray-800 ${data?.status.database === 'online' ? 'text-green-500' : 'text-red-500'}`}>
                                    {data?.status.database === 'online' ? '● ONLINE' : '○ OFFLINE'}
                                </Badge>
                            </li>
                            <li className="flex justify-between items-center">
                                <span className="flex items-center gap-2 text-gray-500 dark:text-gray-100 font-bold text-[10px] uppercase">
                                    <Server className="w-3.5 h-3.5" />
                                    API Core
                                </span>
                                <Badge variant="outline" className="text-[10px] font-bold border-gray-200 dark:border-gray-800 text-green-500">
                                    ● ONLINE
                                </Badge>
                            </li>
                        </ul>
                    </div>

                    <div className="p-5 border rounded-lg border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40 flex items-start gap-3">
                        <Info className="w-4 h-4 text-gray-400 shrink-0" />
                        <div>
                            <p className="text-[9px] text-gray-400 dark:text-gray-200 uppercase font-black tracking-widest mb-1">
                                Engine Version
                            </p>
                            <p className="text-sm text-gray-800 dark:text-gray-50 font-bold">
                                {data?.status.version || 'v1.4.2-stable'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}