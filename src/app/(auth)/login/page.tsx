// src/app/(auth)/login/page.tsx
'use client';

import { useState } from 'react';
import { Toaster } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { Button, Input, Label } from '@/components/ui';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login, isLoading } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await login(email, password);
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-white dark:bg-gray-950">
            <Toaster position="top-right" richColors />

            <div className="w-full max-w-md p-10 border rounded-xl border-gray-200/50 dark:border-gray-800/50 bg-white dark:bg-gray-950 shadow-sm">
                <div className="flex justify-center items-center gap-3 mb-2">
                    <ShieldCheck className="w-6 h-6 text-gray-800 dark:text-gray-50" />
                    <h1 className="text-2xl font-bold bg-linear-to-br from-gray-800 to-gray-500 dark:from-gray-50 dark:to-gray-400 bg-clip-text text-transparent">
                        Acesso Restrito
                    </h1>
                </div>

                <p className="text-center mb-6 text-sm text-gray-500 dark:text-gray-100">
                    Informe suas credenciais corporativas para acessar o painel.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="email" className="flex items-center gap-2 text-gray-400 dark:text-gray-200">
                            <Mail className="w-4 h-4" />
                            E-mail corporativo
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="nome@empresa.com.br"
                            required
                            disabled={isLoading}
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor="password" className="flex items-center gap-2 text-gray-400 dark:text-gray-200">
                            <Lock className="w-4 h-4" />
                            Senha de acesso
                        </Label>
                        <Input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            disabled={isLoading}
                        />
                    </div>

                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full mt-2"
                    >
                        {isLoading ? 'Autenticando...' : 'Entrar no sistema'}
                    </Button>

                    <div className="border-t border-gray-200 dark:border-gray-800 text-center"></div>
                    <div className="mt-4 flex justify-center iyems-center">
                        <span className="text-xs font-extralight font-mono text-gray-500 dark:text-gray-400">
                            Pinguin - API RESTful
                        </span>
                    </div>
                </form>
            </div>
        </div>
    );
}