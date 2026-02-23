// src/app/(pages)/dashboard/webhooks/components/create-webhook-modal.tsx
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { AiOutlineX, AiOutlineLoading3Quarters, AiOutlineLink } from 'react-icons/ai';
import { toast } from 'sonner';

interface CreateWebhookModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export function CreateWebhookModal({ isOpen, onClose, onSuccess }: CreateWebhookModalProps) {
    const [url, setUrl] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleCreate = async () => {
        if (!url) return toast.error('A URL é obrigatória');
        setIsSubmitting(true);
        try {
            const res = await fetch('/api/webhooks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url, events: ['user.created'] })
            });
            if (res.ok) {
                toast.success('Webhook registrado com sucesso');
                onSuccess();
                onClose();
            } else {
                toast.error('Erro ao registrar webhook');
            }
        } catch (error) {
            toast.error('Erro ao processar requisição');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-gray-950/60 backdrop-blur-md cursor-pointer"
            />

            {/* Modal Box */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="relative w-full max-w-lg bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-3xl p-8 shadow-2xl overflow-hidden"
            >
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-black text-gray-800 dark:text-gray-50 uppercase tracking-tighter">
                        Novo Endpoint
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-50 dark:bg-gray-900 text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 transition-colors cursor-pointer"
                    >
                        <AiOutlineX className="w-5 h-5" />
                    </button>
                </div>

                <div className="space-y-8">
                    <div className="space-y-3">
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Endpoint URL</label>
                        <div className="relative">
                            <AiOutlineLink className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="https://api.seudominio.com/callback"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                className="h-14 w-full pl-14 pr-6 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl font-bold text-gray-800 dark:text-gray-50 focus:border-gray-800 dark:focus:border-gray-50 transition-all outline-hidden"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="h-14 bg-transparent border border-gray-200 dark:border-gray-800 text-gray-500 font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-900 transition-all cursor-pointer"
                        >
                            Cancelar
                        </button>
                        <button
                            type="button"
                            onClick={handleCreate}
                            disabled={isSubmitting}
                            className="flex items-center justify-center gap-2 h-14 bg-gray-800 dark:bg-gray-50 text-white dark:text-gray-950 font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl hover:bg-gray-950 dark:hover:bg-gray-200 transition-all disabled:opacity-50 cursor-pointer"
                        >
                            {isSubmitting ? (
                                <AiOutlineLoading3Quarters className="w-5 h-5 animate-spin" />
                            ) : (
                                'Salvar Endpoint'
                            )}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}