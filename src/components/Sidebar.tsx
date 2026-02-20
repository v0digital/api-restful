// src/components/Sidebar.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AiOutlineApi, AiOutlineBook, AiOutlineFileProtect, AiOutlineHistory, AiOutlineQq, AiOutlineSetting, AiOutlineUserSwitch } from 'react-icons/ai';
import { X } from 'lucide-react';

const navLinks = [
    { name: 'Visão Geral', href: '/dashboard', icon: AiOutlineBook },
    { name: 'Usuários e Acessos', href: '/dashboard/users', icon: AiOutlineUserSwitch },
    { name: 'Logs de Auditoria', href: '/dashboard/logs', icon: AiOutlineHistory },
    { name: 'Configurações da API', href: '/dashboard/settings', icon: AiOutlineSetting },
    { name: 'Chave de acesso da API', href: '/dashboard/api', icon: AiOutlineApi },
    { name: 'Documentação', href: '/dashboard/docs', icon: AiOutlineFileProtect },
];

export function Sidebar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        // Ouve o evento disparado pelo Header
        const handleToggle = () => setIsOpen(prev => !prev);
        window.addEventListener('toggle-sidebar-global', handleToggle);

        return () => window.removeEventListener('toggle-sidebar-global', handleToggle);
    }, []);

    // Fecha o sidebar automaticamente ao mudar de página
    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    return (
        <>
            {/* Overlay Escuro para qualquer tamanho de tela */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-gray-500/40 dark:backdrop-blur-xs z-50 transition-opacity cursor-pointer"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <aside className={`fixed inset-y-0 left-0 z-50 w-80 bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 rounded-br-2xl rounded-tr-2xl p-6 flex flex-col gap-6 transition-transform duration-300 shadow-2xl ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>

                <div className="flex items-center justify-between">
                    {/* Ícone da Plataforma */}
                    <Link href="/dashboard">
                        <div className="p-1.5 bg-gray-800 dark:bg-gray-50 rounded-xl shadow-lg shadow-gray-200 dark:shadow-none transition-transform hover:rotate-3 cursor-pointer">
                            <AiOutlineQq className="w-7 h-7 text-white dark:text-gray-950" />
                        </div>
                    </Link>

                    {/* Botão Fechar */}
                    <div className="flex justify-end">
                        <button onClick={() => setIsOpen(false)} className="p-2 text-gray-500 hover:text-gray-800 dark:hover:text-gray-50 cursor-pointer transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
                    <div className="mb-3 px-1">
                        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-50">Módulos do Sistema</h3>
                    </div>
                    <nav className="flex flex-col gap-1">
                        {navLinks.map((link) => {
                            const Icon = link.icon;
                            const isActive = pathname === link.href || (link.href !== '/dashboard' && pathname.startsWith(link.href));

                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors ${isActive
                                        ? 'bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-50'
                                        : 'text-gray-500 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-900 hover:text-gray-800 dark:hover:text-gray-50'
                                        }`}
                                >
                                    <Icon className={`w-4 h-4 ${isActive ? 'text-gray-800 dark:text-gray-50' : 'text-gray-400 dark:text-gray-200'}`} />
                                    <span className="font-medium">{link.name}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
                    {/* Aqui pode ser colocado mais alguns links futuramente */}
                </div>
            </aside>
        </>
    );
}