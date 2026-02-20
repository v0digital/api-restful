// src/app/(pages)/dashboard/users/page.tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Users, Clock, Search, Plus, Edit2, Trash2, AlertTriangle } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { Button, Input, Badge, Skeleton, Modal } from '@/components/ui';

type User = {
    id: string;
    name: string;
    email: string;
    role: 'ADMIN' | 'MANAGER' | 'USER';
    createdAt: string;
};

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState(''); // Estado para o input
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<User | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Função de busca atualizada para aceitar query
    const fetchUsers = useCallback(async (query = '') => {
        setIsLoading(true);
        try {
            const url = query ? `/api/users?q=${encodeURIComponent(query)}` : '/api/users';
            const res = await fetch(url, { cache: 'no-store' });
            if (res.ok) {
                const data = await res.json();
                setUsers(data);
            }
        } catch (error) {
            toast.error('Erro ao sincronizar dados');
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Efeito de busca com Debounce
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchUsers(searchTerm);
        }, 400); // Aguarda 400ms após o usuário parar de digitar

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm, fetchUsers]);

    const confirmDelete = async () => {
        if (!userToDelete) return;
        setIsDeleting(true);
        try {
            const res = await fetch(`/api/users/${userToDelete.id}`, { method: 'DELETE' });
            if (res.ok) {
                toast.success('Usuário removido com sucesso');
                setUsers(users.filter(u => u.id !== userToDelete.id));
                setIsDeleteModalOpen(false);
            }
        } catch (error) {
            toast.error('Erro na exclusão');
        } finally {
            setIsDeleting(false);
            setUserToDelete(null);
        }
    };

    const getRoleConfig = (role: string) => {
        switch (role) {
            case 'ADMIN':
                return { label: 'Admin', color: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900/50' };
            case 'MANAGER':
                return { label: 'Gerente', color: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900/50' };
            default:
                return { label: 'Operador', color: 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-900 dark:text-gray-300 dark:border-gray-800' };
        }
    };

    return (
        <div className="w-full">
            <Toaster position="top-right" richColors />

            <div className="mb-8 pb-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-50">
                            Gestão de Acessos
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-100 font-medium">
                            Controle total de usuários e permissões do sistema.
                        </p>
                    </div>
                </div>
                <Button asChild className="h-12 px-6 gap-2 shadow-sm font-bold uppercase tracking-wider text-xs">
                    <Link href="/dashboard/users/new">
                        <Plus className="w-5 h-5" />
                        Novo Cadastro
                    </Link>
                </Button>
            </div>

            {/* Input de Busca vinculado ao estado */}
            <div className="mb-8 relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-200" />
                <Input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Pesquisar por nome ou e-mail..."
                    className="pl-12 h-14 text-base border-gray-200 dark:border-gray-800 focus:border-gray-400 dark:focus:border-gray-600 transition-all shadow-xs"
                />
            </div>

            <div className="border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden bg-white dark:bg-gray-950 shadow-sm">
                <ul className="divide-y divide-gray-200 dark:divide-gray-800">
                    {isLoading ? (
                        [1, 2, 3].map((i) => (
                            <li key={i} className="p-6 flex items-center gap-4 animate-pulse">
                                <div className="w-12 h-12 bg-gray-100 dark:bg-gray-900 rounded-full" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 w-1/4 bg-gray-100 dark:bg-gray-900 rounded" />
                                    <div className="h-3 w-1/3 bg-gray-50 dark:bg-gray-800 rounded" />
                                </div>
                            </li>
                        ))
                    ) : users.length === 0 ? (
                        <li className="p-12 text-center text-gray-500 dark:text-gray-400">
                            Nenhum usuário encontrado para "{searchTerm}".
                        </li>
                    ) : users.map((user) => {
                        const role = getRoleConfig(user.role);
                        const formattedDate = new Intl.DateTimeFormat('pt-BR', {
                            day: '2-digit', month: '2-digit', year: 'numeric',
                            hour: '2-digit', minute: '2-digit',
                        }).format(new Date(user.createdAt));

                        return (
                            <li key={user.id} className="p-5 flex items-center justify-between hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition-all group">
                                <div className="flex items-center gap-5">
                                    <div className="w-12 h-12 rounded-full bg-white dark:bg-gray-900 border-2 border-gray-100 dark:border-gray-800 flex items-center justify-center shadow-xs">
                                        <Users className="w-6 h-6 text-gray-400 dark:text-gray-200" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-base font-bold text-gray-800 dark:text-gray-50">
                                                {user.name}
                                            </span>
                                            <Badge className={`${role.color} px-3 py-1 border text-[10px] font-black uppercase tracking-widest`}>
                                                {role.label}
                                            </Badge>
                                        </div>
                                        <div className="flex flex-col gap-1 mt-0.5">
                                            <p className="text-sm text-gray-500 dark:text-gray-200 font-medium leading-none">
                                                {user.email}
                                            </p>
                                            <div className="flex items-center gap-1.5 text-gray-400 dark:text-gray-400">
                                                <Clock className="w-3.5 h-3.5" />
                                                <span className="text-[11px] font-bold">
                                                    Criado em: {formattedDate}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <Button asChild variant="outline" className="w-11 h-11 p-0 rounded-lg border-gray-200 dark:border-gray-800">
                                        <Link href={`/dashboard/users/${user.id}`}>
                                            <Edit2 className="w-5 h-5" />
                                        </Link>
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() => { setUserToDelete(user); setIsDeleteModalOpen(true); }}
                                        className="w-11 h-11 p-0 rounded-lg border-gray-200 dark:border-gray-800 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </Button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>

            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Atenção: Ação Irreversível"
            >
                <div className="flex flex-col items-center py-4">
                    <div className="w-16 h-16 bg-red-50 dark:bg-red-950/30 rounded-full flex items-center justify-center mb-6">
                        <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-800 dark:text-gray-50 mb-3 text-center">
                        Excluir Usuário?
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-200 text-center max-w-sm mb-8 leading-relaxed font-medium">
                        Você está prestes a remover <span className="text-gray-900 dark:text-gray-50 font-bold underline">{userToDelete?.email}</span>.
                    </p>
                    <div className="grid grid-cols-2 gap-4 w-full mt-4">
                        <Button
                            variant="outline"
                            className="h-12 font-bold uppercase text-xs tracking-widest"
                            onClick={() => setIsDeleteModalOpen(false)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            className="h-12 bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700 text-white font-bold uppercase text-xs tracking-widest"
                            onClick={confirmDelete}
                            disabled={isDeleting}
                        >
                            {isDeleting ? 'Processando...' : 'Confirmar Exclusão'}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}