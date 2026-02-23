// src/app/(pages)/dashboard/users/page.tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
    Users, Clock, Search, Plus, Edit2, Trash2,
    AlertTriangle, UserMinus, MoreHorizontal, Mail
} from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { Button, Input, Badge, Skeleton, Modal } from '@/components/ui';

type User = {
    id: string;
    name: string;
    email: string;
    username: string;
    role: 'ADMIN' | 'MANAGER' | 'USER';
    createdAt: string;
    image?: string | null; // Adicionado para suportar a imagem
};

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<User | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const fetchUsers = useCallback(async (query = '') => {
        setIsLoading(true);
        try {
            const url = query ? `/api/users?q=${encodeURIComponent(query)}` : '/api/users';
            const res = await fetch(url, { cache: 'no-store' });

            if (res.ok) {
                const data = await res.json();
                setUsers(Array.isArray(data) ? data : []);
            } else {
                setUsers([]);
            }
        } catch (error) {
            toast.error('Erro de sincronização com o banco');
            setUsers([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchUsers(searchTerm);
        }, 400);
        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm, fetchUsers]);

    const confirmDelete = async () => {
        if (!userToDelete) return;
        setIsDeleting(true);
        try {
            const res = await fetch(`/api/users/${userToDelete.id}`, { method: 'DELETE' });
            if (res.ok) {
                toast.success('Usuário removido da organização');
                setUsers(users.filter(u => u.id !== userToDelete.id));
                setIsDeleteModalOpen(false);
            }
        } catch (error) {
            toast.error('Erro na exclusão do registro');
        } finally {
            setIsDeleting(false);
            setUserToDelete(null);
        }
    };

    const getRoleConfig = (role: string) => {
        switch (role) {
            case 'ADMIN': return { label: 'Administrador', color: 'bg-red-50 text-red-700 border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30' };
            case 'MANAGER': return { label: 'Gerente', color: 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30' };
            default: return { label: 'Operador', color: 'bg-gray-50 text-gray-700 border-gray-100 dark:bg-gray-900 dark:text-gray-300 dark:border-gray-800' };
        }
    };

    const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);

    return (
        <div className="w-full space-y-8">
            <Toaster position="top-right" richColors />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-2xl font-black text-gray-800 dark:text-gray-50 tracking-tight uppercase">
                        Gestão de Acessos
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                        Administre usuários, permissões e registros de entrada no workspace.
                    </p>
                </div>
                <Button asChild className="bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 h-11 px-6 gap-2 font-black text-[10px] uppercase tracking-widest rounded-xl">
                    <Link href="/dashboard/users/new">
                        <Plus className="w-4 h-4" /> Novo Usuário
                    </Link>
                </Button>
            </div>

            <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-600 group-focus-within:text-gray-800 dark:group-focus-within:text-gray-50" />
                <Input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filtrar por nome, cargo ou e-mail corporativo..."
                    className="pl-12 h-14 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 rounded-2xl focus:ring-0 focus:border-gray-400 dark:focus:border-gray-600"
                />
            </div>

            <div className="border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden bg-white dark:bg-gray-950">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50/50 dark:bg-gray-900/30 border-b border-gray-100 dark:border-gray-900">
                            <tr>
                                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Identificação</th>
                                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Usuário</th>
                                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Nível de Acesso</th>
                                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Data de Registro</th>
                                <th className="p-4 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-900">
                            {isLoading ? (
                                [1, 2, 3, 4].map((i) => (
                                    <tr key={i}>
                                        <td className="p-5 flex items-center gap-4">
                                            <div className="w-10 h-10 bg-gray-100 dark:bg-gray-900 rounded-full" />
                                            <div className="space-y-2">
                                                <div className="h-4 w-32 bg-gray-100 dark:bg-gray-900 rounded" />
                                                <div className="h-3 w-24 bg-gray-50 dark:bg-gray-800 rounded" />
                                            </div>
                                        </td>
                                        <td className="p-5"><div className="h-6 w-20 bg-gray-100 dark:bg-gray-900 rounded-lg" /></td>
                                        <td className="p-5"><div className="h-4 w-24 bg-gray-50 dark:bg-gray-900 rounded" /></td>
                                        <td className="p-5"><div className="h-8 w-8 ml-auto bg-gray-50 dark:bg-gray-900 rounded" /></td>
                                    </tr>
                                ))
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="p-20 text-center">
                                        <div className="flex flex-col items-center justify-center space-y-4">
                                            <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-full">
                                                <UserMinus className="w-10 h-10 text-gray-300 dark:text-gray-700" />
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-sm font-bold text-gray-800 dark:text-gray-50">Nenhum resultado encontrado</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium max-w-60 mx-auto">
                                                    Não encontramos usuários para "{searchTerm}". Verifique os termos ou crie um novo.
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ) : users.map((user) => {
                                const role = getRoleConfig(user.role);
                                return (
                                    <tr key={user.id} className="group">
                                        <td className="p-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-900 flex items-center justify-center border border-gray-200 dark:border-gray-800 group-hover:bg-white dark:group-hover:bg-gray-800">
                                                    {user.image ? (
                                                        <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-xs font-black text-gray-500 dark:text-gray-400">{getInitials(user.name)}</span>
                                                    )}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-gray-800 dark:text-gray-50 leading-none mb-1">{user.name}</span>
                                                    <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5">
                                                        <Mail className="w-3 h-3" /> {user.email}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            {user.username}
                                        </td>
                                        <td className="p-5">
                                            <Badge className={`${role.color} px-2.5 py-0.5 border text-[9px] font-black uppercase tracking-widest`}>
                                                {role.label}
                                            </Badge>
                                        </td>
                                        <td className="p-5">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    <span className="text-[10px] font-black uppercase tracking-tighter">
                                                        {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 text-gray-400 dark:text-gray-500">
                                                    <span className="ml-5 text-[10px] font-bold font-mono">
                                                        {new Date(user.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-5 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button asChild variant="ghost" className="p-0 rounded-lg text-gray-400 hover:text-emerald-400 dark:hover:text-gray-50 hover:bg-emerald-50! dark:hover:bg-gray-900">
                                                    <Link href={`/dashboard/users/${user.id}`}>
                                                        <Edit2 className="w-4 h-4" />
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    onClick={() => { setUserToDelete(user); setIsDeleteModalOpen(true); }}
                                                    className="p-0 rounded-lg text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Confirmar Exclusão"
            >
                <div className="flex flex-col items-center py-4">
                    <div className="w-16 h-16 bg-red-50 dark:bg-red-950/20 rounded-2xl flex items-center justify-center mb-6 border border-red-100 dark:border-red-900/30">
                        <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
                    </div>
                    <h2 className="text-xl font-black text-gray-800 dark:text-gray-50 mb-2 uppercase tracking-tight text-center">
                        Remover do Sistema?
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center max-w-sm mb-10 leading-relaxed font-medium">
                        O usuário <span className="text-gray-800 dark:text-gray-50 font-bold">{userToDelete?.name}</span> perderá imediatamente o acesso ao ERP. Esta ação não pode ser desfeita.
                    </p>
                    <div className="grid grid-cols-2 gap-4 w-full">
                        <Button
                            variant="outline"
                            className="h-12 border-gray-200 dark:border-gray-800 font-black uppercase text-[10px] tracking-widest rounded-xl"
                            onClick={() => setIsDeleteModalOpen(false)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            className="h-12 bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700 text-white font-black uppercase text-[10px] tracking-widest rounded-xl"
                            onClick={confirmDelete}
                            disabled={isDeleting}
                        >
                            {isDeleting ? 'Excluindo...' : 'Sim, Excluir'}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}