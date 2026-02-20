// src/app/(pages)/dashboard/users/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { UserCircle, Mail, Shield, Lock, ArrowLeft, Save, ChevronDown } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import Link from 'next/link';
import { Button, Input, Label, Skeleton, Dropdown, DropdownItem } from '@/components/ui';

export default function EditUserPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('USER');
    const [password, setPassword] = useState('');

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await fetch(`/api/users/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    setName(data.name);
                    setEmail(data.email);
                    setRole(data.role);
                } else {
                    toast.error('Falha ao carregar o registro');
                    router.push('/dashboard/users');
                }
            } catch (error) {
                toast.error('Erro de comunicação com o servidor');
            } finally {
                setIsLoading(false);
            }
        };
        fetchUser();
    }, [id, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            const res = await fetch(`/api/users/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, role, password }),
            });

            if (res.ok) {
                toast.success('Registro atualizado com sucesso');
                setPassword('');
            } else {
                toast.error('Falha ao aplicar atualizações');
            }
        } catch (error) {
            toast.error('Erro de conexão');
        } finally {
            setIsSaving(false);
        }
    };

    const roleLabels: Record<string, string> = {
        USER: 'Usuário padrão (User)',
        MANAGER: 'Gerente (Manager)',
        ADMIN: 'Administrador (Admin)'
    };

    if (isLoading) {
        return (
            <div className="w-full max-w-4xl space-y-6">
                <div className="flex items-center gap-4 border-b border-gray-200 dark:border-gray-800 pb-4">
                    <Skeleton className="w-10 h-10 rounded-xl" />
                    <div className="space-y-2">
                        <Skeleton className="w-48 h-6" />
                        <Skeleton className="w-64 h-4" />
                    </div>
                </div>
                <div className="border border-gray-200 dark:border-gray-800 rounded-2xl p-6 space-y-6 bg-white dark:bg-gray-950">
                    <div className="grid grid-cols-2 gap-6">
                        <Skeleton className="w-full h-12 rounded-xl" />
                        <Skeleton className="w-full h-12 rounded-xl" />
                    </div>
                    <Skeleton className="w-1/2 h-12 rounded-xl" />
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-4xl animate-in fade-in duration-500">
            <Toaster position="top-right" richColors />

            <div className="mb-6 pb-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button asChild variant="ghost" className="p-2 h-auto bg-transparent hover:bg-gray-100 dark:hover:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-100 cursor-pointer">
                        <Link href="/dashboard/users">
                            <ArrowLeft className="w-4 h-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-50 tracking-tight">
                            Editar Usuário
                        </h1>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Atualize as credenciais e o nível de acesso da conta.
                        </p>
                    </div>
                </div>
            </div>

            <div className="border rounded-2xl border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
                    <h2 className="text-sm font-bold text-gray-800 dark:text-gray-50">
                        Perfil e permissões
                    </h2>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex flex-col gap-2">
                            <Label className="text-[11px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                                <UserCircle className="w-3.5 h-3.5" /> Nome completo
                            </Label>
                            <Input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Nome do colaborador"
                                required
                                disabled={isSaving}
                                className="bg-gray-50/30 dark:bg-gray-900/30 border-gray-200 dark:border-gray-800"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label className="text-[11px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                                <Mail className="w-3.5 h-3.5" /> E-mail corporativo
                            </Label>
                            <Input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="nome@empresa.com.br"
                                required
                                disabled={isSaving}
                                className="bg-gray-50/30 dark:bg-gray-900/30 border-gray-200 dark:border-gray-800 lowercase"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label className="text-[11px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                            <Shield className="w-3.5 h-3.5" /> Nível de acesso (Role)
                        </Label>
                        <Dropdown
                            label={
                                <div className="w-full max-w-md h-11 px-4 flex items-center justify-between text-sm border rounded-xl transition-all border-gray-200 dark:border-gray-800 bg-gray-50/30 dark:bg-gray-900/30 text-gray-800 dark:text-gray-50 hover:border-gray-400 dark:hover:border-gray-600 cursor-pointer">
                                    <span className="font-medium">{roleLabels[role]}</span>
                                    <ChevronDown className="w-4 h-4 opacity-50" />
                                </div>
                            }
                        >
                            <div className="p-1.5 min-w-64 space-y-0.5">
                                {Object.keys(roleLabels).map((r) => (
                                    <DropdownItem
                                        key={r}
                                        onClick={() => setRole(r)}
                                        className={`rounded-lg h-10 ${role === r ? 'bg-gray-100 dark:bg-gray-900 text-gray-950 dark:text-gray-50 font-bold' : 'text-gray-500'}`}
                                    >
                                        {roleLabels[r]}
                                    </DropdownItem>
                                ))}
                            </div>
                        </Dropdown>
                    </div>

                    <div className="pt-6 border-t border-gray-200 dark:border-gray-800">
                        <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">Segurança</h3>
                        <div className="flex flex-col gap-2">
                            <Label className="text-[11px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                                <Lock className="w-3.5 h-3.5" /> Nova senha (opcional)
                            </Label>
                            <Input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Deixe em branco para manter a atual"
                                disabled={isSaving}
                                className="max-w-md bg-gray-50/30 dark:bg-gray-900/30 border-gray-200 dark:border-gray-800"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end pt-4 gap-3">
                        <Button
                            asChild
                            variant="ghost"
                            className="bg-transparent text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-900 border-none cursor-pointer"
                        >
                            <Link href="/dashboard/users">Voltar</Link>
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSaving}
                            className="px-8 bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 rounded-xl h-11 transition-all cursor-pointer font-bold"
                        >
                            {isSaving ? 'Salvando...' : <><Save className="w-4 h-4 mr-2" /> Salvar alterações</>}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}