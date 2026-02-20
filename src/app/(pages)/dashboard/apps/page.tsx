// src/app/(pages)/dashboard/apps/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { LayoutGrid, Plus, AppWindow, ExternalLink, ShieldCheck, Search, Loader2, Link } from 'lucide-react';
import { toast } from 'sonner';

interface App {
    id: string;
    name: string;
    description: string;
    slug: string;
    status: boolean;
}

export default function AppsPage() {
    const [apps, setApps] = useState<App[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchApps = async () => {
        try {
            const res = await fetch('/api/apps');
            if (res.ok) {
                const data = await res.json();
                setApps(data);
            }
        } catch (error) {
            toast.error('Erro ao carregar módulos');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApps();
    }, []);

    const filteredApps = apps.filter(app =>
        app.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="w-full space-y-8 animate-in fade-in duration-500">
            {/* Header da Página */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-50">Módulos do Ecossistema</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-100">Gerencie e acesse as extensões ativas no seu ERP.</p>
                </div>

                <button className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 rounded-lg text-sm font-semibold transition-all cursor-pointer">
                    <Plus className="w-4 h-4" />
                    Novo Módulo
                </button>
            </div>

            {/* Barra de Busca */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                    type="text"
                    placeholder="Filtrar apps..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg text-sm text-gray-800 dark:text-gray-50 focus:outline-none focus:ring-1 focus:ring-gray-400"
                />
            </div>

            {/* Grid de Apps */}
            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                </div>
            ) : filteredApps.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredApps.map((app) => (
                        <div
                            key={app.id}
                            className="group p-6 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl hover:border-gray-400 dark:hover:border-gray-600 transition-all"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-800">
                                    <AppWindow className="w-6 h-6 text-gray-800 dark:text-gray-50" />
                                </div>
                                <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${app.status ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-500'
                                    }`}>
                                    {app.status ? 'Ativo' : 'Inativo'}
                                </div>
                            </div>

                            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-50 mb-1">{app.name}</h3>
                            <p className="text-sm text-gray-400 mb-6 line-clamp-2 min-h-10">{app.description}</p>

                            <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
                                <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-100">
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    Verificado
                                </div>
                                <Link
                                    href={`/dashboard/${app.slug}`}
                                    className="p-2 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                                >
                                    <ExternalLink className="w-4 h-4 text-gray-800 dark:text-gray-50" />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 border-2 border-dashed border-gray-100 dark:border-gray-900 rounded-2xl">
                    <LayoutGrid className="w-12 h-12 text-gray-200 dark:text-gray-800 mx-auto mb-4" />
                    <p className="text-gray-500 dark:text-gray-400">Nenhum módulo encontrado ou instalado.</p>
                </div>
            )}
        </div>
    );
}