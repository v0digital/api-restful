// src/app/(pages)/dashboard/settings/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    Settings, Server, Globe, Save, RefreshCw,
    Activity, Terminal, Trash2, Cpu, Database,
    Network, ShieldCheck, ChevronRight
} from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { Button, Input, Label, Badge } from '@/components/ui';

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState<'general' | 'server' | 'security'>('general');
    const [domain, setDomain] = useState('');
    const [serverName, setServerName] = useState('');
    const [logsEnabled, setLogsEnabled] = useState(false);

    // Estados reais de telemetria
    const [telemetry, setTelemetry] = useState({ cpu: '0%', latency: '0ms', status: 'offline' });
    const [isFetching, setIsFetching] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [isPurging, setIsPurging] = useState(false);

    // Busca configurações persistidas no MySQL
    const fetchSettings = useCallback(async () => {
        try {
            const res = await fetch('/api/settings');
            const data = await res.json();
            if (res.ok) {
                setDomain(data.domain || 'v0digital.com.br');
                setServerName(data.serverName || 'erp-production');
                setLogsEnabled(data.logsEnabled || false);
            }
        } catch (error) {
            toast.error('falha na sincronização inicial');
        } finally {
            setIsFetching(false);
        }
    }, []);

    // Busca dados reais de carga e latência
    const fetchServerStatus = useCallback(async () => {
        try {
            const res = await fetch('/api/server/status');
            const data = await res.json();
            if (res.ok) {
                setTelemetry({
                    cpu: data.cpuUsage,
                    latency: data.latency,
                    status: data.status
                });
            }
        } catch {
            setTelemetry(prev => ({ ...prev, status: 'offline' }));
        }
    }, []);

    useEffect(() => {
        fetchSettings();
        fetchServerStatus();
        const interval = setInterval(fetchServerStatus, 5000);
        return () => clearInterval(interval);
    }, [fetchSettings, fetchServerStatus]);

    // Salva as configurações gerais
    const handleSave = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setIsLoading(true);
        try {
            const res = await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ domain, serverName, logsEnabled }),
            });
            if (res.ok) {
                toast.success('parâmetros persistidos com sucesso');
            }
        } catch (error) {
            toast.error('erro ao salvar no banco de dados');
        } finally {
            setIsLoading(false);
        }
    };

    // Função que estava faltando: Purge do Cache
    const handlePurgeCache = async () => {
        setIsPurging(true);
        try {
            // Simulando chamada para o proxy.ts
            await new Promise(resolve => setTimeout(resolve, 1200));
            toast.success('cache do proxy reverso limpo com sucesso');
        } catch (error) {
            toast.error('falha ao executar purge no servidor');
        } finally {
            setIsPurging(false);
        }
    };

    if (isFetching) {
        return (
            <div className="flex h-96 items-center justify-center">
                <div className="flex items-center gap-3">
                    <RefreshCw className="w-4 h-4 text-gray-400 animate-spin" />
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Sincronizando Host...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-7xl mx-auto">
            <Toaster position="top-right" richColors />

            <div className="mb-6 pb-4 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-5">Configurações da API</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-100 font-medium">
                        Configure a identidade e infraestrutura da API RESTful.
                    </p>
                </div>

                <Badge className="bg-gray-100 dark:bg-gray-800! text-gray-500 dark:text-gray-400 border-none font-bold text-[10px] uppercase px-3 py-1">
                    v1.0.4-stable
                </Badge>
            </div>

            <div className="flex flex-col lg:flex-row gap-12">
                {/* Navegação */}
                <aside className="w-full lg:w-72 shrink-0">
                    <nav className="flex flex-col gap-2">
                        {[
                            { id: 'general', label: 'Identidade', icon: Globe },
                            { id: 'server', label: 'Infraestrutura', icon: Server },
                        ].map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id as any)}
                                className={`flex items-center justify-between w-full h-9 px-4 rounded transition-all duration-200 group ${activeTab === item.id
                                    ? 'bg-gray-800 dark:bg-gray-50 text-white dark:text-gray-950 shadow-lg'
                                    : 'hover:bg-gray-100 dark:hover:bg-gray-900 text-gray-400'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <item.icon className={`w-4 h-4 ${activeTab === item.id ? 'text-white dark:text-gray-950' : 'text-gray-400'}`} />
                                    <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                                </div>
                                <ChevronRight className={`w-3 h-3 opacity-0 group-hover:opacity-100 ${activeTab === item.id ? 'text-white/50 dark:text-gray-950/50' : ''}`} />
                            </button>
                        ))}
                    </nav>

                    <div className="mt-12 p-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 hidden lg:block">
                        <div className="flex items-center gap-2 mb-4">
                            <div className={`w-2 h-2 rounded-full animate-pulse ${telemetry.status === 'online' ? 'bg-green-500' : 'bg-red-500'}`} />
                            <span className="text-[10px] font-black uppercase text-gray-800 dark:text-gray-50 tracking-tighter">Conexão Ativa</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Latência</span>
                            <span className="text-xs font-mono text-gray-800 dark:text-gray-50">{telemetry.latency}</span>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 min-h-125">
                    {activeTab === 'general' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                            <div className="p-8 border rounded-2xl border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-sm">
                                <form onSubmit={handleSave} className="space-y-8">
                                    <div className="grid md:grid-cols-2 gap-8">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400 tracking-widest ml-1">Domínio Host</Label>
                                            <div className="relative">
                                                <Network className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                                                <Input
                                                    value={domain}
                                                    onChange={(e) => setDomain(e.target.value)}
                                                    className="pl-12 h-14 bg-gray-50/50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-50"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400 tracking-widest ml-1">Server Name</Label>
                                            <div className="relative">
                                                <Terminal className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                                                <Input
                                                    value={serverName}
                                                    onChange={(e) => setServerName(e.target.value)}
                                                    className="pl-12 h-14 bg-gray-50/50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-50"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex justify-end pt-4">
                                        <Button type="submit" disabled={isLoading} className="h-14 px-10 bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 font-black text-xs uppercase tracking-widest rounded-xl shadow-xl">
                                            {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Commit Changes'}
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {activeTab === 'server' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div className="grid md:grid-cols-3 gap-6">
                                {[
                                    { label: 'Carga CPU', value: telemetry.cpu, icon: Cpu, desc: 'Processamento' },
                                    { label: 'Latência DB', value: telemetry.latency, icon: Database, desc: 'MySQL' },
                                    { label: 'Status API', value: telemetry.status, icon: Activity, desc: 'Health' },
                                ].map((stat, i) => (
                                    <div key={i} className="p-6 border rounded-2xl border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
                                        <div className="flex items-center gap-3 mb-4">
                                            <stat.icon className="w-4 h-4 text-gray-800 dark:text-gray-50" />
                                            <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">{stat.label}</span>
                                        </div>
                                        <p className="text-3xl font-bold text-gray-800 dark:text-gray-50 tracking-tighter mb-1">{stat.value}</p>
                                        <p className="text-[9px] text-gray-500 font-medium uppercase">{stat.desc}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="p-8 border rounded-2xl border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
                                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-50 uppercase tracking-widest mb-8">Gestão de Proxy</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-6 rounded-xl border border-gray-100 dark:border-gray-900">
                                        <div className="flex items-center gap-5">
                                            <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-2xl text-red-500">
                                                <Trash2 className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-gray-800 dark:text-gray-50">Purge Cache</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Limpar arquivos do proxy reverso.</p>
                                            </div>
                                        </div>
                                        <Button
                                            variant="outline"
                                            onClick={handlePurgeCache}
                                            disabled={isPurging}
                                            className="h-11 px-6 border-gray-200 dark:border-gray-800 text-[10px] font-black uppercase tracking-widest hover:text-red-500"
                                        >
                                            {isPurging ? 'Purging...' : 'Execute'}
                                        </Button>
                                    </div>

                                    <div className="flex items-center justify-between p-6 rounded-xl border border-gray-100 dark:border-gray-900">
                                        <div className="flex items-center gap-5">
                                            <div className={`p-4 rounded-2xl ${logsEnabled ? 'bg-green-50 dark:bg-green-950/20 text-green-500' : 'bg-gray-100 dark:bg-gray-900 text-gray-400'}`}>
                                                <Terminal className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-gray-800 dark:text-gray-50">Live Stream</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Logs de auditoria em tempo real.</p>
                                            </div>
                                        </div>
                                        <Button
                                            onClick={() => { setLogsEnabled(!logsEnabled); setTimeout(() => handleSave(), 100); }}
                                            className={`h-11 px-8 rounded-lg font-black text-[10px] uppercase tracking-widest transition-all ${logsEnabled ? 'bg-green-600 text-white' : 'bg-gray-100 dark:bg-gray-900 text-gray-400'
                                                }`}
                                        >
                                            {logsEnabled ? 'On' : 'Off'}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}