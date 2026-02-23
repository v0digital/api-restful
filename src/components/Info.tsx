// src/components/dashboard/Info.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    AiOutlineGlobal,
    AiOutlineMail,
    AiOutlinePartition,
    AiOutlineSafetyCertificate,
    AiOutlineTeam,
    AiOutlineGithub,
    AiOutlineYoutube,
    AiOutlineTwitch,
    AiOutlineLink,
    AiOutlineBank
} from 'react-icons/ai';
import { BiSolidBadgeCheck } from 'react-icons/bi';

interface UserProfile {
    name: string;
    bio: string;
    profession: string;
    company: string;
    website: string;
    twitch: string;
    github: string;
    youtube: string;
    role: string;
    email: string;
    workspace: string;
    location: string;
    image: string | null;
    status: 'online' | 'offline';
}

export function Info() {
    const router = useRouter();
    const [user, setUser] = useState<UserProfile | null>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await fetch('/api/auth/me');
                if (res.ok) {
                    const data = await res.json();
                    setUser({
                        name: data.name,
                        bio: data.bio,
                        profession: data.profession,
                        company: data.company,
                        website: data.website,
                        twitch: data.twitch,
                        github: data.github,
                        youtube: data.youtube,
                        role: data.role || 'Developer',
                        email: data.email,
                        workspace: data.workspaceName || 'V0 Digital',
                        location: data.location || 'Brasil',
                        image: data.image,
                        status: 'online'
                    });
                }
            } catch (error) {
                // Erro tratado sem poluição visual
            }
        };
        fetchProfile();
    }, []);

    if (!user) return <div className="w-full md:w-72 border border-gray-200 dark:border-gray-800 h-96 rounded-3xl" />;

    return (
        <aside className="w-full md:w-72 shrink-0 flex flex-col gap-6">
            {/* Seção de Avatar e Nome */}
            <div className="flex flex-col gap-4">
                <div className="relative w-full aspect-square max-w-70 rounded-full border border-gray-200 dark:border-gray-800">
                    <div className="w-full h-full rounded-full overflow-hidden">
                        {user.image ? (
                            <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-900">
                                <span className="text-4xl text-gray-800 dark:text-gray-50 font-black uppercase">
                                    {user.name.charAt(0)}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Status Indicator à frente do elemento */}
                    <div className="absolute bottom-10 right-4.5 w-6 h-6 rounded-full border-2 border-white dark:border-gray-950 bg-green-500 z-50" />
                </div>

                <div className="relative">
                    <h2 className="text-2xl font-black text-gray-800 dark:text-gray-50 leading-none tracking-tighter uppercase">
                        {user.name}
                    </h2>
                    <div className="absolute right-18 bottom-11">
                        <BiSolidBadgeCheck className="w-4 h-4 text-blue-400" />
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-100 font-bold mt-1">
                        @{user.name.toLowerCase().replace(/\s/g, '')}
                    </p>
                </div>
            </div>

            {/* Bio Técnica */}
            <div>
                <p className="text-xs text-gray-400 dark:text-gray-200 leading-relaxed font-medium">
                    {user.bio || 'Especialista em arquiteturas dinâmicas e ERPs profissionais.'}
                </p>
            </div>

            <button
                onClick={() => router.push('/dashboard/profile')}
                className="w-full h-12 border border-gray-300/50 dark:border-gray-800/50 bg-gray-200 hover:bg-gray-200/80 dark:bg-gray-800 dark:hover:bg-gray-800/80 text-gray-500 dark:text-gray-50 font-black text-[10px] uppercase tracking-widest rounded-xl cursor-pointer"
            >
                Editar Perfil
            </button>

            {/* Metadados Técnicos do Banco */}
            <div className="flex flex-col gap-3 pt-2">
                <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                    <AiOutlineTeam className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-800 dark:text-gray-50">{user.workspace}</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                    <AiOutlinePartition className="w-4 h-4 text-gray-400" />
                    <span>{user.role}</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                    <AiOutlineBank className="w-4 h-4 text-gray-400" />
                    <span>{user.company || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                    <AiOutlineGlobal className="w-4 h-4 text-gray-400" />
                    <span>{user.location}</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100 overflow-hidden">
                    <AiOutlineMail className="w-4 h-4 text-gray-400" />
                    <span className="truncate">{user.email}</span>
                </div>

                {/* Links e Redes Sociais */}
                {user.website && (
                    <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                        <AiOutlineLink className="w-4 h-4 text-gray-400" />
                        <span className="truncate">{user.website}</span>
                    </div>
                )}
                {user.github && (
                    <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                        <AiOutlineGithub className="w-4 h-4 text-gray-400" />
                        <span>{user.github}</span>
                    </div>
                )}
                {user.youtube && (
                    <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                        <AiOutlineYoutube className="w-4 h-4 text-gray-400" />
                        <span>{user.youtube}</span>
                    </div>
                )}
                {user.twitch && (
                    <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100">
                        <AiOutlineTwitch className="w-4 h-4 text-gray-400" />
                        <span>{user.twitch}</span>
                    </div>
                )}

                <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-100 pt-2">
                    <AiOutlineSafetyCertificate className="w-4 h-4 text-gray-400" />
                    <span className="text-green-600 dark:text-green-400 text-[10px] uppercase tracking-widest">
                        Verificado
                    </span>
                </div>
            </div>

            <div className="pt-6 border-t border-gray-200 dark:border-gray-800">
                <h3 className="text-[10px] font-black text-gray-800 dark:text-gray-50 uppercase tracking-widest mb-4">Organizações</h3>
                <div className="flex gap-2">
                    <div className="w-10 h-10 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-900 flex items-center justify-center font-black text-[10px] text-gray-400 uppercase">
                        V0
                    </div>
                    <div className="w-10 h-10 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-900 flex items-center justify-center font-black text-[10px] text-gray-400 uppercase">
                        ERP
                    </div>
                </div>
            </div>
        </aside>
    );
}