// src/app/(pages)/dashboard/projects/page.tsx
'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import {
    AiOutlinePlus,
    AiOutlineProject,
    AiOutlineCalendar,
    AiOutlineMore,
    AiOutlineInbox,
    AiOutlineEye,
    AiOutlineLoading3Quarters,
    AiOutlineWarning,
    AiOutlineClose
} from 'react-icons/ai';
import { Button, Badge } from '@/components/ui';
import { toast } from 'sonner';
import { TrashIcon } from 'lucide-react';

interface Project {
    id: string;
    name: string;
    description: string;
    status: 'ACTIVE' | 'ARCHIVED' | 'PLANNING' | 'active';
    createdAt: string;
    _count: { tasks: number };
}

export default function ProjectsPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);
    const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const dropdownRef = useRef<HTMLDivElement | null>(null);

    const fetchProjects = async () => {
        try {
            const res = await fetch('/api/projects');
            const data = await res.json();
            setProjects(Array.isArray(data) ? data : []);
        } catch (error) {
            toast.error('Erro ao sincronizar projetos');
            setProjects([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchProjects(); }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setOpenDropdown(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const confirmDelete = async () => {
        if (!projectToDelete) return;
        setIsDeleting(true);

        try {
            const res = await fetch(`/api/projects/${projectToDelete.id}`, { method: 'DELETE' });
            if (res.ok) {
                setProjects(prev => prev.filter(p => p.id !== projectToDelete.id));
                toast.success(`Projeto ${projectToDelete.name} excluído com sucesso`);
                setProjectToDelete(null);
            } else {
                toast.error('Erro interno ao processar exclusão');
            }
        } catch (error) {
            toast.error('Falha na comunicação com o servidor');
        } finally {
            setIsDeleting(false);
            setOpenDropdown(null);
        }
    };

    const getStatusColor = (status: string) => {
        const s = status.toUpperCase();
        switch (s) {
            case 'ACTIVE': return 'text-green-600 bg-green-50 dark:bg-green-950/30 dark:text-green-400';
            case 'PLANNING': return 'text-blue-600 bg-blue-50 dark:bg-blue-950/30 dark:text-blue-400';
            default: return 'text-gray-500 bg-gray-50 dark:bg-gray-800 dark:text-gray-300';
        }
    };

    return (
        <div className="w-full space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-50 tracking-tight">Projetos Estratégicos</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-100 font-medium">Gestão centralizada de ativos da organização.</p>
                </div>
                <Button asChild className="bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 h-10 px-6 text-[11px] font-black uppercase tracking-widest transition-all cursor-pointer">
                    <Link href="/dashboard/projects/new" className="flex items-center gap-2">
                        <AiOutlinePlus className="w-4 h-4" /> Novo Projeto
                    </Link>
                </Button>
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <AiOutlineLoading3Quarters className="w-8 h-8 animate-spin text-gray-800 dark:text-gray-50" />
                </div>
            ) : projects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projects.map((project) => (
                        <div key={project.id} className="group relative flex flex-col justify-between p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 hover:border-gray-400 dark:hover:border-gray-600 transition-all shadow-xs">
                            <div>
                                <div className="flex items-start justify-between mb-4">
                                    <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
                                        <AiOutlineProject className="w-6 h-6 text-gray-400 dark:text-gray-200" />
                                    </div>

                                    <div className="relative z-20">
                                        <button
                                            onClick={() => setOpenDropdown(openDropdown === project.id ? null : project.id)}
                                            className="text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 p-1 cursor-pointer transition-colors"
                                        >
                                            <AiOutlineMore className="w-6 h-6" />
                                        </button>

                                        {openDropdown === project.id && (
                                            <div
                                                ref={dropdownRef}
                                                className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl py-2 animate-in fade-in zoom-in-95 duration-200"
                                            >
                                                <Link
                                                    href={`/dashboard/projects/${project.id}`}
                                                    className="flex items-center gap-3 px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-gray-800 dark:text-gray-50 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
                                                >
                                                    <AiOutlineEye className="w-4 h-4" /> Visualizar
                                                </Link>
                                                <button
                                                    onClick={() => setProjectToDelete(project)}
                                                    className="w-full flex items-center gap-3 px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                                                >
                                                    <TrashIcon className="w-4 h-4" /> Excluir Projeto
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-50 mb-2 truncate">{project.name}</h3>
                                <p className="text-sm text-gray-400 dark:text-gray-200 line-clamp-2 leading-relaxed mb-6 font-medium">
                                    {project.description || 'Nenhuma descrição alocada.'}
                                </p>
                            </div>

                            <div className="pt-4 border-t border-gray-100 dark:border-gray-900 flex items-center justify-between">
                                <Badge className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 border-none shadow-none ${getStatusColor(project.status)}`}>
                                    {project.status}
                                </Badge>
                                <div className="text-[9px] font-black text-gray-800 dark:text-gray-50 px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg uppercase tracking-widest">
                                    {project._count?.tasks || 0} Tasks
                                </div>
                            </div>

                            {openDropdown !== project.id && (
                                <Link href={`/dashboard/projects/${project.id}`} className="absolute inset-0 z-0 rounded-2xl" />
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl bg-gray-50/30 dark:bg-gray-950/20">
                    <AiOutlineInbox className="w-12 h-12 text-gray-200 dark:text-gray-700 mb-4" />
                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-50">Sem projetos</h3>
                    <Button asChild className="mt-6 bg-gray-800 dark:bg-gray-50 text-white dark:text-gray-950 h-11 px-8 text-[11px] font-black uppercase rounded-xl cursor-pointer">
                        <Link href="/dashboard/projects/new">Criar Ativo</Link>
                    </Button>
                </div>
            )}

            {/* Custom Confirmation Modal */}
            {projectToDelete && (
                <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-gray-950/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="w-full max-w-md bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8">
                            <div className="flex items-center justify-between mb-6">
                                <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-2xl text-red-500">
                                    <AiOutlineWarning className="w-6 h-6" />
                                </div>
                                <button
                                    onClick={() => setProjectToDelete(null)}
                                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-xl transition-colors text-gray-400 cursor-pointer"
                                >
                                    <AiOutlineClose className="w-5 h-5" />
                                </button>
                            </div>

                            <h2 className="text-xl font-black text-gray-800 dark:text-gray-50 uppercase tracking-tighter mb-2">Confirmar Exclusão</h2>
                            <p className="text-sm text-gray-400 dark:text-gray-200 font-medium leading-relaxed">
                                Você está prestes a remover permanentemente o projeto <span className="text-gray-800 dark:text-gray-50 font-black">"{projectToDelete.name}"</span>. Esta ação não poderá ser desfeita.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 p-6 bg-gray-50/50 dark:bg-gray-900/30 border-t border-gray-100 dark:border-gray-800">
                            <button
                                onClick={() => setProjectToDelete(null)}
                                className="flex-1 h-12 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 transition-colors cursor-pointer"
                            >
                                Cancelar
                            </button>
                            <button
                                disabled={isDeleting}
                                onClick={confirmDelete}
                                className="flex-2 bg-red-500 hover:bg-red-600 text-white h-12 px-8 text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-red-500/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center cursor-pointer"
                            >
                                {isDeleting ? <AiOutlineLoading3Quarters className="w-4 h-4 animate-spin" /> : 'Confirmar e Deletar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}