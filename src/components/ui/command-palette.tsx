// src/components/ui/command-palette.tsx
'use client';

import { useState, useEffect } from 'react';
import {
    AiOutlineSearch,
    AiOutlineHome,
    AiOutlineUser,
    AiOutlineKey,
    AiOutlineSetting,
    AiOutlineCloudServer
} from 'react-icons/ai';
import { useRouter } from 'next/navigation';

export function CommandPalette() {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const router = useRouter();

    // Atalho de teclado Ctrl+K ou Cmd+K
    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setIsOpen((open) => !open);
            }
        };
        document.addEventListener('keydown', down);
        return () => document.removeEventListener('keydown', down);
    }, []);

    const commands = [
        { id: 1, name: 'Ir para Dashboard', icon: <AiOutlineHome />, url: '/dashboard' },
        { id: 2, name: 'Gerir Membros', icon: <AiOutlineUser />, url: '/dashboard/members' },
        { id: 3, name: 'Chaves de API', icon: <AiOutlineKey />, url: '/dashboard/settings/keys' },
        { id: 4, name: 'Logs de Auditoria', icon: <AiOutlineCloudServer />, url: '/dashboard/audit' },
        { id: 5, name: 'Perfil de Utilizador', icon: <AiOutlineSetting />, url: '/dashboard/profile' },
    ];

    const filteredCommands = query === ''
        ? commands
        : commands.filter(cmd => cmd.name.toLowerCase().includes(query.toLowerCase()));

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4 bg-gray-950/40 dark:bg-gray-950/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div
                className="w-full max-w-lg bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
                onBlur={() => setIsOpen(false)}
            >
                <div className="flex items-center px-4 border-b border-gray-100 dark:border-gray-900">
                    <AiOutlineSearch className="w-5 h-5 text-gray-400" />
                    <input
                        autoFocus
                        placeholder="Pesquisar comandos ou páginas..."
                        className="w-full h-14 px-4 bg-transparent border-none outline-none text-sm text-gray-800 dark:text-gray-50 placeholder:text-gray-400"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <kbd className="hidden sm:inline-block px-2 py-1 bg-gray-100 dark:bg-gray-900 text-gray-400 text-[10px] font-black rounded-lg border border-gray-200 dark:border-gray-800">ESC</kbd>
                </div>

                <div className="p-2 max-h-80 overflow-y-auto">
                    {filteredCommands.length > 0 ? (
                        filteredCommands.map((cmd) => (
                            <button
                                key={cmd.id}
                                onClick={() => {
                                    router.push(cmd.url);
                                    setIsOpen(false);
                                }}
                                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-900 group transition-all"
                            >
                                <div className="p-2 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 group-hover:bg-gray-800 group-hover:text-white dark:group-hover:bg-gray-50 dark:group-hover:text-gray-950 rounded-lg transition-all">
                                    {cmd.icon}
                                </div>
                                <span className="text-xs font-bold text-gray-700 dark:text-gray-200 group-hover:text-gray-950 dark:group-hover:text-gray-50">
                                    {cmd.name}
                                </span>
                            </button>
                        ))
                    ) : (
                        <div className="p-10 text-center">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Nenhum resultado encontrado</p>
                        </div>
                    )}
                </div>

                <div className="p-3 bg-gray-50/50 dark:bg-gray-900/30 border-t border-gray-100 dark:border-gray-900 flex justify-between items-center px-5">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Quick Navigation</span>
                    <div className="flex gap-4">
                        <div className="flex items-center gap-1">
                            <span className="text-[9px] text-gray-400 font-bold">↑↓</span>
                            <span className="text-[9px] text-gray-400 font-medium">Navegar</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className="text-[9px] text-gray-400 font-bold">ENTER</span>
                            <span className="text-[9px] text-gray-400 font-medium">Selecionar</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}