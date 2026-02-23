// src/components/Sidebar.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    AiOutlineApi,
    AiOutlineBook,
    AiOutlineDollar,
    AiOutlineFileProtect,
    AiOutlineHistory,
    AiOutlineProject,
    AiOutlineQq,
    AiOutlineSetting,
    AiOutlineUserSwitch,
    AiOutlineTeam,
    AiOutlineUser,
} from 'react-icons/ai';
import { X } from 'lucide-react';
import { PiWebhooksLogoDuotone } from 'react-icons/pi';
import { BsShieldCheck } from 'react-icons/bs';

const navigation = [
    {
        title: 'Geral',
        links: [
            { name: 'Visão Geral', href: '/dashboard', icon: AiOutlineBook },
            { name: 'Projetos', href: '/dashboard/projects', icon: AiOutlineProject },
            { name: 'Assinatura', href: '/dashboard/billing', icon: AiOutlineDollar },
        ]
    },
    {
        title: 'Gestão e Acessos',
        links: [
            { name: 'Usuários e Acessos', href: '/dashboard/users', icon: AiOutlineUserSwitch },
            { name: 'Equipe e Membros', href: '/dashboard/members', icon: AiOutlineTeam },
        ]
    },
    {
        title: 'Segurança e Auditoria',
        links: [
            { name: 'Logs de Auditoria', href: '/dashboard/audit', icon: AiOutlineHistory },
            { name: 'Sessões e Segurança', href: '/dashboard/security/sessions', icon: BsShieldCheck },
        ]
    },
    {
        title: 'Configurações',
        links: [
            { name: 'Meu Perfil', href: '/dashboard/profile', icon: AiOutlineUser },
            { name: 'Chaves de API', href: '/dashboard/settings/keys', icon: AiOutlineApi },
            { name: 'Webhooks', href: '/dashboard/webhooks', icon: PiWebhooksLogoDuotone },
            { name: 'Documentação', href: '/dashboard/docs', icon: AiOutlineFileProtect },
        ]
    }
];

export function Sidebar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const handleToggle = () => setIsOpen(prev => !prev);
        window.addEventListener('toggle-sidebar-global', handleToggle);
        return () => window.removeEventListener('toggle-sidebar-global', handleToggle);
    }, []);

    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 bg-gray-500/10 backdrop-blur-xs z-40 transition-opacity cursor-pointer"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <aside className={`fixed inset-y-0 left-0 z-50 w-80 bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 rounded-br-3xl rounded-tr-3xl p-6 flex flex-col gap-8 transition-transform duration-300 shadow-2xl shadow-gray-200/50 dark:shadow-none ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>

                <div className="flex items-center justify-between">
                    <Link href="/dashboard">
                        <div className="p-2 bg-gray-800 dark:bg-gray-50 rounded-xl shadow-lg shadow-gray-200 dark:shadow-none transition-all hover:scale-105 active:scale-95 cursor-pointer">
                            <AiOutlineQq className="w-7 h-7 text-white dark:text-gray-950" />
                        </div>
                    </Link>

                    <button onClick={() => setIsOpen(false)} className="p-2 text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 cursor-pointer transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto pr-2 scrollbar-none">
                    <div className="space-y-10">
                        {navigation.map((section) => (
                            <div key={section.title} className="space-y-4">
                                <h3 className="px-4 text-[10px] font-black uppercase tracking-[0.25em] text-gray-400 dark:text-gray-500">
                                    {section.title}
                                </h3>
                                <nav className="flex flex-col gap-1.5">
                                    {section.links.map((link) => {
                                        const Icon = link.icon;
                                        const isActive = pathname === link.href || (link.href !== '/dashboard' && pathname.startsWith(link.href));

                                        return (
                                            <Link
                                                key={link.href}
                                                href={link.href}
                                                className={`flex items-center gap-3 px-4 py-2.5 text-sm rounded-xl transition-all duration-200 group ${isActive
                                                    ? 'bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-50 shadow-xs'
                                                    : 'text-gray-500 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-900/50 hover:text-gray-800 dark:hover:text-gray-50'
                                                    }`}
                                            >
                                                <Icon className={`w-4.5 h-4.5 transition-colors ${isActive ? 'text-gray-800 dark:text-gray-50' : 'text-gray-400 dark:text-gray-400 group-hover:text-gray-800 dark:group-hover:text-gray-50'}`} />
                                                <span className={`tracking-tight ${isActive ? 'font-black' : 'font-bold'}`}>{link.name}</span>
                                            </Link>
                                        );
                                    })}
                                </nav>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="pt-6 border-t border-gray-100 dark:border-gray-900">
                    <div className="px-4 py-5 bg-linear-to-br from-gray-50 to-white dark:from-gray-900/40 dark:to-gray-900/10 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-xs">
                        <div className="flex flex-col items-center gap-1">
                            <p className="text-[10px] font-black text-gray-800 dark:text-gray-50 uppercase tracking-widest">Engine v4.0.2</p>
                            <p className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Enterprise SaaS Ready</p>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}