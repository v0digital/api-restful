// src/hooks/useAuth.ts
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export function useAuth() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const login = async (email: string, password: string) => {
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        toast.success('Autenticação efetuada com sucesso!');
        router.push('/dashboard');
      } else {
        const data = await res.json();
        toast.error(data.error || 'Credenciais inválidas.');
      }
    } catch (error) {
      toast.error('Erro grave de conexão com o servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  return { login, isLoading };
}