// src/app/(pages)/dashboard/webhooks/analytics/page.tsx
'use client';

import { useState } from 'react';
import {
    AiOutlineBarChart,
    AiOutlineCheckCircle,
    AiOutlineCloseCircle,
    AiOutlineLineChart,
    AiOutlineArrowUp
} from 'react-icons/ai';
import { Badge, Button } from '@/components/ui';

export default function WebhookAnalyticsPage() {
    // Simulação de dados de tráfego
    const stats = [
        { label: 'Total de Eventos', value: '1.248', trend: '+12%', color: 'text-gray-800 dark:text-gray-50' },
        { label: 'Entregas com Sucesso', value: '1.242', trend: '99.5%', color: 'text-green-600 dark:text-green-400' },
        { label: 'Falhas de Destino', value: '6', trend: '-2%', color: 'text-red-600 dark:text-red-400' },
    ];

    return (
        <div className="w-full space-y-10 pb-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <AiOutlineBarChart className="text-gray-400" />
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Telemetria de Rede</span>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-50 tracking-tight">Performance de Integração</h1>
                </div>

                <div className="flex bg-gray-100 dark:bg-gray-900 p-1 rounded-xl">
                    {['24h', '7d', '30d'].map((range) => (
                        <button key={range} className={`px-4 py-1.5 text-[10px] font-black uppercase rounded-lg transition-all ${range === '24h' ? 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-50 shadow-xs' : 'text-gray-400 hover:text-gray-600'}`}>
                            {range}
                        </button>
                    ))}
                </div>
            </div>

            {/* Grid de KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((item, i) => (
                    <div key={i} className="p-6 border border-gray-200 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-950">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">{item.label}</p>
                        <div className="flex items-end justify-between">
                            <h2 className={`text-3xl font-bold tracking-tighter ${item.color}`}>{item.value}</h2>
                            <div className="flex items-center gap-1 text-[10px] font-black text-green-500 uppercase">
                                <AiOutlineArrowUp /> {item.trend}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Visualização de Gráfico (Placeholder Estrutural) */}
            <div className="p-8 border border-gray-200 dark:border-gray-800 rounded-3xl bg-white dark:bg-gray-950">
                <div className="flex items-center justify-between mb-12">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                            <AiOutlineLineChart className="text-gray-800 dark:text-gray-50 w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-50">Volume de Requisições</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Distribuição horária de payloads processados.</p>
                        </div>
                    </div>
                </div>

                {/* Mock do Gráfico com Barras Puras Tailwind */}
                <div className="h-64 flex items-end justify-between gap-2 px-4 border-b border-gray-100 dark:border-gray-900">
                    {[40, 60, 45, 90, 65, 80, 50, 85, 40, 75, 95, 60].map((height, i) => (
                        <div key={i} className="flex-1 group relative">
                            <div
                                style={{ height: `${height}%` }}
                                className="bg-gray-800/10 dark:bg-gray-50/10 group-hover:bg-gray-800 dark:group-hover:bg-gray-50 transition-all rounded-t-sm"
                            />
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800 dark:bg-gray-50 text-white dark:text-gray-950 text-[9px] font-black px-2 py-1 rounded">
                                {height}k
                            </div>
                        </div>
                    ))}
                </div>
                <div className="flex justify-between mt-4 px-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">
                    <span>00:00</span>
                    <span>06:00</span>
                    <span>12:00</span>
                    <span>18:00</span>
                    <span>23:59</span>
                </div>
            </div>

            {/* Logs Recentes de Erro */}
            <div className="space-y-4">
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Incidentes Recentes</h3>
                <div className="border border-gray-200 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-950 divide-y divide-gray-50 dark:divide-gray-900">
                    {[
                        { event: 'project.deleted', code: '500', target: 'api.partner.com', time: '2m atrás' },
                        { event: 'user.auth_failed', code: '404', target: 'hooks.internal.dev', time: '15m atrás' },
                    ].map((error, i) => (
                        <div key={i} className="p-5 flex items-center justify-between hover:bg-gray-50/50 dark:hover:bg-gray-900/20 transition-colors">
                            <div className="flex items-center gap-4">
                                <AiOutlineCloseCircle className="text-red-500 w-5 h-5" />
                                <div>
                                    <p className="text-sm font-bold text-gray-800 dark:text-gray-50">{error.event}</p>
                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">Destino: {error.target}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-6">
                                <Badge className="bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400 border-none text-[9px] font-black px-2">HTTP {error.code}</Badge>
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{error.time}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}