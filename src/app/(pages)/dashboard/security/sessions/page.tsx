// src/app/(pages)/dashboard/security/sessions/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Monitor, Smartphone, Globe, ShieldAlert, XCircle, RefreshCw, Inbox, Loader2 } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { Button, Badge } from '@/components/ui';

interface Session {
    id: string;
    device: 'Desktop' | 'Mobile';
    browser: string;
    location: string;
    ip: string;
    isCurrent: boolean;
    lastActive: string;
}

export default function SecuritySessionsPage() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRevokingAll, setIsRevokingAll] = useState(false);

    const fetchSessions = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/security/sessions', { cache: 'no-store' });
            if (res.ok) {
                const data = await res.json();
                setSessions(Array.isArray(data) ? data : []);
            }
        } catch (error) {
            toast.error('Erro ao sincronizar sessões ativas');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchSessions();
    }, []);

    const revokeSession = async (id: string) => {
        try {
            const res = await fetch(`/api/security/sessions/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setSessions(prev => prev.filter(s => s.id !== id));
                toast.success('Dispositivo desconectado com sucesso');
            } else {
                toast.error('Falha ao encerrar a sessão');
            }
        } catch (error) {
            toast.error('Falha de conexão com o servidor');
        }
    };

    const revokeAllOtherSessions = async () => {
        setIsRevokingAll(true);
        try {
            const res = await fetch('/api/security/sessions', { method: 'DELETE' });
            if (res.ok) {
                setSessions(prev => prev.filter(s => s.isCurrent));
                toast.success('Todas as outras sessões foram encerradas');
            } else {
                toast.error('Falha ao encerrar sessões em massa');
            }
        } catch (error) {
            toast.error('Falha de conexão com o servidor');
        } finally {
            setIsRevokingAll(false);
        }
    };

    return (
        <div className="w-full max-w-5xl mx-auto animate-in fade-in duration-500 pb-20">
            <Toaster position="top-right" richColors />

            <div className="mb-10 pb-8 border-b border-gray-200 dark:border-gray-800 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-gray-800 dark:text-gray-50 tracking-tight uppercase">Sessões Ativas</h1>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 font-medium">Controle os dispositivos que possuem acesso à sua conta corporativa.</p>
                </div>
                <Button
                    variant="outline"
                    onClick={fetchSessions}
                    disabled={isLoading}
                    className="h-10 border-gray-200 dark:border-gray-800 text-[10px] font-black uppercase tracking-widest px-6 gap-2 hover:bg-gray-50 dark:hover:bg-gray-900 transition-all cursor-pointer"
                >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Atualizar
                </Button>
            </div>

            <div className="space-y-6">
                {isLoading ? (
                    [1, 2].map(i => (
                        <div key={i} className="h-28 w-full bg-white dark:bg-gray-950 animate-pulse rounded-2xl border border-gray-100 dark:border-gray-800" />
                    ))
                ) : sessions.length > 0 ? (
                    sessions.map((session) => (
                        <div key={session.id} className="p-6 border rounded-2xl border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 flex flex-col md:flex-row items-center justify-between gap-6 hover:shadow-xs transition-all group">
                            <div className="flex items-center gap-6 w-full">
                                <div className={`p-4 rounded-2xl border transition-all shrink-0 ${session.isCurrent ? 'bg-gray-800 border-gray-800 text-white dark:bg-gray-50 dark:border-gray-50 dark:text-gray-950 shadow-lg' : 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-400'}`}>
                                    {session.device === 'Desktop' ? <Monitor className="w-6 h-6" /> : <Smartphone className="w-6 h-6" />}
                                </div>

                                <div className="space-y-1">
                                    <div className="flex items-center gap-3">
                                        <h4 className="text-base font-bold text-gray-800 dark:text-gray-50 tracking-tight">{session.browser}</h4>
                                        {session.isCurrent && (
                                            <Badge className="bg-green-50 text-green-600 dark:bg-green-950/30 dark:text-green-400 border-none text-[8px] font-black uppercase tracking-widest px-2 py-0.5">Dispositivo Atual</Badge>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap gap-x-6 gap-y-1">
                                        <div className="flex items-center gap-1.5">
                                            <Globe className="w-3.5 h-3.5 text-gray-300 dark:text-gray-700" />
                                            <span className="text-[11px] font-bold text-gray-500 dark:text-gray-400">{session.location}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <ShieldAlert className="w-3.5 h-3.5 text-gray-300 dark:text-gray-700" />
                                            <span className="text-[11px] font-mono font-bold text-gray-400 dark:text-gray-500">{session.ip}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-8 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-gray-50 dark:border-gray-900 pt-4 md:pt-0">
                                <div className="text-left md:text-right whitespace-nowrap">
                                    <p className="text-[9px] font-black text-gray-400 dark:text-gray-600 uppercase tracking-widest leading-none mb-1.5">Última Atividade</p>
                                    <p className="text-xs font-bold text-gray-800 dark:text-gray-50">{session.lastActive}</p>
                                </div>
                                {!session.isCurrent ? (
                                    <button
                                        onClick={() => revokeSession(session.id)}
                                        className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all cursor-pointer"
                                        title="Revogar Sessão"
                                    >
                                        <XCircle className="w-5 h-5" />
                                    </button>
                                ) : (
                                    <div className="w-11" />
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="p-20 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl flex flex-col items-center justify-center text-center">
                        <Inbox className="w-10 h-10 text-gray-200 dark:text-gray-800 mb-4" />
                        <p className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">Nenhuma sessão registrada no banco</p>
                    </div>
                )}

                <div className="p-8 bg-linear-to-br from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-8 shadow-xs mt-8">
                    <div className="space-y-1">
                        <h4 className="text-sm font-black text-gray-800 dark:text-gray-50 uppercase tracking-tight">Segurança de Acesso</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium max-w-md leading-relaxed">
                            Se você identificar um comportamento suspeito em sua conta, encerre todas as sessões ativas (exceto esta) para garantir a integridade dos seus dados.
                        </p>
                    </div>
                    <Button
                        onClick={revokeAllOtherSessions}
                        disabled={isRevokingAll || sessions.length <= 1}
                        className="w-full md:w-auto bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 h-12 px-10 font-black text-[10px] uppercase tracking-[0.2em] rounded-xl shadow-lg transition-all cursor-pointer disabled:opacity-50"
                    >
                        {isRevokingAll ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Encerrar Outras Sessões'}
                    </Button>
                </div>
            </div>
        </div>
    );
}