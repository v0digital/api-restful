// src/components/dashboard/notifications-popover.tsx
'use client';

import { useState } from 'react';
import {
    AiOutlineBell,
    AiOutlineCheckCircle,
    AiOutlineWarning,
    AiOutlineInfoCircle,
    AiOutlineSetting
} from 'react-icons/ai';
import { Button, Badge } from '@/components/ui';

interface Notification {
    id: string;
    title: string;
    description: string;
    type: 'SUCCESS' | 'WARNING' | 'INFO';
    time: string;
    read: boolean;
}

export function NotificationsPopover() {
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([
        {
            id: '1',
            title: 'Webhook Falhou',
            description: 'O endpoint api.partner.com retornou erro 500.',
            type: 'WARNING',
            time: '5m atrás',
            read: false
        },
        {
            id: '2',
            title: 'Novo Membro',
            description: 'Ana Silva aceitou o convite para o workspace.',
            type: 'SUCCESS',
            time: '2h atrás',
            read: false
        },
        {
            id: '3',
            title: 'Atualização de Sistema',
            description: 'Novas chaves de API v4 já estão disponíveis.',
            type: 'INFO',
            time: '1d atrás',
            read: true
        }
    ]);

    const unreadCount = notifications.filter(n => !n.read).length;

    const markAllRead = () => {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 transition-all shadow-xs"
            >
                <AiOutlineBell className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-gray-950" />
                )}
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-0 mt-4 w-80 md:w-96 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
                        <div className="p-4 border-b border-gray-100 dark:border-gray-900 flex items-center justify-between bg-gray-50/50 dark:bg-gray-900/20">
                            <span className="text-[10px] font-black text-gray-800 dark:text-gray-50 uppercase tracking-widest">Notificações</span>
                            {unreadCount > 0 && (
                                <button
                                    onClick={markAllRead}
                                    className="text-[9px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-tighter hover:underline"
                                >
                                    Marcar todas como lidas
                                </button>
                            )}
                        </div>

                        <div className="max-h-[400px] overflow-y-auto divide-y divide-gray-50 dark:divide-gray-900">
                            {notifications.length > 0 ? (
                                notifications.map((notification) => (
                                    <div
                                        key={notification.id}
                                        className={`p-4 flex gap-4 hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition-colors ${!notification.read ? 'bg-blue-50/10 dark:bg-blue-900/5' : ''}`}
                                    >
                                        <div className="mt-1">
                                            {notification.type === 'SUCCESS' && <AiOutlineCheckCircle className="text-green-500" />}
                                            {notification.type === 'WARNING' && <AiOutlineWarning className="text-yellow-500" />}
                                            {notification.type === 'INFO' && <AiOutlineInfoCircle className="text-blue-500" />}
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center justify-between">
                                                <p className="text-xs font-bold text-gray-800 dark:text-gray-50">{notification.title}</p>
                                                <span className="text-[9px] font-medium text-gray-400 uppercase">{notification.time}</span>
                                            </div>
                                            <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
                                                {notification.description}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-10 text-center space-y-2">
                                    <p className="text-[10px] font-black text-gray-300 dark:text-gray-800 uppercase tracking-widest">Inbox Vazio</p>
                                </div>
                            )}
                        </div>

                        <div className="p-3 border-t border-gray-100 dark:border-gray-900 bg-gray-50/30 dark:bg-gray-900/10">
                            <Button
                                variant="ghost"
                                className="w-full h-9 text-[9px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 gap-2"
                            >
                                <AiOutlineSetting className="w-3 h-3" /> Gerenciar Preferências
                            </Button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}