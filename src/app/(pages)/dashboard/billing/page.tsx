// src/app/(pages)/dashboard/billing/page.tsx
'use client';

import { useEffect, useState } from 'react';
import {
    AiOutlineCreditCard,
    AiOutlineCheck,
    AiOutlineRocket,
    AiOutlineThunderbolt,
    AiOutlineCloudUpload,
    AiOutlineLoading3Quarters,
    AiOutlineCreditCard as AiCard
} from 'react-icons/ai';
import { Button, Badge } from '@/components/ui';

interface BillingData {
    planName: string;
    status: string;
    amount: number;
    nextBilling: string;
    features: string[];
    cardLast4: string;
    cardExp: string;
    metrics: {
        label: string;
        value: string;
        limit: string;
        percent: number;
        icon: any;
    }[];
}

export default function BillingPage() {
    const [data, setData] = useState<BillingData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBilling = async () => {
            try {
                const res = await fetch('/api/billing');
                const result = await res.json();

                // Se o backend retornar um objeto válido de assinatura
                if (res.ok && result.planName) {
                    // Mapeando ícones para as métricas vindas do banco
                    const iconMap: any = {
                        'API': AiOutlineThunderbolt,
                        'USERS': AiOutlineRocket,
                        'STORAGE': AiOutlineCloudUpload
                    };

                    const formattedData = {
                        ...result,
                        metrics: result.metrics.map((m: any) => ({
                            ...m,
                            icon: iconMap[m.type] || AiOutlineThunderbolt
                        }))
                    };
                    setData(formattedData);
                }
            } catch (error) {
                console.error("Erro ao carregar faturamento:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBilling();
    }, []);

    if (loading) {
        return (
            <div className="flex h-[60vh] w-full items-center justify-center">
                <AiOutlineLoading3Quarters className="w-8 h-8 text-gray-800 dark:text-gray-50 animate-spin" />
            </div>
        );
    }

    return (
        <div className="w-full max-w-6xl space-y-10 pb-20 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-50 tracking-tight">Assinatura e Faturamento</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-100 font-medium">Gerencie seu plano, métodos de pagamento e consumo de recursos.</p>
                </div>
                {data && (
                    <Badge className="bg-gray-800 dark:bg-gray-50 text-white dark:text-gray-950 px-4 py-1.5 rounded-lg font-black text-[10px] uppercase tracking-widest border-none">
                        Status: {data.status}
                    </Badge>
                )}
            </div>

            {!data ? (
                /* Empty State: Sem Assinatura Ativa */
                <div className="p-12 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl bg-gray-50/30 dark:bg-gray-950/20 text-center space-y-6">
                    <div className="w-16 h-16 bg-white dark:bg-gray-900 rounded-2xl shadow-xl flex items-center justify-center mx-auto border border-gray-100 dark:border-gray-800">
                        <AiCard className="w-8 h-8 text-gray-300 dark:text-gray-600" />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-50">Nenhuma assinatura ativa</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto font-medium">
                            Você ainda não selecionou um plano para sua organização. Escolha uma opção para liberar todos os recursos do ERP.
                        </p>
                    </div>
                    <Button className="bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 h-12 px-10 text-[11px] font-black uppercase tracking-[0.2em] rounded-xl transition-all shadow-lg">
                        Ver Planos Disponíveis
                    </Button>
                </div>
            ) : (
                <>
                    {/* Cards de Métricas Reais */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {data.metrics.map((stat, i) => (
                            <div key={i} className="p-6 border border-gray-200 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-950 shadow-xs">
                                <div className="flex items-center gap-2 mb-4">
                                    <stat.icon className="w-4 h-4 text-gray-400" />
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</span>
                                </div>
                                <div className="flex items-end gap-2 mb-4">
                                    <span className="text-2xl font-bold text-gray-800 dark:text-gray-50">{stat.value}</span>
                                    <span className="text-xs text-gray-400 mb-1 font-medium">/ {stat.limit}</span>
                                </div>
                                <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-900 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gray-800 dark:bg-gray-50 rounded-full transition-all duration-1000"
                                        style={{ width: `${stat.percent}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Plano Selecionado Real */}
                        <section className="space-y-6">
                            <h3 className="text-sm font-black text-gray-800 dark:text-gray-50 uppercase tracking-widest">Plano Selecionado</h3>
                            <div className="p-8 border-2 border-gray-800 dark:border-gray-50 rounded-2xl bg-white dark:bg-gray-950 relative overflow-hidden shadow-sm">
                                <div className="absolute top-0 right-0 bg-gray-800 dark:bg-gray-50 text-white dark:text-gray-950 px-4 py-1 text-[9px] font-black uppercase tracking-tighter">Atual</div>
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="text-2xl font-bold text-gray-800 dark:text-gray-50 tracking-tight">{data.planName}</h4>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Próximo faturamento em {data.nextBilling}</p>
                                    </div>
                                    <div className="text-4xl font-black text-gray-800 dark:text-gray-50 tracking-tighter">
                                        R$ {data.amount}<span className="text-lg font-medium text-gray-400 tracking-normal">/mês</span>
                                    </div>
                                    <ul className="space-y-3 pt-4">
                                        {data.features.map((feat) => (
                                            <li key={feat} className="flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-gray-200">
                                                <AiOutlineCheck className="text-green-500 w-4 h-4" /> {feat}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </section>

                        {/* Pagamento Real */}
                        <section className="space-y-6">
                            <h3 className="text-sm font-black text-gray-800 dark:text-gray-50 uppercase tracking-widest">Método de Pagamento</h3>
                            <div className="p-6 border border-gray-200 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-950 space-y-6 shadow-xs">
                                <div className="flex items-center justify-between p-4 border border-gray-100 dark:border-gray-900 rounded-xl bg-gray-50/30 dark:bg-gray-900/10">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-8 bg-gray-100 dark:bg-gray-900 rounded flex items-center justify-center border border-gray-200/50 dark:border-gray-800">
                                            <AiOutlineCreditCard className="text-gray-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-800 dark:text-gray-50">•••• •••• •••• {data.cardLast4}</p>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">Expira em {data.cardExp}</p>
                                        </div>
                                    </div>
                                    <button className="text-[10px] font-black text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 uppercase tracking-widest transition-colors cursor-pointer">Editar</button>
                                </div>

                                <Button className="w-full h-12 bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 font-black text-xs uppercase tracking-[0.2em] rounded-xl transition-all shadow-md">
                                    Gerenciar Assinatura
                                </Button>
                                <p className="text-[10px] text-center text-gray-400 font-medium leading-relaxed px-4">
                                    Pagamento processado via Stripe. <br /> Ao gerenciar, você será redirecionado para o portal seguro.
                                </p>
                            </div>
                        </section>
                    </div>
                </>
            )}
        </div>
    );
}