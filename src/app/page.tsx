// src/app/page.tsx
import Link from 'next/link';
import { ArrowRight, Layers } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-white dark:bg-gray-950">
      <div className="w-full max-w-2xl p-8 text-center border rounded-xl border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
        <div className="flex justify-center mb-6">
          <div className="p-4 rounded-full bg-gray-800 dark:bg-gray-50 text-white dark:text-gray-900">
            <Layers className="w-8 h-8" />
          </div>
        </div>
        <h1 className="text-4xl font-bold mb-4 bg-linear-to-br from-gray-800 to-gray-500 dark:from-gray-50 dark:to-gray-400 bg-clip-text text-transparent">
          Plataforma SAAS
        </h1>
        <p className="mb-8 text-lg text-gray-500 dark:text-gray-100">
          Sistema integrado de gestão profissional. Acesse sua conta para continuar.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 justify-center py-3 px-6 rounded-lg font-medium transition-colors text-white dark:text-gray-900 bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200"
        >
          Entrar no sistema
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}