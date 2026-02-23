// src/app/(pages)/dashboard/projects/[id]/page.tsx
'use client';

import { useState, useEffect, use, useCallback } from 'react';
import {
    AiOutlinePlus,
    AiOutlineCheckCircle,
    AiOutlineClockCircle,
    AiOutlineSave,
    AiOutlineLoading3Quarters,
    AiOutlineInbox
} from 'react-icons/ai';
import { Button, Badge, Input } from '@/components/ui';
import { toast } from 'sonner';

interface Task {
    id: string;
    title: string;
    status: 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE' | 'CANCELED';
}

interface ProjectData {
    id: string;
    name: string;
    slug: string;
    tasks: Task[];
}

export default function ProjectDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id: projectId } = use(params);

    const [activeTab, setActiveTab] = useState<'tasks' | 'settings'>('tasks');
    const [loading, setLoading] = useState(true);
    const [project, setProject] = useState<ProjectData | null>(null);
    const [userId, setUserId] = useState<string | null>(null); // ID Dinâmico do Banco

    const [isAddingTask, setIsAddingTask] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    // Sincronização de Perfil e Projeto (Exatidão de IDs)
    const fetchData = useCallback(async () => {
        try {
            // 1. Puxa o perfil para garantir que o userId existe no MySQL
            const profileRes = await fetch('/api/profile');
            const profileData = await profileRes.json();

            // 2. Puxa os dados do projeto
            const projectRes = await fetch(`/api/projects/${projectId}`);
            const projectData = await projectRes.json();

            setUserId(profileData.id);
            setProject(projectData);
        } catch (error) {
            toast.error('Falha na sincronização operacional.');
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleCreateTask = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        const title = newTaskTitle.trim();

        if (!title) return toast.error('Título obrigatório');
        if (!userId) return toast.error('Usuário não autenticado no banco');

        setIsCreating(true);

        try {
            const res = await fetch('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    projectId,
                    userId: userId // Enviando o ID real retornado pelo /api/profile
                })
            });

            const text = await res.text();
            const data = text ? JSON.parse(text) : {};

            if (!res.ok) {
                console.error("ERRO_OPERACIONAL:", data);
                toast.error(data.error || 'Falha no processamento');
                setIsCreating(false);
                return;
            }

            setProject(prev => prev ? { ...prev, tasks: [data, ...(prev.tasks || [])] } : null);
            setNewTaskTitle('');
            setIsAddingTask(false);
            toast.success('Registro alocado no banco.');
        } catch (error) {
            toast.error('Erro de conexão com o Core.');
        } finally {
            setIsCreating(false);
        }
    };

    if (loading) return (
        <div className="w-full h-96 flex items-center justify-center bg-white dark:bg-gray-950">
            <AiOutlineLoading3Quarters className="w-6 h-6 animate-spin text-gray-800 dark:text-gray-50" />
        </div>
    );

    return (
        <div className="w-full space-y-10 animate-in fade-in duration-700 bg-white dark:bg-gray-950">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-gray-200 dark:border-gray-800 pb-10">
                <div className="space-y-3">
                    <div className="flex items-center gap-3">
                        <Badge className="bg-gray-800 dark:bg-gray-50 text-white dark:text-gray-950 border-none font-black text-[9px] uppercase tracking-[0.2em] px-3 py-1 rounded-sm">ERP Ativo</Badge>
                        <span className="text-gray-400 dark:text-gray-500 text-[10px] font-mono font-bold uppercase tracking-widest">UID: {userId?.slice(0, 8)} | PID: {projectId.slice(0, 8)}</span>
                    </div>
                    <h1 className="text-4xl font-black text-gray-800 dark:text-gray-50 tracking-tighter uppercase leading-none">{project?.name}</h1>
                </div>

                <div className="flex items-center gap-1 bg-gray-50 dark:bg-gray-900/50 p-1.5 rounded-2xl border border-gray-200 dark:border-gray-800">
                    {(['tasks', 'settings'] as const).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-8 py-3 text-[10px] font-black uppercase tracking-widest transition-all rounded-xl cursor-pointer ${activeTab === tab ? 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-50 shadow-xl border border-gray-200/50 dark:border-gray-700/50' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                        >
                            {tab === 'tasks' ? 'Fluxo de Trabalho' : 'Configurações'}
                        </button>
                    ))}
                </div>
            </div>

            {activeTab === 'tasks' ? (
                <div className="space-y-8">
                    <div className="flex items-center justify-between">
                        <h2 className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em]">Backlog Operacional</h2>
                        {!isAddingTask && (
                            <button
                                onClick={() => setIsAddingTask(true)}
                                className="bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 h-12 px-8 text-[10px] font-black uppercase tracking-widest rounded-2xl cursor-pointer shadow-2xl transition-all flex items-center gap-2"
                            >
                                <AiOutlinePlus className="w-4 h-4" /> Nova Tarefa
                            </button>
                        )}
                    </div>

                    {isAddingTask && (
                        <div className="p-8 bg-linear-to-br from-gray-50 to-white dark:from-gray-900/40 dark:to-gray-950 border border-gray-200 dark:border-gray-800 rounded-[2.5rem] animate-in slide-in-from-top-4 duration-500">
                            <form onSubmit={handleCreateTask} className="space-y-6">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1">Descrição</label>
                                    <Input
                                        autoFocus
                                        value={newTaskTitle}
                                        onChange={(e) => setNewTaskTitle(e.target.value)}
                                        placeholder="Ex: Definir novas chaves de API..."
                                        className="h-16 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 rounded-2xl px-8 font-bold text-gray-800 dark:text-gray-50 text-lg shadow-xs focus:ring-0"
                                    />
                                </div>
                                <div className="flex items-center gap-4 justify-end">
                                    <button type="button" onClick={() => setIsAddingTask(false)} className="text-[10px] font-black uppercase text-gray-400">Descartar</button>
                                    <Button disabled={isCreating} className="bg-gray-800 dark:bg-gray-50 text-white dark:text-gray-950 h-12 px-10 text-[10px] font-black uppercase rounded-xl shadow-xl">
                                        {isCreating ? <AiOutlineLoading3Quarters className="w-4 h-4 animate-spin" /> : 'Confirmar Registro'}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-5">
                        {project?.tasks && project.tasks.length > 0 ? (
                            project.tasks.map((task) => (
                                <div key={task.id} className="group flex items-center justify-between p-8 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-4xl hover:border-gray-800 dark:hover:border-gray-50 transition-all shadow-xs">
                                    <div className="flex items-center gap-6">
                                        <AiOutlineClockCircle className="w-7 h-7 text-gray-300 dark:text-gray-700" />
                                        <div>
                                            <h4 className="text-md font-black text-gray-800 dark:text-gray-50 uppercase tracking-tight">{task.title}</h4>
                                            <span className="text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest bg-gray-50 dark:bg-gray-900 px-2 py-0.5 rounded-sm">Status: {task.status}</span>
                                        </div>
                                    </div>
                                    <Button variant="outline" className="h-11 px-6 text-[10px] font-black border-gray-200 dark:border-gray-800 uppercase rounded-xl opacity-0 group-hover:opacity-100 transition-all">Visualizar</Button>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center p-24 bg-white dark:bg-gray-950 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-[3rem]">
                                <AiOutlineInbox className="w-16 h-16 text-gray-200 dark:text-gray-800 mb-6" />
                                <h3 className="text-[12px] font-black text-gray-800 dark:text-gray-50 uppercase tracking-[0.4em]">Lista Vazia</h3>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="max-w-2xl space-y-12 animate-in fade-in slide-in-from-bottom-4 bg-white dark:bg-gray-950">
                    <section className="space-y-8">
                        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-900 pb-6">
                            <h3 className="text-[11px] font-black text-gray-800 dark:text-gray-50 uppercase tracking-[0.3em]">Gestão do Ativo</h3>
                            <Button className="h-12 px-8 bg-gray-800 dark:bg-gray-50 text-white dark:text-gray-950 text-[10px] font-black uppercase rounded-xl">
                                <AiOutlineSave className="w-5 h-5 mr-2" /> Salvar
                            </Button>
                        </div>
                        <Input defaultValue={project?.name} className="h-16 bg-gray-50/50 dark:bg-gray-900/30 border-gray-200 dark:border-gray-800 rounded-2xl px-8 font-black text-gray-800 dark:text-gray-50 text-lg focus:ring-0" />
                    </section>
                </div>
            )}
        </div>
    );
}