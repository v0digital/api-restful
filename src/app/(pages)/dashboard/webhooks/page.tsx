// src/app/(pages)/dashboard/webhooks/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    AiOutlineGlobal,
    AiOutlinePlus,
    AiOutlineThunderbolt,
    AiOutlineEllipsis,
    AiOutlineWarning,
} from 'react-icons/ai';
import { Badge, Skeleton } from '@/components/ui';
import { toast, Toaster } from 'sonner';
import { TestWebhookModal } from './components/test-modal';
import { CreateWebhookModal } from './components/create-webhook-modal'; // IMPORTAÇÃO CORRIGIDA AQUI
import { BsTerminal } from 'react-icons/bs';

interface Webhook {
    id: string;
    url: string;
    events: string[];
    status: 'ACTIVE' | 'INACTIVE' | 'FAILING';
    createdAt: string;
}

export default function WebhooksPage() {
    const [webhooks, setWebhooks] = useState<Webhook[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedWebhook, setSelectedWebhook] = useState<Webhook | null>(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    const fetchWebhooks = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/webhooks');
            if (!res.ok) throw new Error();
            const data = await res.json();
            setWebhooks(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchWebhooks();
    }, [fetchWebhooks]);

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'ACTIVE': return { label: 'Ativo', color: 'bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400' };
            case 'FAILING': return { label: 'Falhando', color: 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400' };
            default: return { label: 'Inativo', color: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400' };
        }
    };

    return (
        <div className="w-full space-y-8 animate-in fade-in duration-500 pb-20">
            <Toaster position="top-right" richColors />

            <AnimatePresence mode="wait">
                {/* BLOCO DESCOMENTADO E ATIVO */}
                {isCreateOpen && (
                    <CreateWebhookModal
                        key="create-modal"
                        isOpen={isCreateOpen}
                        onClose={() => setIsCreateOpen(false)}
                        onSuccess={fetchWebhooks}
                    />
                )}

                {selectedWebhook && (
                    <TestWebhookModal
                        key="test-modal"
                        webhookUrl={selectedWebhook.url}
                        onClose={() => setSelectedWebhook(null)}
                    />
                )}
            </AnimatePresence>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-gray-200 dark:border-gray-800 pb-8">
                <div>
                    <h1 className="text-3xl font-black text-gray-800 dark:text-gray-50 tracking-tighter uppercase">Webhooks</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">Integrações HTTP em tempo real.</p>
                </div>

                <button
                    type="button"
                    onClick={() => setIsCreateOpen(true)}
                    className="flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 h-14 px-8 text-xs font-black uppercase tracking-widest shadow-xl transition-all active:scale-95 rounded-2xl cursor-pointer"
                >
                    <AiOutlinePlus className="w-4 h-4" /> New Endpoint
                </button>
            </div>

            <div className="border border-gray-200 dark:border-gray-800 rounded-3xl bg-white dark:bg-gray-950 overflow-hidden shadow-sm">
                <div className="p-6 border-b border-gray-100 dark:border-gray-900 bg-linear-to-r from-gray-50/50 to-transparent dark:from-gray-900/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <AiOutlineThunderbolt className="text-gray-800 dark:text-gray-50 w-5 h-5" />
                        <span className="text-xs font-black text-gray-800 dark:text-gray-50 uppercase tracking-widest">Monitoramento de Saída</span>
                    </div>
                </div>

                <div className="divide-y divide-gray-100 dark:divide-gray-900">
                    {loading ? (
                        [1, 2].map(i => (
                            <div key={i} className="p-10 space-y-4">
                                <Skeleton className="h-6 w-1/3 bg-gray-100 dark:bg-gray-900 rounded-lg" />
                                <Skeleton className="h-12 w-full bg-gray-50 dark:bg-gray-900 rounded-xl" />
                            </div>
                        ))
                    ) : webhooks.length > 0 ? (
                        webhooks.map((webhook) => {
                            const status = getStatusConfig(webhook.status);
                            return (
                                <motion.div
                                    layout
                                    key={webhook.id}
                                    className="p-8 flex flex-col md:flex-row md:items-center justify-between gap-8 hover:bg-gray-50/30 dark:hover:bg-gray-900/10 transition-all group"
                                >
                                    <div className="space-y-4 flex-1">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-900 flex items-center justify-center border border-gray-200 dark:border-gray-800">
                                                <AiOutlineGlobal className="text-gray-400 w-5 h-5" />
                                            </div>
                                            <div className="flex flex-col">
                                                <code className="text-sm font-bold text-gray-800 dark:text-gray-50 tracking-tight">{webhook.url}</code>
                                                <div className="mt-1">
                                                    <Badge className={`border-none px-2 py-0.5 text-xs font-black uppercase tracking-widest rounded-md ${status.color}`}>
                                                        {status.label}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-6">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedWebhook(webhook)}
                                            className="h-12 px-6 rounded-2xl border border-gray-200 dark:border-gray-800 flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest hover:bg-gray-800 hover:text-white dark:hover:bg-gray-50 dark:hover:text-gray-950 transition-all cursor-pointer active:scale-95"
                                        >
                                            <BsTerminal className="w-4 h-4" /> Testar
                                        </button>
                                        <button type="button" className="h-12 w-12 rounded-2xl border border-gray-200 dark:border-gray-800 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-400 hover:text-red-500 transition-all cursor-pointer">
                                            <AiOutlineEllipsis className="w-6 h-6" />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })
                    ) : (
                        <div className="p-24 text-center flex flex-col items-center gap-4">
                            <AiOutlineWarning className="w-14 h-14 text-gray-200 dark:text-gray-800" />
                            <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Nenhum webhook ativo</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}