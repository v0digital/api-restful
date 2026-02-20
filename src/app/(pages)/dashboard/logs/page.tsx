// src/app/(pages)/dashboard/logs/page.tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import { Search, Activity, ShieldAlert, ArrowRight, Filter, Clock, ChevronDown, X } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { Input, Badge, Button, Skeleton } from '@/components/ui';

type AuditLog = {
    id: string;
    action: string;
    resource: string;
    details: string | null;
    createdAt: string;
    user: { name: string; email: string } | null;
};

export default function AuditLogsPage() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const [filterAction, setFilterAction] = useState('');
    const [filterResource, setFilterResource] = useState('');

    const fetchLogs = useCallback(async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            if (searchTerm) params.append('q', searchTerm);
            if (filterAction) params.append('action', filterAction);
            if (filterResource) params.append('resource', filterResource);

            const res = await fetch(`/api/logs?${params.toString()}`);
            const data = await res.json();
            if (res.ok) setLogs(data);
        } catch (error) {
            toast.error('Erro de sincronização');
        } finally {
            setIsLoading(false);
        }
    }, [searchTerm, filterAction, filterResource]);

    useEffect(() => {
        const delay = setTimeout(() => fetchLogs(), 500);
        return () => clearTimeout(delay);
    }, [fetchLogs]);

    const formatDate = (date: string) => {
        return new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        }).format(new Date(date));
    };

    return (
        <div className="w-full">
            <Toaster position="top-right" richColors />

            <div className="mb-6 pb-4 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-5">Logs de Auditoria</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-100 font-medium">Exibindo os últimos 50 registros de segurança.</p>
                </div>
            </div>

            <div className="mb-6 flex items-center gap-4 relative">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Pesquisar..."
                        className="pl-12 h-12 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950"
                    />
                </div>

                <div className="relative">
                    <Button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className="bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 dark:text-gray-950 gap-2 h-12 px-6 text-xs font-bold uppercase tracking-widest shadow-sm"
                    >
                        <Filter className="w-4 h-4" />
                        Filtros
                        <ChevronDown className={`w-3 h-3 ${isFilterOpen ? 'rotate-180' : ''}`} />
                    </Button>

                    {isFilterOpen && (
                        <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl shadow-2xl z-50 p-4">
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-[10px] font-black uppercase text-gray-400">Filtrar por</span>
                                <button onClick={() => { setFilterAction(''); setFilterResource(''); }} className="text-[10px] font-bold text-red-500 uppercase">Resetar</button>
                            </div>
                            <div className="space-y-4">
                                <select value={filterAction} onChange={(e) => setFilterAction(e.target.value)} className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-xs p-2.5 outline-none text-gray-800 dark:text-gray-50">
                                    <option value="">Todas as Ações</option>
                                    <option value="CREATE">CREATE</option>
                                    <option value="UPDATE">UPDATE</option>
                                    <option value="DELETE">DELETE</option>
                                </select>
                                <select value={filterResource} onChange={(e) => setFilterResource(e.target.value)} className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-xs p-2.5 outline-none text-gray-800 dark:text-gray-50">
                                    <option value="">Todos os Recursos</option>
                                    <option value="USER">USUÁRIO</option>
                                    <option value="SETTINGS">CONFIGURAÇÕES</option>
                                </select>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden bg-white dark:bg-gray-950 shadow-sm">
                <div className="p-4 bg-gray-50 dark:bg-gray-900/30 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-gray-800 dark:text-gray-50" />
                        <span className="text-[10px] font-black text-gray-800 dark:text-gray-50 uppercase tracking-widest">Auditoria ERP</span>
                    </div>
                    <Badge variant="outline" className="text-[9px] font-bold text-gray-400 border-gray-200 dark:border-gray-800 uppercase tracking-tighter">
                        Limite: 50 Registros
                    </Badge>
                </div>

                <div className="p-6">
                    {isLoading ? (
                        <div className="space-y-6">
                            {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl bg-gray-50 dark:bg-gray-900" />)}
                        </div>
                    ) : logs.length > 0 ? (
                        <div className="relative border-l border-gray-200 dark:border-gray-800 ml-4 pl-8 space-y-8">
                            {logs.map((log) => (
                                <div key={log.id} className="relative">
                                    <div className="absolute -left-10 top-1 w-4 h-4 rounded-full bg-gray-800 dark:bg-gray-50 border-4 border-white dark:border-gray-950 shadow-sm" />
                                    <div className="p-5 border border-gray-200 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-950 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                                        <div className="flex items-center gap-2 mb-3">
                                            <Badge className="bg-gray-800 dark:bg-gray-50! text-white dark:text-gray-950 font-black text-[9px] uppercase px-2">{log.action}</Badge>
                                            <ArrowRight className="w-3 h-3 text-gray-300" />
                                            <span className="text-[10px] font-bold text-gray-400 uppercase">{log.resource}</span>
                                        </div>
                                        <p className="text-sm text-gray-500 dark:text-gray-200 font-medium">
                                            {log.user ? <span className="text-gray-800 dark:text-gray-50 font-bold">{log.user.name}</span> : 'Sistema'} executou operação.
                                        </p>
                                        {log.details && (
                                            <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded text-[11px] font-mono text-gray-400 dark:text-gray-200 overflow-x-auto">
                                                {log.details}
                                            </div>
                                        )}
                                        <div className="mt-4 flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                            <Clock className="w-3 h-3" /> {formatDate(log.createdAt)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="py-20 text-center text-gray-400 font-bold text-xs uppercase tracking-widest">Sem registros encontrados.</div>
                    )}
                </div>
            </div>
        </div>
    );
}