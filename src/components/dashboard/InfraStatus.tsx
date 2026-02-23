// src/components/dashboard/InfraStatus.tsx
'use client';

import { Database, Server, Info } from 'lucide-react';
import { Badge } from '@/components/ui';

interface InfraStatusProps {
    status?: {
        database: string;
        api: string;
        version: string;
    };
}

export function InfraStatus({ status }: InfraStatusProps) {
    return (
        <div className="w-full lg:w-72 shrink-0 space-y-6">
            <div className="p-5 border rounded-lg border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-xs">
                <h2 className="text-xs font-bold mb-5 text-gray-800 dark:text-gray-50 uppercase tracking-widest">Status da Infra</h2>
                <ul className="space-y-5">
                    <li className="flex justify-between items-center">
                        <span className="flex items-center gap-2 text-gray-500 dark:text-gray-100 font-bold text-[10px] uppercase">
                            <Database className="w-3.5 h-3.5" />
                            Database
                        </span>
                        <Badge variant="outline" className={`text-[10px] font-bold border-gray-200 dark:border-gray-800 ${status?.database === 'online' ? 'text-green-500' : 'text-red-500'}`}>
                            {status?.database === 'online' ? '● ONLINE' : '○ OFFLINE'}
                        </Badge>
                    </li>
                    <li className="flex justify-between items-center">
                        <span className="flex items-center gap-2 text-gray-500 dark:text-gray-100 font-bold text-[10px] uppercase">
                            <Server className="w-3.5 h-3.5" />
                            API Core
                        </span>
                        <Badge variant="outline" className="text-[10px] font-bold border-gray-200 dark:border-gray-800 text-green-500">
                            ● ONLINE
                        </Badge>
                    </li>
                </ul>
            </div>

            <div className="p-5 border rounded-lg border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40 flex items-start gap-3">
                <Info className="w-4 h-4 text-gray-400 shrink-0" />
                <div>
                    <p className="text-[9px] text-gray-400 dark:text-gray-200 uppercase font-black tracking-widest mb-1">
                        Engine Version
                    </p>
                    <p className="text-sm text-gray-800 dark:text-gray-50 font-bold">
                        {status?.version || 'v1.4.2-stable'}
                    </p>
                </div>
            </div>
        </div>
    );
}