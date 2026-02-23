// src/app/(pages)/dashboard/settings/keys/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    AiOutlineKey,
    AiOutlinePlus,
    AiOutlineEye,
    AiOutlineEyeInvisible,
    AiOutlineDelete,
    AiOutlineCopy,
    AiOutlineLoading3Quarters
} from 'react-icons/ai';
import { Button, Badge, Skeleton } from '@/components/ui';
import { toast, Toaster } from 'sonner';
import { CreateKeyModal } from './components/create-key-modal';

interface ApiKey {
    id: string;
    name: string;
    key: string;
    lastUsed: string | null;
    createdAt: string;
}

export default function ApiKeysPage() {
    const [keys, setKeys] = useState<ApiKey[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [showKeyId, setShowKeyId] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchKeys = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/keys');
            const data = await res.json();
            if (res.ok) setKeys(data);
        } catch (error) {
            toast.error('Erro ao sincronizar chaves de segurança');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchKeys();
    }, [fetchKeys]);

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success('Token copiado com sucesso');
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Deseja revogar esta credencial permanentemente?')) return;
        try {
            const res = await fetch(`/api/keys/${id}`, { method: 'DELETE' });
            if (res.ok) {
                toast.success('Chave revogada');
                fetchKeys();
            }
        } catch (error) {
            toast.error('Erro ao deletar chave');
        }
    };

    return (
        <div className="w-full space-y-8 animate-in fade-in duration-500 pb-20">
            <Toaster position="top-right" richColors />

            <CreateKeyModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onCreated={() => {
                    setIsModalOpen(false);
                    fetchKeys();
                }}
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-gray-200 dark:border-gray-800 pb-8">
                <div>
                    <h1 className="text-3xl font-black text-gray-800 dark:text-gray-50 tracking-tighter uppercase">Chaves de API</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">Gerencie credenciais de acesso ao ecossistema.</p>
                </div>
                <Button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 h-14 px-8 text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl transition-all active:scale-95 rounded-2xl"
                >
                    <AiOutlinePlus className="w-4 h-4 mr-2" /> New Secret Key
                </Button>
            </div>

            <div className="border border-gray-200 dark:border-gray-800 rounded-3xl bg-white dark:bg-gray-950 overflow-hidden shadow-xs">
                <div className="p-6 border-b border-gray-100 dark:border-gray-900 bg-linear-to-r from-gray-50/50 to-transparent dark:from-gray-900/20 flex items-center gap-3">
                    <AiOutlineKey className="text-gray-400 w-5 h-5" />
                    <span className="text-[10px] font-black text-gray-800 dark:text-gray-50 uppercase tracking-[0.25em]">Infraestrutura de Autenticação</span>
                </div>

                <div className="divide-y divide-gray-100 dark:divide-gray-900">
                    {loading ? (
                        [1, 2].map(i => (
                            <div key={i} className="p-10 flex flex-col gap-4">
                                <Skeleton className="h-4 w-40 bg-gray-100 dark:bg-gray-900 rounded-full" />
                                <Skeleton className="h-12 w-full bg-gray-50 dark:bg-gray-900 rounded-xl" />
                            </div>
                        ))
                    ) : keys.length === 0 ? (
                        <div className="p-20 text-center flex flex-col items-center gap-4">
                            <AiOutlineKey className="w-12 h-12 text-gray-200 dark:text-gray-800" />
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Nenhuma chave ativa encontrada</p>
                        </div>
                    ) : (
                        keys.map((item) => (
                            <div key={item.id} className="p-8 flex flex-col md:flex-row md:items-center justify-between gap-8 group">
                                <div className="space-y-4 flex-1">
                                    <div className="flex items-center gap-3">
                                        <h4 className="text-sm font-black text-gray-800 dark:text-gray-50 uppercase tracking-tight">{item.name}</h4>
                                        <Badge className="bg-gray-100 dark:bg-gray-900 text-gray-500 dark:text-gray-400 border-none text-[8px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest">Live Mode</Badge>
                                    </div>

                                    <div className="flex items-center gap-2 max-w-xl">
                                        <div className="flex-1 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-3 flex items-center justify-between shadow-inner">
                                            <code className="text-xs font-mono text-gray-500 dark:text-gray-300 tracking-tighter">
                                                {showKeyId === item.id ? item.key : 'sk_live_'.concat('•'.repeat(24))}
                                            </code>
                                            <div className="flex items-center gap-4 ml-4 pl-4 border-l border-gray-200 dark:border-gray-800">
                                                <button onClick={() => setShowKeyId(showKeyId === item.id ? null : item.id)} className="text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 transition-colors cursor-pointer">
                                                    {showKeyId === item.id ? <AiOutlineEyeInvisible className="w-4 h-4" /> : <AiOutlineEye className="w-4 h-4" />}
                                                </button>
                                                <button onClick={() => copyToClipboard(item.key)} className="text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 transition-colors cursor-pointer">
                                                    <AiOutlineCopy className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-10">
                                    <div className="text-right">
                                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.25em] mb-1">Último Uso</p>
                                        <p className="text-xs font-black text-gray-800 dark:text-gray-50 uppercase">
                                            {item.lastUsed ? new Date(item.lastUsed).toLocaleDateString('pt-BR') : 'Sem Atividade'}
                                        </p>
                                    </div>
                                    <button onClick={() => handleDelete(item.id)} className="p-4 rounded-2xl text-red-400 hover:text-white hover:bg-red-500 dark:hover:bg-red-600 transition-all cursor-pointer shadow-xs active:scale-90">
                                        <AiOutlineDelete className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}