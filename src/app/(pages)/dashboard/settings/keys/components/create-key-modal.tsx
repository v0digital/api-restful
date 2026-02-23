// src/app/(pages)/dashboard/settings/keys/components/create-key-modal.tsx
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AiOutlineCopy, AiOutlineWarning, AiOutlineLoading3Quarters, AiOutlineX } from 'react-icons/ai';
import { Button, Input } from '@/components/ui';
import { toast } from 'sonner';

interface CreateKeyModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreated: () => void;
}

export function CreateKeyModal({ isOpen, onClose, onCreated }: CreateKeyModalProps) {
    const [name, setName] = useState('');
    const [generatedKey, setGeneratedKey] = useState<string | null>(null);
    const [isCreating, setIsCreating] = useState(false);

    const handleCreate = async () => {
        if (!name) return toast.error('Nomeie sua chave para identificação');
        setIsCreating(true);
        try {
            const res = await fetch('/api/keys', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            });

            if (res.ok) {
                const data = await res.json();
                setGeneratedKey(data.key);
                toast.success('Chave gerada com sucesso');
            } else {
                const errorData = await res.json();
                toast.error(errorData.error || 'Falha ao gerar credencial');
            }
        } catch (error) {
            toast.error('Erro de conexão com o servidor');
        } finally {
            setIsCreating(false);
        }
    };

    const handleFinalize = () => {
        // Antes de fechar, forçamos a cópia por segurança no fluxo do usuário
        if (generatedKey) {
            navigator.clipboard.writeText(generatedKey);
            toast.success('Token copiado e salvo');
        }
        setGeneratedKey(null);
        setName('');
        onCreated();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
                    {/* Backdrop - Desabilitado clique externo se a chave já foi gerada */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={generatedKey ? undefined : onClose}
                        className="absolute inset-0 bg-gray-950/20 dark:bg-gray-950/60 backdrop-blur-md cursor-pointer"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: 'spring', duration: 0.5, bounce: 0.3 }}
                        className="relative w-full max-w-lg bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-3xl p-8 shadow-3xl overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-black text-gray-800 dark:text-gray-50 uppercase tracking-tighter">
                                {generatedKey ? 'Credencial Ativa' : 'Nova Chave de API'}
                            </h3>
                            {!generatedKey && (
                                <button onClick={onClose} className="text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 cursor-pointer transition-colors">
                                    <AiOutlineX className="w-6 h-6" />
                                </button>
                            )}
                        </div>

                        <AnimatePresence mode="wait">
                            {!generatedKey ? (
                                <motion.div
                                    key="form"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-8"
                                >
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-[0.25em] ml-1">Label de Identificação</label>
                                        <Input
                                            placeholder="Ex: Produção Laravel ERP"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="h-14 bg-gray-50/50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-800 rounded-2xl focus:border-gray-800 dark:focus:border-gray-50 font-bold px-6 outline-hidden"
                                        />
                                    </div>

                                    <div className="flex gap-4">
                                        <Button
                                            onClick={onClose}
                                            className="flex-1 h-14 bg-transparent border border-gray-200 dark:border-gray-800 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-900 font-black text-[11px] uppercase tracking-widest rounded-2xl transition-all cursor-pointer"
                                        >
                                            Descartar
                                        </Button>
                                        <Button
                                            onClick={handleCreate}
                                            disabled={isCreating}
                                            className="flex-1 h-14 bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 font-black text-[11px] uppercase tracking-[0.2em] rounded-2xl shadow-xl disabled:opacity-50 cursor-pointer"
                                        >
                                            {isCreating ? <AiOutlineLoading3Quarters className="w-4 h-4 animate-spin" /> : 'Gerar Token'}
                                        </Button>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="space-y-8"
                                >
                                    <div className="p-5 bg-orange-50/50 dark:bg-orange-950/10 border border-orange-100 dark:border-orange-900/30 rounded-2xl flex items-start gap-4">
                                        <AiOutlineWarning className="text-orange-500 w-5 h-5 mt-1 shrink-0" />
                                        <p className="text-[11px] text-orange-700 dark:text-orange-400 font-bold leading-relaxed">
                                            Esta chave só será exibida uma única vez. Se você perdê-la, terá que gerar uma nova. Guarde em seu cofre de senhas.
                                        </p>
                                    </div>

                                    <div className="p-6 bg-gray-950 rounded-2xl border border-gray-800 group relative shadow-inner">
                                        <code className="text-xs font-mono text-gray-200 break-all leading-loose pr-8 block select-all">
                                            {generatedKey}
                                        </code>
                                        <button
                                            onClick={() => {
                                                navigator.clipboard.writeText(generatedKey);
                                                toast.success('Copiado para o clipboard');
                                            }}
                                            className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors cursor-pointer"
                                        >
                                            <AiOutlineCopy className="w-5 h-5" />
                                        </button>
                                    </div>

                                    <Button
                                        onClick={handleFinalize}
                                        className="w-full h-16 bg-gray-800 dark:bg-gray-50 text-white dark:text-gray-950 font-black text-[12px] uppercase tracking-[0.3em] rounded-2xl shadow-2xl active:scale-[0.98] transition-all cursor-pointer"
                                    >
                                        Copiar e Ativar Chave
                                    </Button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}