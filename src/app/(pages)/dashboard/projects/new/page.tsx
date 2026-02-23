// src/app/(pages)/dashboard/projects/new/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AiOutlineArrowLeft, AiOutlineSave, AiOutlineLoading3Quarters, AiOutlineInfoCircle } from 'react-icons/ai';
import { Button, Input } from '@/components/ui';
import { toast } from 'sonner';
import Link from 'next/link';

export default function NewProjectPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ name: '', slug: '', description: '' });

    const generateSlug = (text: string) => {
        return text
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '') // Remove acentos
            .toLowerCase()
            .replace(/[^\w\s-]/g, '') // Remove caracteres especiais
            .replace(/\s+/g, '-') // Espaços para -
            .replace(/--+/g, '-') // Evita múltiplos --
            .trim();
    };

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const name = e.target.value;
        setForm(prev => ({
            ...prev,
            name,
            slug: generateSlug(name)
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;
        setLoading(true);

        try {
            const res = await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });

            const data = await res.json();

            if (res.ok) {
                toast.success('Ativo estratégico registrado no ecossistema.');
                router.push('/dashboard/projects');
                router.refresh();
            } else {
                toast.error(data.error || 'Falha na validação dos dados.');
            }
        } catch (error) {
            toast.error('Erro crítico de conectividade.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
            {/* Breadcrumb & Title */}
            <div className="flex flex-col gap-4">
                <Link
                    href="/dashboard/projects"
                    className="group flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 transition-colors w-fit"
                >
                    <AiOutlineArrowLeft className="w-3 h-3 transition-transform group-hover:-translate-x-1" />
                    Voltar para Projetos
                </Link>
                <div>
                    <h1 className="text-3xl font-black text-gray-800 dark:text-gray-50 uppercase tracking-tighter leading-none">
                        Novo Ativo Estratégico
                    </h1>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 font-medium leading-relaxed">
                        Configure os parâmetros iniciais para a nova unidade estratégica de trabalho.
                    </p>
                </div>
            </div>

            {/* Form Container */}
            <form
                onSubmit={handleSubmit}
                className="relative overflow-hidden p-8 md:p-12 space-y-8"
            >
                {/* Decorative Background */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-linear-to-br from-gray-50/50 to-transparent dark:from-gray-900/20 pointer-events-none" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Project Name */}
                    <div className="space-y-3 col-span-2">
                        <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1">
                            Nome da Operação
                        </label>
                        <Input
                            required
                            value={form.name}
                            onChange={handleNameChange}
                            placeholder="Ex: Expansão Logística Norte"
                            className="h-16 bg-gray-50/30 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800 focus:border-gray-800 dark:focus:border-gray-50 rounded-2xl px-6 text-lg font-bold text-gray-800 dark:text-gray-50 transition-all"
                        />
                    </div>

                    {/* Slug Identificador */}
                    <div className="space-y-3">
                        <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1">
                            Slug Identificador
                        </label>
                        <div className="relative">
                            <Input
                                readOnly
                                value={form.slug}
                                className="h-14 bg-gray-50/50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-800 rounded-2xl px-6 font-mono text-[11px] text-gray-500 dark:text-gray-400 border-dashed"
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                <AiOutlineInfoCircle className="w-4 h-4 text-gray-300 dark:text-gray-700" />
                            </div>
                        </div>
                    </div>

                    {/* Meta Status */}
                    <div className="space-y-3">
                        <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1">
                            Status Inicial
                        </label>
                        <div className="h-14 flex items-center px-6 bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-2xl">
                            <span className="text-[10px] font-black text-green-600 dark:text-green-400 uppercase tracking-widest">
                                Ativo (Default)
                            </span>
                        </div>
                    </div>
                </div>

                {/* Submit Action */}
                <div className="pt-6 border-t border-gray-100 dark:border-gray-900 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium max-w-70">
                        Ao confirmar, o projeto será provisionado e disponibilizado para a equipe imediatamente.
                    </p>

                    <Button
                        disabled={loading || !form.name}
                        className="w-full md:w-auto bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 h-14 px-12 text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-gray-200 dark:shadow-none transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <AiOutlineLoading3Quarters className="w-5 h-5 animate-spin" />
                        ) : (
                            <div className="flex items-center gap-3">
                                <AiOutlineSave className="w-5 h-5" />
                                Provisionar Projeto
                            </div>
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}