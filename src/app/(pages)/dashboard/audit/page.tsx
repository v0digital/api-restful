// src/app/(pages)/dashboard/audit/page.tsx
'use client';

import { useState, useEffect } from 'react';
import {
    AiOutlineHistory,
    AiOutlineCode,
    AiOutlineInfoCircle,
    AiOutlineInbox,
    AiOutlineSearch
} from 'react-icons/ai';
import { Badge, Button, Input } from '@/components/ui';

interface AuditLog {
    id: string;
    action: string;
    resource: string;
    user: string;
    ip: string;
    status: number;
    timestamp: string;
    payload: object;
}

export default function AuditLogsPage() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const res = await fetch('/api/audit', { cache: 'no-store' });
                if (res.ok) {
                    const data = await res.json();
                    setLogs(Array.isArray(data) ? data : []);
                }
            } catch (error) {
                console.error("Erro ao sincronizar logs de auditoria");
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, []);

    const filteredLogs = logs.filter(log =>
        log.resource.toLowerCase().includes(filter.toLowerCase()) ||
        log.ip.includes(filter)
    );

    return (
        <div className="w-full space-y-8 animate-in fade-in duration-500 pb-20">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-800 dark:text-gray-50 tracking-tight uppercase">Logs de Auditoria</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Rastreabilidade completa de todas as requisições e mutações do sistema.</p>
                </div>
                <div className="relative">
                    <AiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                        placeholder="Filtrar por IP ou recurso..."
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="w-72 h-11 pl-10 text-[11px] font-bold uppercase tracking-tight border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 rounded-xl focus:border-gray-400 dark:focus:border-gray-600 transition-all shadow-xs"
                    />
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Lista de Logs */}
                <div className="lg:col-span-2">
                    <div className="border border-gray-200 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-950 overflow-hidden shadow-xs">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50/50 dark:bg-gray-900/40 border-b border-gray-100 dark:border-gray-900">
                                <tr>
                                    <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Evento / IP</th>
                                    <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
                                    <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Data / Hora</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-900">
                                {loading ? (
                                    [1, 2, 3, 4, 5].map(i => (
                                        <tr key={i} className="animate-pulse">
                                            <td className="p-4"><div className="h-4 w-3/4 bg-gray-100 dark:bg-gray-900 rounded" /></td>
                                            <td className="p-4"><div className="h-6 w-12 bg-gray-50 dark:bg-gray-900 rounded mx-auto" /></td>
                                            <td className="p-4 text-right"><div className="h-4 w-16 bg-gray-50 dark:bg-gray-900 rounded ml-auto" /></td>
                                        </tr>
                                    ))
                                ) : filteredLogs.length > 0 ? (
                                    filteredLogs.map((log) => (
                                        <tr
                                            key={log.id}
                                            onClick={() => setSelectedLog(log)}
                                            className={`cursor-pointer transition-all hover:bg-gray-50/50 dark:hover:bg-gray-900/40 border-l-2 ${selectedLog?.id === log.id ? 'bg-gray-50/80 dark:bg-gray-900/60 border-gray-800 dark:border-gray-50' : 'border-transparent'}`}
                                        >
                                            <td className="p-4">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="text-xs font-black text-gray-800 dark:text-gray-50 tracking-tight">{log.action}</span>
                                                    <span className="text-[10px] font-mono text-gray-400 dark:text-gray-500 truncate max-w-xs">{log.resource} <span className="text-gray-300 dark:text-gray-700 mx-1">|</span> {log.ip}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 text-center">
                                                <Badge className={`border-none text-[9px] font-black px-2 shadow-none ${log.status >= 400 ? 'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400' : 'bg-green-50 text-green-600 dark:bg-green-950/30 dark:text-green-400'}`}>
                                                    {log.status}
                                                </Badge>
                                            </td>
                                            <td className="p-4 text-right">
                                                <span className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-tighter">
                                                    {new Date(log.timestamp).toLocaleTimeString('pt-BR')}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={3} className="p-20 text-center">
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-full">
                                                    <AiOutlineInbox className="w-8 h-8 text-gray-200 dark:text-gray-800" />
                                                </div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Nenhum log registrado</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Painel de Detalhes (Inspetor) */}
                <aside className="lg:col-span-1">
                    {selectedLog ? (
                        <div className="border border-gray-200 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-950 p-6 space-y-6 sticky top-8 animate-in slide-in-from-right-4 duration-500 shadow-xl shadow-gray-200/20 dark:shadow-none">
                            <div className="flex items-center gap-2 border-b border-gray-100 dark:border-gray-900 pb-4">
                                <AiOutlineInfoCircle className="text-gray-400" />
                                <h3 className="text-[10px] font-black text-gray-800 dark:text-gray-50 uppercase tracking-[0.2em]">Metadata Inspector</h3>
                            </div>

                            <div className="space-y-5">
                                <div className="space-y-1.5">
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Ator do Evento</p>
                                    <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
                                        <p className="text-xs font-bold text-gray-800 dark:text-gray-50">{selectedLog.user}</p>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">JSON Data Transmission</p>
                                    <div className="relative group">
                                        <pre className="p-4 bg-gray-950 rounded-xl border border-gray-800 text-[11px] font-mono leading-relaxed text-gray-300 overflow-x-auto h-64 scrollbar-thin scrollbar-thumb-gray-800">
                                            {JSON.stringify(selectedLog.payload, null, 2)}
                                        </pre>
                                        <div className="absolute top-2 right-2">
                                            <AiOutlineCode className="text-gray-600 w-4 h-4" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <Button
                                className="w-full h-12 bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all"
                            >
                                Exportar Evidência
                            </Button>
                        </div>
                    ) : (
                        <div className="h-64 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl flex flex-col items-center justify-center p-12 text-center space-y-4 bg-gray-50/20 dark:bg-gray-900/10">
                            <AiOutlineHistory className="w-8 h-8 text-gray-200 dark:text-gray-800 animate-pulse" />
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] max-w-35 leading-relaxed">Selecione um evento para inspecionar</p>
                        </div>
                    )}
                </aside>
            </div>
        </div>
    );
}