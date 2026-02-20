// src/components/Sidebar.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AiOutlineApi, AiOutlineBook, AiOutlineFileProtect, AiOutlineHistory, AiOutlineSetting, AiOutlineUserSwitch } from 'react-icons/ai';
import { Button } from './ui';

const navLinks = [
    { name: 'Visão Geral', href: '/dashboard', icon: AiOutlineBook },
    { name: 'Usuários e Acessos', href: '/dashboard/users', icon: AiOutlineUserSwitch },
    { name: 'Logs de Auditoria', href: '/dashboard/logs', icon: AiOutlineHistory },
    { name: 'Configurações da API', href: '/dashboard/settings', icon: AiOutlineSetting },
    { name: 'Chave de acesso da API', href: '/dashboard/api', icon: AiOutlineApi },
    { name: 'Documentação', href: '/dashboard/docs', icon: AiOutlineFileProtect },
];

export function Info() {
    const router = useRouter();
    const pathname = usePathname();

    // Estados para os dados autenticados
    const [userData, setUserData] = useState({
        name: 'Carregando...',
        device: 'Sincronizando...',
        image: null as string | null // Adicionado campo de imagem
    });

    useEffect(() => {
        // Busca os dados da API que consome seu lib/auth.ts
        const fetchProfile = async () => {
            try {
                const res = await fetch('/api/auth/me');
                if (res.ok) {
                    const data = await res.json();
                    setUserData({
                        name: data.name,
                        device: data.device,
                        image: data.image // Setando a imagem recebida
                    });
                }
            } catch (error) {
                console.error("Erro ao carregar perfil");
            }
        };
        fetchProfile();
    }, []);

    return (
        <aside className="w-full md:w-72 shrink-0 flex flex-col gap-6">
            <div className="flex flex-col justify-start gap-3 pb-6 border-b border-gray-200 dark:border-gray-800">
                <div className="w-75 h-75 rounded-full bg-gray-800 dark:bg-gray-50 flex items-center justify-center overflow-hidden mb-2">
                    {userData.image ? (
                        <img src={userData.image} alt={userData.name} className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-white dark:text-gray-900 font-semibold text-lg">
                            {userData.name.charAt(0).toUpperCase()}
                        </span>
                    )}
                </div>
                <div>
                    <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-50">
                        {userData.name}
                    </h2>
                    <span className="text-md text-gray-500 dark:text-gray-100 uppercase font-medium">
                        {userData.device}
                    </span>
                </div>
                <div>
                    <p className="pb-6 text-sm text-gray-500 dark:text-gray-100">
                        Especialistas em desenvolvimento de alta performance com Next.js e Laravel para empresas que buscam escala, elegância e precisão técnica.
                    </p>
                    <Button
                        onClick={() => router.push('/dashboard/profile')}
                        variant="outline"
                        className="w-full h-8 bg-gray-100! dark:bg-gray-900! hover:bg-gray-200! dark:hover:bg-gray-800! text-gray-800 dark:text-gray-50"
                    >
                        Editar Perfil
                    </Button>
                </div>
            </div>

            <div>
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
        </aside>
    );
}