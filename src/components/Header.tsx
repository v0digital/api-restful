// src/components/Header.tsx
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, Bell, Plus, Search, ChevronDown, User, Settings as SettingsIcon, LayoutGrid, Loader2, X, Key, UserPlus, ShieldCheck, Menu, CheckSquare, Briefcase } from 'lucide-react';
import { toast } from 'sonner';
import { Input, Dropdown, DropdownItem } from '@/components/ui';
import { AiOutlineQq } from 'react-icons/ai';
import ToggleMode from './Toggle-mode';

export function Header() {
    const router = useRouter();
    const searchInputRef = useRef<HTMLInputElement>(null);
    const [userName, setUserName] = useState('Usuário');
    const [userImage, setUserImage] = useState<string | null>(null);
    const [isScrolled, setIsScrolled] = useState(false);

    // Estados de Busca - Inicialização exata para evitar undefined
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState<{ users: any[], projects: any[], tasks: any[], workspaces: any[] }>({ users: [], projects: [], tasks: [], workspaces: [] });
    const [isSearching, setIsSearching] = useState(false);
    const [showResults, setShowResults] = useState(false);

    const fetchUserData = useCallback(async () => {
        try {
            const res = await fetch('/api/profile');
            if (res.ok) {
                const data = await res.json();
                setUserName(data.name || 'Usuário');
                setUserImage(data.image);
            }
        } catch (error) { console.error('Erro ao carregar perfil'); }
    }, []);

    const clearSearch = () => {
        setSearchTerm('');
        setSearchResults({ users: [], projects: [], tasks: [], workspaces: [] });
        setShowResults(false);
        searchInputRef.current?.focus();
    };

    const toggleSidebar = () => {
        window.dispatchEvent(new CustomEvent('toggle-sidebar-global'));
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
            if (e.key === 'Escape') setShowResults(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchTerm.length >= 2) {
                setIsSearching(true);
                try {
                    const res = await fetch(`/api/search?q=${encodeURIComponent(searchTerm)}`);
                    if (res.ok) {
                        const data = await res.json();
                        // Forçamos a estrutura para evitar quebras no map
                        setSearchResults({
                            users: data.users || [],
                            projects: data.projects || [],
                            tasks: data.tasks || [],
                            workspaces: data.workspaces || []
                        });
                        setShowResults(true);
                    }
                } catch (err) {
                    console.error("Erro na busca:", err);
                    setSearchResults({ users: [], projects: [], tasks: [], workspaces: [] });
                } finally {
                    setIsSearching(false);
                }
            } else {
                setShowResults(false);
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    useEffect(() => {
        fetchUserData();
        const handleScroll = () => setIsScrolled(window.scrollY > 10);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [fetchUserData]);

    const handleLogout = async () => {
        try {
            const res = await fetch('/api/auth/logout', { method: 'POST' });
            if (res.ok) router.push('/login');
            else toast.error('Erro ao sair');
        } catch (error) { toast.error('Erro de conexão'); }
    };

    const initials = userName.split(' ').map((n) => n[0]).join('').toUpperCase().substring(0, 2);

    return (
        <header className={`sticky top-0 z-50 flex items-center justify-between px-6 py-3 transition-all duration-300 border-b ${isScrolled
            ? 'bg-gray-100/80 dark:bg-gray-800/80 backdrop-blur-md border-gray-200 dark:border-gray-800'
            : 'bg-gray-100 dark:bg-gray-800 border-transparent'
            }`}>
            <div className="flex items-center gap-8 flex-1">
                <button onClick={toggleSidebar} className="p-2 rounded-xl text-gray-500 hover:bg-white dark:hover:bg-gray-950 dark:bg-gray-900/50 hover:text-gray-800 dark:hover:text-gray-50 border border-gray-400 dark:border-gray-900/50 transition-all cursor-pointer">
                    <Menu className="w-5 h-5" />
                </button>

                <Link href="/dashboard" className="group flex items-center gap-3 transition-all active:scale-95">
                    <div className="p-1.5 bg-gray-800 dark:bg-gray-50 rounded-xl shadow-lg shadow-gray-200 dark:shadow-none transition-transform group-hover:rotate-3">
                        <AiOutlineQq className="w-7 h-7 text-white dark:text-gray-950" />
                    </div>
                    <div className="flex flex-col justify-start -space-y-1">
                        <span className="hidden lg:block text-sm font-black text-gray-800 dark:text-gray-50">{userName}</span>
                        <code className="text-xs font-extralight font-mono text-gray-400">Pinguin - API RESTful</code>
                    </div>
                </Link>
            </div>

            <div className="flex items-center gap-3">
                <ToggleMode />

                <div className="hidden md:flex items-center flex-1 max-w-md relative group">
                    <Search className={`absolute left-4 w-3.5 h-3.5 transition-colors ${isSearching ? 'text-blue-500' : 'text-gray-400'}`} />
                    <Input
                        ref={searchInputRef}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onFocus={() => searchTerm.length >= 2 && setShowResults(true)}
                        placeholder="Busca inteligente (Ctrl + K)"
                        className="pl-11 pr-10 h-11 bg-gray-50/50 dark:bg-gray-900/30 border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-50 rounded-xl focus:ring-0 focus:border-gray-400 dark:focus:border-gray-600 transition-all text-xs"
                    />
                    <div className="absolute right-3 flex items-center gap-2">
                        {isSearching ? <Loader2 className="w-3.5 h-3.5 text-gray-400 animate-spin" /> : searchTerm.length > 0 && (
                            <button onClick={clearSearch} className="p-1 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md cursor-pointer">
                                <X className="w-3.5 h-3.5 text-gray-400 hover:text-gray-800 dark:hover:text-gray-50" />
                            </button>
                        )}
                    </div>

                    {showResults && (
                        <div className="absolute top-full mt-2 w-full bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                            <div className="max-h-100 overflow-y-auto p-2 space-y-4">
                                {/* Projetos */}
                                {searchResults?.projects?.length > 0 && (
                                    <div>
                                        <p className="px-3 py-2 text-[10px] font-black uppercase text-gray-400 tracking-widest">Projetos</p>
                                        {searchResults.projects.map((project: any) => (
                                            <button key={project.id} onClick={() => { router.push(`/dashboard/projects/${project.id}`); setShowResults(false); }} className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-xl transition-colors text-left cursor-pointer group/item">
                                                <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 group-hover/item:text-gray-800 dark:group-hover/item:text-gray-50"><Briefcase className="w-4 h-4" /></div>
                                                <span className="text-xs font-bold text-gray-800 dark:text-gray-50">{project.name}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                                {/* Tarefas */}
                                {searchResults?.tasks?.length > 0 && (
                                    <div>
                                        <p className="px-3 py-2 text-[10px] font-black uppercase text-gray-400 tracking-widest">Tarefas</p>
                                        {searchResults.tasks.map((task: any) => (
                                            <button key={task.id} onClick={() => { router.push(`/dashboard/tasks/${task.id}`); setShowResults(false); }} className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-xl transition-colors text-left cursor-pointer group/item">
                                                <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 group-hover/item:text-gray-800 dark:group-hover/item:text-gray-50"><CheckSquare className="w-4 h-4" /></div>
                                                <span className="text-xs font-bold text-gray-800 dark:text-gray-50">{task.title}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                                {/* Usuários */}
                                {searchResults?.users?.length > 0 && (
                                    <div>
                                        <p className="px-3 py-2 text-[10px] font-black uppercase text-gray-400 tracking-widest">Usuários</p>
                                        {searchResults.users.map((user: any) => (
                                            <button key={user.id} onClick={() => { router.push(`/dashboard/users/${user.id}`); setShowResults(false); }} className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-xl transition-colors text-left cursor-pointer">
                                                <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-600 text-[10px] font-black">{user.name.substring(0, 2).toUpperCase()}</div>
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-bold text-gray-800 dark:text-gray-50">{user.name}</span>
                                                    <span className="text-[10px] text-gray-400">{user.email}</span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                                {(!searchResults?.projects?.length && !searchResults?.tasks?.length && !searchResults?.users?.length) && (
                                    <div className="p-8 text-center text-xs text-gray-400 uppercase font-black tracking-widest">Nenhum resultado</div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {showResults && <div className="fixed inset-0 z-[-1]" onClick={() => setShowResults(false)} />}

                <div className="flex items-center gap-1 bg-gray-100/50 dark:bg-gray-900/50 p-1 rounded-2xl border border-gray-200 dark:border-gray-800/50">
                    <Dropdown label={
                        <div className="p-2.5 rounded-xl transition-all text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-gray-800 hover:text-gray-800 dark:hover:text-gray-50 cursor-pointer flex items-center gap-1">
                            <Plus className="w-4.5 h-4.5" />
                            <ChevronDown className="w-3 h-3 opacity-50" />
                        </div>
                    }>
                        <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Ações Rápidas</span>
                        </div>
                        <div className="p-1.5 space-y-0.5 min-w-56 text-left">
                            <DropdownItem onClick={() => router.push('/dashboard/users/new')} className="rounded-lg h-10 text-gray-600 dark:text-gray-300">
                                <UserPlus className="w-4 h-4 mr-3 text-gray-400" /> Novo Usuário
                            </DropdownItem>
                            <DropdownItem onClick={() => router.push('/dashboard/api')} className="rounded-lg h-10 text-gray-600 dark:text-gray-300">
                                <Key className="w-4 h-4 mr-3 text-gray-400" /> Gerenciar API Keys
                            </DropdownItem>
                            <DropdownItem onClick={() => router.push('/dashboard/settings')} className="rounded-lg h-10 text-gray-600 dark:text-gray-300">
                                <SettingsIcon className="w-4 h-4 mr-3 text-gray-400" /> Configurações
                            </DropdownItem>
                        </div>
                    </Dropdown>

                    <Dropdown
                        align="end"
                        label={
                            <div className="p-2.5 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-gray-800 hover:text-gray-800 dark:hover:text-gray-50 transition-all relative cursor-pointer">
                                <Bell className="w-4.5 h-4.5" />
                                <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-linear-to-br from-blue-500 to-indigo-600 animate-pulse"></span>
                            </div>
                        }>
                        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Notificações</span>
                        </div>
                        <div className="p-10 text-center text-xs text-gray-400 min-w-72 font-black uppercase tracking-widest">Sem alertas</div>
                    </Dropdown>
                </div>

                <div className="w-px h-8 bg-gray-200 dark:bg-gray-800 mx-2 hidden md:block"></div>

                <Dropdown label={
                    <div className="flex items-center gap-3 p-1 pl-1 pr-3 rounded-2xl transition-all hover:bg-gray-100 dark:hover:bg-gray-900 cursor-pointer border border-transparent hover:border-gray-200 dark:hover:border-gray-800">
                        <div className="w-9 h-9 rounded-xl bg-linear-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center text-[11px] text-gray-800 dark:text-gray-50 font-black overflow-hidden border border-gray-200 dark:border-gray-700 shadow-xs">
                            {userImage ? <img src={userImage} alt={userName} className="w-full h-full object-cover" /> : initials}
                        </div>
                        <div className="hidden lg:flex flex-col items-start text-left">
                            <span className="text-xs font-bold text-gray-800 dark:text-gray-50 leading-none mb-0.5">{userName.split(' ')[0]}</span>
                            <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 leading-none">Admin</span>
                        </div>
                        <ChevronDown className="w-3 h-3 text-gray-400 hidden lg:block ml-1" />
                    </div>
                }>
                    <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 mb-1 bg-gray-50/50 dark:bg-gray-900/50">
                        <p className="text-[9px] font-black uppercase text-gray-400 tracking-[0.2em] leading-none mb-2">Workspace</p>
                        <p className="text-sm font-bold text-gray-800 dark:text-gray-50 truncate">{userName}</p>
                    </div>
                    <div className="p-1.5 space-y-0.5 text-left">
                        <DropdownItem onClick={() => router.push('/dashboard/profile')} className="rounded-lg h-10 text-gray-600 dark:text-gray-300">
                            <User className="w-4 h-4 mr-3 text-gray-400" /> Meu Perfil
                        </DropdownItem>
                    </div>
                    <div className="h-px bg-gray-100 dark:bg-gray-800 my-1 mx-2"></div>
                    <div className="p-1.5">
                        <DropdownItem onClick={handleLogout} className="rounded-lg h-10 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30">
                            <LogOut className="w-4 h-4 mr-3" /> Logout
                        </DropdownItem>
                    </div>
                </Dropdown>
            </div>
        </header>
    );
}