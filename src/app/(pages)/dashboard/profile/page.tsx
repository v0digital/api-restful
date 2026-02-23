// src/app/(pages)/dashboard/profile/page.tsx
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { User, Mail, Building2, Briefcase, Globe, BadgeCheck, Camera, Key, Settings, Loader2, Github, Instagram, Youtube, Twitch, InstagramIcon, TwitchIcon } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { Input, Badge } from '@/components/ui';
import { BiSolidBadgeCheck } from 'react-icons/bi';

interface UserData {
    id: string;
    name: string;
    email: string;
    username: string | null;
    bio: string | null;
    profession: string | null;
    company: string | null;
    location: string | null;
    instagram: string | null;
    github: string | null;
    youtube: string | null;
    twitch: string | null;
    role: string;
    image: string | null;
    createdAt: string;
    workspaces?: { workspace: { name: string } }[];
}

export default function ProfilePage() {
    const [user, setUser] = useState<UserData | null>(null);
    const [isFetching, setIsFetching] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchProfile = useCallback(async () => {
        setIsFetching(true);
        try {
            const res = await fetch('/api/profile');
            if (!res.ok) throw new Error();
            const data = await res.json();
            setUser(data);
        } catch (error) {
            toast.error('Erro ao sincronizar dados do perfil');
        } finally {
            setIsFetching(false);
        }
    }, []);

    useEffect(() => { fetchProfile(); }, [fetchProfile]);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        setIsLoading(true);
        try {
            const res = await fetch('/api/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(user),
            });
            if (res.ok) toast.success('Perfil atualizado com sucesso');
            else throw new Error();
        } catch (error) {
            toast.error('Erro ao salvar alterações');
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;
        if (file.size > 2 * 1024 * 1024) return toast.error('Limite máximo 2MB');

        setIsUploading(true);
        const reader = new FileReader();
        reader.onloadend = async () => {
            try {
                const res = await fetch('/api/profile/upload', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: user.id, image: reader.result }),
                });
                if (res.ok) {
                    setUser({ ...user, image: reader.result as string });
                    toast.success('Avatar atualizado');
                }
            } catch (err) {
                toast.error('Falha no upload da imagem');
            } finally {
                setIsUploading(false);
            }
        };
        reader.readAsDataURL(file);
    };

    if (isFetching) {
        return (
            <div className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-white dark:bg-gray-950">
                <Loader2 className="w-8 h-8 text-gray-800 dark:text-gray-50 animate-spin" />
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-gray-200">Autenticando Identidade</p>
            </div>
        );
    }

    const getInitials = (name: string) => name ? name.charAt(0).toUpperCase() : 'U';

    return (
        <div className="w-full max-w-7xl mx-auto pb-24 px-4 md:px-8">
            <Toaster position="top-right" richColors />

            <header className="mb-12 border-b border-gray-200 dark:border-gray-800 pb-10">
                <h1 className="text-4xl font-black text-gray-800 dark:text-gray-50 tracking-tighter uppercase">Meu Perfil</h1>
                <p className="text-sm text-gray-500 dark:text-gray-100 font-medium mt-2">Gerencie sua identidade, redes e configurações no ERP.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

                <aside className="lg:col-span-4 space-y-8 lg:sticky lg:top-8">
                    <div className="flex flex-col p-8 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm">
                        <div className="relative group cursor-pointer w-44 h-44 mx-auto mb-8" onClick={() => fileInputRef.current?.click()}>
                            <div className="w-full h-full rounded-full bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center overflow-hidden group-hover:border-gray-400 dark:group-hover:border-gray-600">
                                {isUploading ? (
                                    <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                                ) : user?.image ? (
                                    <img src={user.image} className="w-full h-full object-cover" alt="Avatar" />
                                ) : (
                                    <span className="text-5xl font-black text-gray-800 dark:text-gray-50">{getInitials(user?.name || '')}</span>
                                )}
                            </div>
                            <div className="absolute inset-0 bg-gray-950/40 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center backdrop-blur-sm transition-opacity">
                                <Camera className="w-8 h-8 text-white" />
                            </div>
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                        </div>

                        <div className="text-left space-y-4">
                            <div>
                                <h2 className="text-2xl font-black text-gray-800 dark:text-gray-50 tracking-tight">{user?.name}</h2>
                                <p className="text-sm text-gray-500 dark:text-gray-100 font-bold mt-1">@{user?.username || 'definir_usuario'}</p>
                            </div>

                            <p className="text-xs text-gray-400 dark:text-gray-200 leading-relaxed font-medium">
                                {user?.bio || 'Escreva uma breve descrição sobre suas habilidades e cargo.'}
                            </p>

                            <div className="space-y-3 pt-6 border-t border-gray-200 dark:border-gray-800">
                                <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                                    <BiSolidBadgeCheck className="w-4 h-4 text-blue-400" /> {user?.role}
                                </div>
                                <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                                    <Building2 className="w-4 h-4" /> {user?.company || 'N/A'}
                                </div>
                                <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                                    <Briefcase className="w-4 h-4" /> {user?.profession || 'N/A'}
                                </div>
                                <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                                    <Globe className="w-4 h-4" /> {user?.location || 'N/A'}
                                </div>
                                <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                                    <Mail className="w-4 h-4" /> {user?.email}
                                </div>
                                <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                                    <InstagramIcon className="w-4 h-4" /> {user?.instagram || 'N/A'}
                                </div>
                                <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                                    <Github className="w-4 h-4" /> {user?.github || 'N/A'}
                                </div>
                                <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                                    <Youtube className="w-4 h-4" /> {user?.youtube || 'N/A'}
                                </div>
                                <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                                    <TwitchIcon className="w-4 h-4" /> {user?.twitch || 'N/A'}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm">
                        <h4 className="text-[10px] font-black text-gray-800 dark:text-gray-50 uppercase tracking-widest mb-6">Workspaces Ativos</h4>
                        <div className="flex flex-wrap gap-2">
                            {user?.workspaces && user.workspaces.length > 0 ? (
                                user.workspaces.map((w, idx) => (
                                    <Badge key={idx} className="bg-gray-100 dark:bg-gray-900 text-gray-500 dark:text-gray-200 border-gray-200 dark:border-gray-800 font-black px-4 py-2 uppercase text-[10px] rounded-xl">
                                        {w.workspace.name}
                                    </Badge>
                                ))
                            ) : (
                                <p className="text-[10px] font-bold text-gray-400">Nenhum workspace.</p>
                            )}
                        </div>
                    </div>
                </aside>

                <main className="lg:col-span-8 space-y-8">
                    <div className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-3xl p-10 shadow-sm">
                        <div className="flex items-center gap-3 mb-12">
                            <Settings className="w-5 h-5 text-gray-400" />
                            <h3 className="text-[10px] font-black text-gray-800 dark:text-gray-50 uppercase tracking-widest">Informações de Perfil</h3>
                        </div>

                        <form onSubmit={handleUpdate} className="space-y-12">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-500 dark:text-gray-100 uppercase tracking-widest ml-1">Nome Completo</label>
                                    <Input
                                        value={user?.name || ''}
                                        onChange={e => setUser(prev => prev ? { ...prev, name: e.target.value } : null)}
                                        className="h-14 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 rounded-2xl px-6 font-bold text-gray-800 dark:text-gray-50 focus:border-gray-800 dark:focus:border-gray-50"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-500 dark:text-gray-100 uppercase tracking-widest ml-1">Username</label>
                                    <Input
                                        value={user?.username || ''}
                                        onChange={e => setUser(prev => prev ? { ...prev, username: e.target.value } : null)}
                                        className="h-14 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 rounded-2xl px-6 font-bold text-gray-800 dark:text-gray-50 focus:border-gray-800 dark:focus:border-gray-50"
                                    />
                                </div>
                                <div className="space-y-3 md:col-span-2">
                                    <label className="text-[10px] font-black text-gray-500 dark:text-gray-100 uppercase tracking-widest ml-1">Bio</label>
                                    <textarea
                                        value={user?.bio || ''}
                                        onChange={e => setUser(prev => prev ? { ...prev, bio: e.target.value } : null)}
                                        rows={4}
                                        className="w-full p-6 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl font-medium text-sm text-gray-800 dark:text-gray-50 focus:border-gray-800 dark:focus:border-gray-50 outline-none resize-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-4 border-t border-gray-100 dark:border-gray-800">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-500 dark:text-gray-100 uppercase tracking-widest ml-1">Empresa</label>
                                    <Input
                                        value={user?.company || ''}
                                        onChange={e => setUser(prev => prev ? { ...prev, company: e.target.value } : null)}
                                        className="h-14 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 rounded-2xl px-6 font-bold text-gray-800 dark:text-gray-50 focus:border-gray-800 dark:focus:border-gray-50"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-500 dark:text-gray-100 uppercase tracking-widest ml-1">Cargo</label>
                                    <Input
                                        value={user?.profession || ''}
                                        onChange={e => setUser(prev => prev ? { ...prev, profession: e.target.value } : null)}
                                        className="h-14 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 rounded-2xl px-6 font-bold text-gray-800 dark:text-gray-50 focus:border-gray-800 dark:focus:border-gray-50"
                                    />
                                </div>
                            </div>

                            {/* REDES SOCIAIS COMPLETO */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-4 border-t border-gray-100 dark:border-gray-800">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-500 dark:text-gray-100 uppercase tracking-widest ml-1 flex items-center gap-2"><Instagram className="w-3 h-3" /> Instagram</label>
                                    <Input
                                        value={user?.instagram || ''}
                                        onChange={e => setUser(prev => prev ? { ...prev, instagram: e.target.value } : null)}
                                        className="h-14 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 rounded-2xl px-6 font-bold text-gray-800 dark:text-gray-50 focus:border-gray-800 dark:focus:border-gray-50"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-500 dark:text-gray-100 uppercase tracking-widest ml-1 flex items-center gap-2"><Github className="w-3 h-3" /> Github</label>
                                    <Input
                                        value={user?.github || ''}
                                        onChange={e => setUser(prev => prev ? { ...prev, github: e.target.value } : null)}
                                        className="h-14 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 rounded-2xl px-6 font-bold text-gray-800 dark:text-gray-50 focus:border-gray-800 dark:focus:border-gray-50"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-500 dark:text-gray-100 uppercase tracking-widest ml-1 flex items-center gap-2"><Youtube className="w-3 h-3" /> Youtube</label>
                                    <Input
                                        value={user?.youtube || ''}
                                        onChange={e => setUser(prev => prev ? { ...prev, youtube: e.target.value } : null)}
                                        className="h-14 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 rounded-2xl px-6 font-bold text-gray-800 dark:text-gray-50 focus:border-gray-800 dark:focus:border-gray-50"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-500 dark:text-gray-100 uppercase tracking-widest ml-1 flex items-center gap-2"><Twitch className="w-3 h-3" /> Twitch</label>
                                    <Input
                                        value={user?.twitch || ''}
                                        onChange={e => setUser(prev => prev ? { ...prev, twitch: e.target.value } : null)}
                                        className="h-14 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 rounded-2xl px-6 font-bold text-gray-800 dark:text-gray-50 focus:border-gray-800 dark:focus:border-gray-50"
                                    />
                                </div>
                            </div>

                            <div className="pt-8 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex items-center justify-center bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 h-16 px-16 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Salvar Alterações'}
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="bg-linear-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-950 border border-gray-200 dark:border-gray-800 rounded-3xl p-8 flex items-center justify-between group cursor-pointer hover:border-gray-400 dark:hover:border-gray-600">
                        <div className="flex items-center gap-6">
                            <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 group-hover:bg-gray-800 group-hover:text-white dark:group-hover:bg-gray-50 dark:group-hover:text-gray-950">
                                <Key className="w-6 h-6" />
                            </div>
                            <div>
                                <h4 className="text-[10px] font-black text-gray-800 dark:text-gray-50 uppercase tracking-widest">Segurança</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-100 font-medium mt-1">Gerencie chaves e autenticação 2FA.</p>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}