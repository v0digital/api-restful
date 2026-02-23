// src/components/dashboard/RecentActivity.tsx
'use client';

import { GitCommit, Clock } from 'lucide-react';
import { Badge } from '@/components/ui';

interface ActivityLog {
    id: string;
    action: string;
    resource: string;
    createdAt: string;
    user?: { name: string };
}

interface RecentActivityProps {
    activities: ActivityLog[];
    isLoading: boolean;
}

export function RecentActivity({ activities, isLoading }: RecentActivityProps) {
    const getTimeAgo = (date: string) => {
        const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
        if (seconds < 60) return 'agora mesmo';
        if (seconds < 3600) return `há ${Math.floor(seconds / 60)}m`;
        return `há ${Math.floor(seconds / 3600)}h`;
    };

    return (
        <div className="flex-1 space-y-6">
            <h2 className="text-sm font-bold text-gray-800 dark:text-gray-50 uppercase tracking-widest flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" />
                Atividade recente
            </h2>

            <div className="relative border-l border-gray-200 dark:border-gray-800 ml-3 pl-6 space-y-8">
                {isLoading ? (
                    <p className="text-sm text-gray-400 animate-pulse">Carregando atividades...</p>
                ) : activities.length === 0 ? (
                    <p className="text-sm text-gray-400 font-medium">Nenhuma atividade registrada hoje.</p>
                ) : (
                    activities.map((log) => (
                        <div key={log.id} className="relative group">
                            <div className="absolute -left-8.5 bg-white dark:bg-gray-950 p-1 rounded-full border border-gray-200 dark:border-gray-800">
                                <GitCommit className="w-4 h-4 text-gray-400 dark:text-gray-200" />
                            </div>
                            <div className="p-5 border rounded-lg border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 hover:bg-gray-50 dark:hover:bg-gray-900/30 transition-all">
                                <div className="flex items-center gap-2 mb-2">
                                    <p className="text-sm font-bold text-gray-800 dark:text-gray-50">
                                        {log.user?.name || 'Sistema'}
                                    </p>
                                    <Badge className="bg-gray-800 dark:bg-gray-50 text-white dark:text-gray-950 border-transparent text-[9px] font-black uppercase tracking-tighter">
                                        {log.action}
                                    </Badge>
                                </div>
                                <p className="text-sm text-gray-400 dark:text-gray-200 leading-relaxed font-medium">
                                    Processamento de {log.resource} concluído com êxito.
                                </p>
                                <div className="flex items-center gap-1.5 text-[10px] text-gray-400 mt-4 font-bold uppercase tracking-widest">
                                    <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse"></div>
                                    {getTimeAgo(log.createdAt)}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}