// src/app/(pages)/dashboard/members/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
    AiOutlineUserAdd,
    AiOutlineMail,
    AiOutlineEllipsis,
    AiOutlineInbox,
    AiOutlineDelete,
    AiOutlineEdit,
    AiOutlineLink,
    AiOutlineCopy,
    AiOutlineCheck
} from 'react-icons/ai';
import { Button, Badge, Input } from '@/components/ui';
import { toast, Toaster } from 'sonner';
import { BsShieldCheck } from 'react-icons/bs';

interface Member {
    id: string;
    name: string;
    email: string;
    role: string;
    status: 'ACTIVE' | 'PENDING';
    avatar?: string | null;
}

export default function MembersPage() {
    const [members, setMembers] = useState<Member[]>([]);
    const [loading, setLoading] = useState(true);
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);

    const [inviteLink, setInviteLink] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [isProcessingLink, setIsProcessingLink] = useState(false);

    const fetchMembersAndLink = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/members', { cache: 'no-store' });
            if (res.ok) {
                const data = await res.json();
                setMembers(Array.isArray(data.members) ? data.members : []);

                if (data.inviteCode) {
                    setInviteLink(`${window.location.origin}/invite/${data.inviteCode}`);
                } else {
                    setInviteLink(null);
                }
            } else {
                setMembers([]);
            }
        } catch (error) {
            toast.error('Erro ao conectar com o servidor de membros');
            setMembers([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMembersAndLink();
    }, [fetchMembersAndLink]);

    const getRoleBadgeConfig = (role: string) => {
        switch (role) {
            case 'ADMIN': return 'bg-gray-800 text-white dark:bg-gray-50 dark:text-gray-950';
            case 'MANAGER': return 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
            default: return 'bg-gray-100 text-gray-500 dark:bg-gray-900 dark:text-gray-400';
        }
    };

    const getInitials = (name: string) => name ? name.substring(0, 2).toUpperCase() : 'U';

    const handleGenerateLink = async () => {
        setIsProcessingLink(true);
        try {
            const res = await fetch('/api/members', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'GENERATE' })
            });
            if (res.ok) {
                const data = await res.json();
                setInviteLink(`${window.location.origin}/invite/${data.inviteCode}`);
                toast.success('Link corporativo gerado e salvo com sucesso.');
            } else {
                toast.error('Falha ao gerar o link');
            }
        } catch (error) {
            toast.error('Erro de conexão ao gerar link');
        } finally {
            setIsProcessingLink(false);
        }
    };

    const handleRevokeLink = async () => {
        setIsProcessingLink(true);
        try {
            const res = await fetch('/api/members', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'REVOKE' })
            });
            if (res.ok) {
                setInviteLink(null);
                toast.info('Acesso via link foi revogado no sistema.');
            } else {
                toast.error('Falha ao revogar o link');
            }
        } catch (error) {
            toast.error('Erro de conexão ao revogar link');
        } finally {
            setIsProcessingLink(false);
        }
    };

    const handleCopy = () => {
        if (inviteLink) {
            navigator.clipboard.writeText(inviteLink);
            setCopied(true);
            toast.success('Link copiado para a área de transferência');
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="w-full space-y-8 animate-in fade-in duration-500">
            <Toaster position="top-right" richColors />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-800 dark:text-gray-50 tracking-tight uppercase">Equipe e Acessos</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">Gerencie quem tem acesso ao workspace e defina níveis de privilégio.</p>
                </div>
                <Button asChild className="bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 h-11 px-6 text-[10px] font-black uppercase tracking-[0.2em] shadow-lg gap-2 rounded-xl transition-all cursor-pointer">
                    <Link href="/dashboard/users/new">
                        <AiOutlineUserAdd className="w-4 h-4" /> Convidar Membro
                    </Link>
                </Button>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {/* CORREÇÃO 1: Removido o overflow-hidden deste contêiner */}
                <div className="border border-gray-200 dark:border-gray-800 rounded-3xl bg-white dark:bg-gray-950 shadow-sm">

                    {/* CORREÇÃO 2: Adicionado rounded-t-3xl para manter o design superior perfeito */}
                    <div className="p-6 border-b border-gray-100 dark:border-gray-900 bg-gray-50/30 dark:bg-gray-900/10 rounded-t-3xl">
                        <div className="flex items-center gap-3">
                            <BsShieldCheck className="text-gray-400 dark:text-gray-600 w-4 h-4" />
                            <span className="text-[10px] font-black text-gray-800 dark:text-gray-50 uppercase tracking-widest">Colaboradores da Organização</span>
                        </div>
                    </div>

                    <div className="divide-y divide-gray-100 dark:divide-gray-900">
                        {loading ? (
                            [1, 2, 3].map(i => (
                                <div key={i} className="p-6 flex items-center justify-between animate-pulse">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-900" />
                                        <div className="space-y-2">
                                            <div className="h-3 w-32 bg-gray-100 dark:bg-gray-900 rounded" />
                                            <div className="h-2 w-24 bg-gray-50 dark:bg-gray-900 rounded" />
                                        </div>
                                    </div>
                                    <div className="h-6 w-20 bg-gray-50 dark:bg-gray-900 rounded-lg" />
                                </div>
                            ))
                        ) : members.length > 0 ? (
                            members.map((member, index) => {
                                const isLast = index === members.length - 1;
                                return (
                                    // CORREÇÃO 3: Controle dinâmico de z-index na row (z-50 se aberto, z-0 se fechado)
                                    <div
                                        key={member.id}
                                        className={`p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-gray-50/50 dark:hover:bg-gray-900/20 transition-all group relative ${openMenuId === member.id ? 'z-50' : 'z-0'} ${isLast ? 'rounded-b-3xl' : ''}`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-900 flex items-center justify-center border border-gray-200 dark:border-gray-800 shadow-xs transition-colors group-hover:bg-white dark:group-hover:bg-gray-800 overflow-hidden shrink-0">
                                                {member.avatar ? (
                                                    <img
                                                        src={member.avatar}
                                                        alt={member.name}
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => {
                                                            // Caso a imagem falhe, removemos o src para mostrar as iniciais
                                                            (e.target as HTMLImageElement).style.display = 'none';
                                                            const parent = (e.target as HTMLImageElement).parentElement;
                                                            if (parent) {
                                                                const span = document.createElement('span');
                                                                span.className = "text-xs font-black text-gray-400 dark:text-gray-500 uppercase";
                                                                span.innerText = getInitials(member.name);
                                                                parent.appendChild(span);
                                                            }
                                                        }}
                                                    />
                                                ) : (
                                                    <span className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase">
                                                        {getInitials(member.name)}
                                                    </span>
                                                )}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h4 className="text-sm font-bold text-gray-800 dark:text-gray-50">{member.name}</h4>
                                                    {member.status === 'PENDING' && (
                                                        <Badge className="bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-500 border-none text-[8px] font-black uppercase px-1.5 py-0 tracking-tighter">Aguardando Aceite</Badge>
                                                    )}
                                                </div>
                                                <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium lowercase tracking-tight">{member.email}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-6 pl-14 md:pl-0">
                                            <div className="text-right hidden sm:block">
                                                <Badge className={`border-none px-3 py-1 text-[9px] font-black uppercase tracking-widest shadow-none ${getRoleBadgeConfig(member.role)}`}>
                                                    {member.role}
                                                </Badge>
                                            </div>

                                            <div className="relative isolate">
                                                <button
                                                    onClick={() => setOpenMenuId(openMenuId === member.id ? null : member.id)}
                                                    onBlur={() => setTimeout(() => setOpenMenuId(null), 150)}
                                                    className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-xl transition-colors cursor-pointer"
                                                >
                                                    <AiOutlineEllipsis className="w-6 h-6" />
                                                </button>

                                                {openMenuId === member.id && (
                                                    <div className="absolute right-0 top-12 w-48 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl z-100 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
                                                        <Link href={`/dashboard/users/${member.id}`} className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900 hover:text-gray-900 dark:hover:text-gray-50 cursor-pointer">
                                                            <AiOutlineEdit className="w-4 h-4" /> Editar Acessos
                                                        </Link>
                                                        <div className="w-full h-px bg-gray-100 dark:bg-gray-900 my-1" />
                                                        <button onClick={() => toast.error('Função em construção')} className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer">
                                                            <AiOutlineDelete className="w-4 h-4" /> Revogar Acesso
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="p-20 flex flex-col items-center justify-center text-center space-y-4">
                                <div className="p-5 bg-gray-50 dark:bg-gray-900 rounded-full border border-gray-100 dark:border-gray-800">
                                    <AiOutlineInbox className="w-10 h-10 text-gray-200 dark:text-gray-700" />
                                </div>
                                <div className="max-w-xs space-y-1">
                                    <h3 className="text-[10px] font-black tracking-widest text-gray-800 dark:text-gray-50 uppercase">Sem colaboradores</h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Você é o único membro deste workspace. Comece convidando seu time.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="p-8 border border-gray-200 dark:border-gray-800 rounded-3xl bg-white dark:bg-gray-950 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs border-dashed">
                    <div className="flex items-start gap-4">
                        <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
                            <AiOutlineLink className="text-gray-400 dark:text-gray-500 w-5 h-5" />
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black text-gray-800 dark:text-gray-50 uppercase tracking-widest">Convite via Link Direto</h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 max-w-sm font-medium">Habilite o ingresso simplificado para novos membros através de uma URL única de convite corporativo.</p>
                        </div>
                    </div>

                    {inviteLink ? (
                        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                            <div className="relative w-full sm:w-72">
                                <Input
                                    readOnly
                                    value={inviteLink}
                                    className="h-12 bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 rounded-xl px-4 font-bold text-[11px] text-gray-500 dark:text-gray-400 focus:ring-0 truncate pr-12"
                                />
                                <button
                                    onClick={handleCopy}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 transition-colors cursor-pointer bg-white dark:bg-gray-950 rounded-lg border border-gray-200 dark:border-gray-800 shadow-xs"
                                >
                                    {copied ? <AiOutlineCheck className="w-4 h-4 text-green-500" /> : <AiOutlineCopy className="w-4 h-4" />}
                                </button>
                            </div>
                            <Button
                                variant="ghost"
                                onClick={handleRevokeLink}
                                disabled={isProcessingLink}
                                className="h-12 w-full sm:w-auto px-6 border border-red-200 dark:border-red-900/30 text-[10px] font-black uppercase tracking-widest text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all rounded-xl cursor-pointer disabled:opacity-50"
                            >
                                {isProcessingLink ? '...' : 'Revogar'}
                            </Button>
                        </div>
                    ) : (
                        <Button
                            onClick={handleGenerateLink}
                            variant="outline"
                            disabled={isProcessingLink}
                            className="h-12 w-full md:w-auto border-gray-200 dark:border-gray-800 text-[10px] font-black uppercase tracking-widest px-8 hover:bg-gray-800 hover:text-white dark:hover:bg-gray-50 dark:hover:text-gray-950 transition-all rounded-xl cursor-pointer whitespace-nowrap disabled:opacity-50"
                        >
                            {isProcessingLink ? 'Gerando...' : 'Gerar Link'}
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}