// src/app/(pages)/dashboard/webhooks/components/test-modal.tsx
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { AiOutlineSend, AiOutlineX, AiOutlineLoading3Quarters } from 'react-icons/ai';
import { Badge } from '@/components/ui';
import { toast } from 'sonner';
import { BsTerminal } from 'react-icons/bs';

interface TestWebhookModalProps {
    onClose: () => void;
    webhookUrl: string;
}

export function TestWebhookModal({ onClose, webhookUrl }: TestWebhookModalProps) {
    const [isTesting, setIsTesting] = useState(false);
    const [response, setResponse] = useState<{ status: number; body: string } | null>(null);

    const handleRunTest = async () => {
        setIsTesting(true);
        try {
            const res = await fetch('/api/webhooks/test', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: webhookUrl })
            });
            const data = await res.json();
            setResponse({
                status: res.status,
                body: JSON.stringify(data, null, 2)
            });
            toast.success('Evento de teste disparado');
        } catch (error) {
            toast.error('Falha na comunicação com o endpoint');
        } finally {
            setIsTesting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-gray-950/40 dark:bg-gray-950/80 backdrop-blur-md cursor-pointer"
            />

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="relative w-full max-w-xl bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-3xl p-8 shadow-2xl overflow-hidden"
            >
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <BsTerminal className="w-6 h-6 text-gray-800 dark:text-gray-50" />
                        <h3 className="text-xl font-black text-gray-800 dark:text-gray-50 uppercase tracking-tighter">
                            Webhook Simulator
                        </h3>
                    </div>
                    <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 cursor-pointer transition-colors p-2 rounded-full hover:bg-gray-50 dark:hover:bg-gray-900">
                        <AiOutlineX className="w-5 h-5" />
                    </button>
                </div>

                <div className="space-y-6">
                    <div className="p-5 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-2xl">
                        <span className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Destino</span>
                        <code className="text-sm font-bold text-gray-800 dark:text-gray-300 break-all">{webhookUrl}</code>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Sample Payload</h4>
                            <Badge className="bg-gray-800 dark:bg-gray-900 text-xs font-black uppercase border-none text-white dark:text-gray-200 px-3 py-1 rounded-md">JSON</Badge>
                        </div>
                        <pre className="p-6 bg-gray-950 rounded-2xl border border-gray-800 text-xs font-mono leading-relaxed text-gray-400 overflow-x-auto shadow-inner">
                            {JSON.stringify({
                                event: "system.ping",
                                timestamp: new Date().toISOString(),
                                data: { status: "test_mode" }
                            }, null, 2)}
                        </pre>
                    </div>

                    {response && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-3 pt-4 border-t border-gray-100 dark:border-gray-900"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Server Response</span>
                                <Badge className={`border-none text-xs font-black px-3 py-1 rounded-full ${response.status === 200 ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                                    HTTP {response.status}
                                </Badge>
                            </div>
                            <pre className="p-4 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl text-xs font-mono text-gray-500 dark:text-gray-400 overflow-x-auto">
                                {response.body}
                            </pre>
                        </motion.div>
                    )}

                    <div className="grid grid-cols-2 gap-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="h-14 bg-transparent border border-gray-200 dark:border-gray-800 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-900 font-black text-xs uppercase tracking-widest rounded-2xl transition-all cursor-pointer"
                        >
                            Fechar
                        </button>
                        <button
                            type="button"
                            onClick={handleRunTest}
                            disabled={isTesting}
                            className="flex items-center justify-center gap-2 h-14 bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl disabled:opacity-50 cursor-pointer transition-all"
                        >
                            {isTesting ? (
                                <AiOutlineLoading3Quarters className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    <AiOutlineSend className="w-4 h-4" /> Enviar Teste
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}