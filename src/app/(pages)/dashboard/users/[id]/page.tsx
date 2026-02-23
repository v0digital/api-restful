// src/app/(pages)/dashboard/users/[id]/page.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { UserCircle, Mail, Shield, Lock, ArrowLeft, Save, ChevronDown, Camera, Loader2, Eye, EyeOff, Check, X, UserLockIcon } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import Link from 'next/link';
import { Button, Input, Label, Skeleton, Dropdown, DropdownItem } from '@/components/ui';

export default function EditUserPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [role, setRole] = useState('USER');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [image, setImage] = useState<string | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    // Validação de segurança da senha (apenas se o usuário digitar algo)
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/.test(password);
    const hasMinLength = password.length >= 8;

    // Se a senha estiver vazia, é válida (pois não será atualizada). Se tiver algo, precisa passar na validação.
    const isPasswordValid = password === '' || (hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar && hasMinLength);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await fetch(`/api/users/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    setName(data.name || '');
                    setEmail(data.email || '');
                    setUsername(data.username || '');
                    setRole(data.role || 'USER');
                    setImage(data.image || null);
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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            toast.error('O limite máximo para a imagem é 2MB.');
            return;
        }

        setIsUploading(true);
        const reader = new FileReader();
        reader.onloadend = () => {
            setImage(reader.result as string);
            setIsUploading(false);
            toast.success('Nova imagem carregada temporariamente.');
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!isPasswordValid) {
            toast.error('A nova senha não atende aos requisitos mínimos de segurança.');
            return;
        }

        setIsSaving(true);

        try {
            const res = await fetch(`/api/users/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    email,
                    username,
                    role,
                    password,
                    image,
                    executorId: "admin_sistema"
                }),
            });

            if (res.ok) {
                toast.success('Registro atualizado com sucesso');
                setPassword(''); // Limpa o campo de senha após salvar
            } else {
                const data = await res.json();
                toast.error(data.error || 'Falha ao aplicar atualizações');
            }
        } catch (error) {
            toast.error('Erro de conexão com o servidor');
        } finally {
            setIsSaving(false);
        }
    };

    const roleLabels: Record<string, string> = {
        USER: 'Usuário padrão (User)',
        MANAGER: 'Gerente (Manager)',
        ADMIN: 'Administrador (Admin)'
    };

    const getInitials = (name: string) => name ? name.charAt(0).toUpperCase() : 'U';

    const RequirementItem = ({ isValid, text }: { isValid: boolean, text: string }) => (
        <div className="flex items-center gap-2">
            {isValid ? <Check className="w-3 h-3 text-green-500" /> : <X className="w-3 h-3 text-gray-300 dark:text-gray-700" />}
            <span className={`text-[10px] font-black uppercase tracking-widest ${isValid ? 'text-green-600 dark:text-green-500' : 'text-gray-400 dark:text-gray-600'}`}>
                {text}
            </span>
        </div>
    );

    if (isLoading) {
        return (
            <div className="w-full max-w-7xl space-y-6">
                <div className="flex items-center gap-4 border-b border-gray-200 dark:border-gray-800 pb-4">
                    <Skeleton className="w-10 h-10 rounded-xl" />
                    <div className="space-y-2">
                        <Skeleton className="w-48 h-6" />
                        <Skeleton className="w-64 h-4" />
                    </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mt-8">
                    <Skeleton className="lg:col-span-4 h-64 rounded-3xl" />
                    <Skeleton className="lg:col-span-8 h-96 rounded-3xl" />
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-7xl animate-in fade-in duration-500">
            <Toaster position="top-right" richColors />

            <div className="mb-8 pb-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button asChild variant="ghost" className="p-2 h-auto bg-transparent hover:bg-gray-100 dark:hover:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-100 cursor-pointer">
                        <Link href="/dashboard/users">
                            <ArrowLeft className="w-4 h-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-black text-gray-800 dark:text-gray-50 tracking-tight uppercase">
                            Editar Usuário
                        </h1>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 font-medium">
                            Atualize as credenciais e o nível de acesso da conta.
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                <aside className="lg:col-span-4 space-y-8">
                    <div className="flex flex-col p-8 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm items-center">
                        <div className="w-full text-center mb-6">
                            <h2 className="text-[10px] font-black uppercase tracking-widest text-gray-800 dark:text-gray-50">Fotografia</h2>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Clique para alterar</p>
                        </div>

                        <div className="relative group cursor-pointer w-44 h-44 mx-auto" onClick={() => fileInputRef.current?.click()}>
                            <div className="w-full h-full rounded-full bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center overflow-hidden group-hover:border-gray-400 dark:group-hover:border-gray-600">
                                {isUploading ? (
                                    <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                                ) : image ? (
                                    <img src={image} className="w-full h-full object-cover" alt="Avatar" />
                                ) : (
                                    <span className="text-5xl font-black text-gray-800 dark:text-gray-50">{getInitials(name)}</span>
                                )}
                            </div>
                            <div className="absolute inset-0 bg-gray-950/40 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center backdrop-blur-sm transition-opacity">
                                <Camera className="w-8 h-8 text-white" />
                            </div>
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                        </div>
                    </div>
                </aside>

                <main className="lg:col-span-8">
                    <div className="border rounded-3xl border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
                            <h2 className="text-[10px] font-black uppercase tracking-widest text-gray-800 dark:text-gray-50">
                                Perfil e permissões
                            </h2>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="flex flex-col gap-3">
                                    <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                                        <UserCircle className="w-4 h-4" /> Nome completo
                                    </Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Nome do colaborador"
                                        required
                                        disabled={isSaving}
                                        className="h-12 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 rounded-xl px-4 font-bold text-gray-800 dark:text-gray-50 focus:border-gray-800 dark:focus:border-gray-50"
                                    />
                                </div>

                                <div className="flex flex-col gap-3">
                                    <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                                        <Mail className="w-4 h-4" /> E-mail corporativo
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="nome@empresa.com.br"
                                        required
                                        disabled={isSaving}
                                        className="h-12 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 rounded-xl px-4 font-bold text-gray-800 dark:text-gray-50 focus:border-gray-800 dark:focus:border-gray-50 lowercase"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="flex flex-col gap-3">
                                    <Label htmlFor="username" className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                                        <UserLockIcon className="w-4 h-4" /> Usuário de acesso
                                    </Label>
                                    <Input
                                        id="username"
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        placeholder="Usuário de acesso"
                                        required
                                        disabled={isSaving}
                                        className="h-12 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 rounded-xl px-4 font-bold text-gray-800 dark:text-gray-50 focus:border-gray-800 dark:focus:border-gray-50"
                                    />
                                </div>

                                <div className="flex flex-col gap-3">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                                        <Shield className="w-4 h-4" /> Nível de acesso (Role)
                                    </Label>
                                    <Dropdown
                                        label={
                                            <div className="w-full max-w-md h-12 px-4 flex items-center justify-between text-sm border rounded-xl transition-all border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 text-gray-800 dark:text-gray-50 hover:border-gray-400 dark:hover:border-gray-600 cursor-pointer">
                                                <span className="font-bold">{roleLabels[role]}</span>
                                                <ChevronDown className="w-4 h-4 opacity-50" />
                                            </div>
                                        }
                                    >
                                        <div className="p-2 min-w-64 space-y-1">
                                            {Object.keys(roleLabels).map((r) => (
                                                <DropdownItem
                                                    key={r}
                                                    onClick={() => setRole(r)}
                                                    className={`rounded-lg h-10 px-4 flex items-center text-xs transition-colors cursor-pointer ${role === r ? 'bg-gray-800 dark:bg-gray-50 text-white dark:text-gray-950 font-black' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-900'}`}
                                                >
                                                    {roleLabels[r]}
                                                </DropdownItem>
                                            ))}
                                        </div>
                                    </Dropdown>
                                </div>
                            </div>

                            <div className="pt-8 border-t border-gray-100 dark:border-gray-800">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-6">Segurança</h3>
                                <div className="flex flex-col gap-4">
                                    <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                                        <Lock className="w-4 h-4" /> Nova senha (Opcional)
                                    </Label>
                                    <div className="relative max-w-md">
                                        <Input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="Deixe em branco para manter a atual"
                                            autoComplete="new-password"
                                            disabled={isSaving}
                                            className="w-full h-12 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 rounded-xl px-4 font-bold text-gray-800 dark:text-gray-50 focus:border-gray-800 dark:focus:border-gray-50 pr-12"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 transition-colors cursor-pointer"
                                        >
                                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    </div>

                                    {/* Indicadores de Força da Senha (Aparece apenas se o usuário digitar algo) */}
                                    {password.length > 0 && (
                                        <div className="grid grid-cols-2 gap-3 max-w-md bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800 mt-2">
                                            <RequirementItem isValid={hasMinLength} text="Mín. 8 caracteres" />
                                            <RequirementItem isValid={hasUpperCase} text="Letra Maiúscula" />
                                            <RequirementItem isValid={hasLowerCase} text="Letra Minúscula" />
                                            <RequirementItem isValid={hasNumber} text="Número" />
                                            <RequirementItem isValid={hasSpecialChar} text="Caractere Especial" />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end pt-4 gap-4">
                                <Button
                                    asChild
                                    variant="ghost"
                                    className="bg-transparent text-gray-500 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-900 border-none cursor-pointer font-bold text-xs"
                                >
                                    <Link href="/dashboard/users">Voltar</Link>
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={isSaving || !isPasswordValid}
                                    className="px-10 bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 rounded-xl h-12 transition-all cursor-pointer font-black text-[10px] uppercase tracking-widest shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <div className="flex items-center gap-2"><Save className="w-4 h-4" /> Salvar Alterações</div>}
                                </Button>
                            </div>
                        </form>
                    </div>
                </main>
            </div>
        </div>
    );
}