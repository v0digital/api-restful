// src/app/(pages)/dashboard/profile/page.tsx
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { User, Mail, Shield, Calendar, Save, Camera, RefreshCw, Key, Settings } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { Button, Input, Label, Badge } from '@/components/ui';

export default function ProfilePage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('');
    const [createdAt, setCreatedAt] = useState('');
    const [image, setImage] = useState<string | null>(null);

    const [isFetching, setIsFetching] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchProfile = useCallback(async () => {
        setIsFetching(true);
        try {
            const res = await fetch('/api/profile');
            const data = await res.json();

            if (res.ok) {
                setName(data.name);
                setEmail(data.email);
                setRole(data.role);
                setImage(data.image);
                setCreatedAt(new Date(data.createdAt).toLocaleDateString('pt-BR'));
            } else {
                toast.error(data.error || 'Erro ao carregar perfil');
            }
        } catch (error) {
            toast.error('Erro de conexão com a API');
        } finally {
            setIsFetching(false);
        }
    }, []);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await fetch('/api/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email }),
            });

            if (res.ok) {
                toast.success('Perfil atualizado com sucesso');
                fetchProfile();
            } else {
                toast.error('Falha na atualização');
            }
        } catch (error) {
            toast.error('Erro ao salvar alterações');
        } finally {
            setIsLoading(false);
        }
    };

    const handleTriggerUpload = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Limite de 2MB
        if (file.size > 2 * 1024 * 1024) {
            toast.error('A imagem deve ter no máximo 2MB');
            return;
        }

        setIsUploading(true);
        const reader = new FileReader();

        reader.onloadend = async () => {
            const base64String = reader.result as string;

            try {
                const res = await fetch('/api/profile/upload', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ image: base64String }),
                });

                const result = await res.json();

                if (res.ok) {
                    setImage(base64String);
                    toast.success('Foto de perfil atualizada');
                } else {
                    toast.error(result.error || 'Erro no upload');
                }
            } catch (err) {
                toast.error('Falha no servidor de arquivos');
            } finally {
                setIsUploading(false);
            }
        };
        reader.readAsDataURL(file);
    };

    if (isFetching) {
        return (
            <div className="flex h-[60vh] w-full items-center justify-center bg-white dark:bg-gray-950">
                <div className="flex flex-col items-center gap-4">
                    <RefreshCw className="w-8 h-8 text-gray-800 dark:text-gray-50 animate-spin" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Autenticando...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-5xl mx-auto animate-in fade-in duration-500 pb-20">
            <Toaster position="top-right" richColors />

            <div className="mb-10 pb-8 border-b border-gray-200 dark:border-gray-800">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-50 tracking-tight">
                    Configurações de Perfil
                </h1>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 font-medium">
                    Gerencie sua identidade digital no ecossistema ERP.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-4 space-y-6">
                    <div className="p-8 border rounded-2xl border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 flex flex-col items-center shadow-xs">
                        <div className="relative mb-6">
                            <div className="w-32 h-32 rounded-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center border border-gray-200 dark:border-gray-800 overflow-hidden shadow-inner bg-linear-to-br from-white to-gray-50 dark:from-gray-950 dark:to-gray-900">
                                {isUploading ? (
                                    <RefreshCw className="w-8 h-8 text-gray-400 animate-spin" />
                                ) : image ? (
                                    <img src={image} alt={name} className="w-full h-full object-cover" />
                                ) : (
                                    <User className="w-12 h-12 text-gray-300" />
                                )}
                            </div>

                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept="image/*"
                                className="hidden"
                            />

                            <button
                                type="button"
                                onClick={handleTriggerUpload}
                                disabled={isUploading}
                                className="absolute bottom-1 right-1 p-3 bg-gray-800 dark:bg-gray-50 text-white dark:text-gray-950 rounded-xl shadow-2xl hover:scale-110 transition-all border-2 border-white dark:border-gray-950 disabled:opacity-50 cursor-pointer"
                            >
                                <Camera className="w-4 h-4" />
                            </button>
                        </div>
                        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-50 tracking-tight">{name}</h2>
                        <Badge className="mt-3 bg-gray-100 dark:bg-gray-900 text-gray-500 dark:text-gray-100 border-none font-black text-[10px] uppercase tracking-[0.2em] px-4 py-1">
                            {role}
                        </Badge>
                    </div>

                    <div className="p-6 border rounded-2xl border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 space-y-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Desde</span>
                            </div>
                            <span className="text-xs font-bold text-gray-800 dark:text-gray-50">{createdAt}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Shield className="w-4 h-4 text-gray-400" />
                                <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Status</span>
                            </div>
                            <span className="text-[10px] font-black uppercase text-green-500 tracking-widest">Ativo</span>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-8 space-y-6">
                    <div className="p-8 border rounded-2xl border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-xs">
                        <div className="flex items-center gap-3 mb-10">
                            <Settings className="w-5 h-5 text-gray-800 dark:text-gray-50" />
                            <h3 className="text-xs font-black text-gray-800 dark:text-gray-50 uppercase tracking-widest">Dados Cadastrais</h3>
                        </div>

                        <form onSubmit={handleUpdate} className="space-y-8">
                            <div className="grid md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <Label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400 tracking-widest ml-1">Nome Completo</Label>
                                    <div className="relative group">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 group-focus-within:text-gray-800 dark:group-focus-within:text-gray-50 transition-colors" />
                                        <Input
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="pl-12 h-14 bg-gray-50/30 dark:bg-gray-900/10 border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-50 rounded-xl focus:border-gray-800 dark:focus:border-gray-50 transition-all outline-hidden"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <Label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400 tracking-widest ml-1">E-mail Corporativo</Label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 group-focus-within:text-gray-800 dark:group-focus-within:text-gray-50 transition-colors" />
                                        <Input
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="pl-12 h-14 bg-gray-50/30 dark:bg-gray-900/10 border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-50 rounded-xl focus:border-gray-800 dark:focus:border-gray-50 transition-all outline-hidden"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 flex justify-end">
                                <Button type="submit" disabled={isLoading} className="h-14 px-12 bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 font-black text-xs uppercase tracking-[0.2em] rounded-2xl transition-all shadow-xl active:scale-95 disabled:opacity-50">
                                    {isLoading ? <RefreshCw className="w-4 h-4 animate-spin mr-3" /> : <><Save className="w-4 h-4 mr-3" /> Salvar Alterações</>}
                                </Button>
                            </div>
                        </form>
                    </div>

                    <div className="p-8 border rounded-2xl border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 group hover:border-gray-300 dark:hover:border-gray-700 transition-all cursor-pointer shadow-xs">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-6">
                                <div className="p-4 bg-gray-100 dark:bg-gray-900 rounded-2xl group-hover:bg-gray-800 group-hover:text-white dark:group-hover:bg-gray-50 dark:group-hover:text-gray-950 transition-all">
                                    <Key className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-800 dark:text-gray-50 uppercase tracking-tight">Segurança</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-200 font-medium">Gerenciar autenticação de dois fatores e senha.</p>
                                </div>
                            </div>
                            <Button variant="ghost" className="h-12 w-12 rounded-full text-gray-300 hover:text-gray-800 dark:hover:text-gray-50 border border-gray-100 dark:border-gray-800">
                                <RefreshCw className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}