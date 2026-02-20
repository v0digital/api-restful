// src/app/(pages)/dashboard/docs/page.tsx
'use client';

import { useState } from 'react';
import { Book, Code2, Copy, Check, Terminal, Shield, Zap, Info, Users, UserCircle, Activity } from 'lucide-react';
import { toast } from 'sonner';

type Lang = 'javascript' | 'php' | 'python' | 'go' | 'curl';
type Section = 'auth' | 'rate-limiting' | 'get-users' | 'get-profile' | 'post-logs';

export default function DocsPage() {
    const [activeLang, setActiveLang] = useState<Lang>('javascript');
    const [activeSection, setActiveSection] = useState<Section>('auth');
    const [copied, setCopied] = useState<string | null>(null);

    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopied(id);
        toast.success('Snippet copiado!');
        setTimeout(() => setCopied(null), 2000);
    };

    const codeSnippets: Record<Section, Record<Lang, string>> = {
        auth: {
            javascript: `// Autenticação via Header\nconst headers = {\n  'Authorization': 'Bearer YOUR_SK_LIVE_KEY',\n  'Content-Type': 'application/json'\n};`,
            php: `<?php\n// Header de Autenticação\n$headers = [\n    "Authorization: Bearer YOUR_SK_LIVE_KEY",\n    "Content-Type: application/json"\n];`,
            python: `headers = {\n    "Authorization": "Bearer YOUR_SK_LIVE_KEY",\n    "Content-Type": "application/json"\n}`,
            go: `req.Header.Set("Authorization", "Bearer YOUR_SK_LIVE_KEY")\nreq.Header.Set("Content-Type", "application/json")`,
            curl: `curl -H "Authorization: Bearer YOUR_SK_LIVE_KEY" \\\n     -H "Content-Type: application/json"`
        },
        'get-users': {
            javascript: `const res = await fetch('http://localhost:3000/api/users', {\n  headers: { 'Authorization': 'Bearer YOUR_KEY' }\n});\nconst users = await res.json();`,
            php: `$ch = curl_init("http://localhost:3000/api/users");\ncurl_setopt($ch, CURLOPT_HTTPHEADER, ["Authorization: Bearer YOUR_KEY"]);\n$res = curl_exec($ch);`,
            python: `response = requests.get("http://localhost:3000/api/users", headers=headers)`,
            go: `resp, _ := client.Do(req) // Endpoint: /api/users`,
            curl: `curl -X GET "http://localhost:3000/api/users" -H "Authorization: Bearer YOUR_KEY"`
        },
        'get-profile': {
            javascript: `const res = await fetch('http://localhost:3000/api/profile');`,
            php: `// Perfil do usuário logado via API`,
            python: `response = requests.get("http://localhost:3000/api/profile")`,
            go: `// Implementação Go para /profile`,
            curl: `curl -X GET "http://localhost:3000/api/profile"`
        },
        'rate-limiting': {
            javascript: `// Limite: 100 requisições por minuto`,
            php: `// Erro 429 se exceder o limite`,
            python: `# Verifique os headers X-RateLimit-Remaining`,
            go: `// Suporte a Retry-After nativo`,
            curl: `curl -I "http://localhost:3000/api/users"`
        },
        'post-logs': {
            javascript: `await fetch('/api/logs', { method: 'POST', body: JSON.stringify({ event: 'login' }) });`,
            php: `// Envio de logs de auditoria via PHP`,
            python: `requests.post(url, json={"event": "audit"})`,
            go: `// Post Audit Logs`,
            curl: `curl -X POST -d '{"event":"audit"}'`
        }
    };

    const sections = [
        { id: 'auth', label: 'Autenticação', icon: Info, group: 'Introdução' },
        { id: 'rate-limiting', label: 'Rate Limiting', icon: Shield, group: 'Introdução' },
        { id: 'get-users', label: 'GET /users', icon: Users, group: 'Endpoints' },
        { id: 'get-profile', label: 'GET /profile', icon: UserCircle, group: 'Endpoints' },
        { id: 'post-logs', label: 'POST /logs', icon: Activity, group: 'Endpoints' },
    ];

    return (
        <div className="w-full max-w-6xl mx-auto space-y-8 pb-20 animate-in fade-in duration-500">
            {/* Page Header */}
            <div className="mb-6 pb-4">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-5">Documentação do Desenvolvedor</h1>
                <p className="text-sm text-gray-500 dark:text-gray-100 font-medium">Integre o core do ERP Matrix em qualquer aplicação.</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-10">
                {/* Sidebar Dinâmica */}
                <aside className="lg:w-64 space-y-8 shrink-0">
                    {['Introdução', 'Endpoints'].map((group) => (
                        <div key={group} className="space-y-4">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{group}</h3>
                            <nav className="flex flex-col gap-1">
                                {sections.filter(s => s.group === group).map((s) => (
                                    <button
                                        key={s.id}
                                        onClick={() => setActiveSection(s.id as Section)}
                                        className={`text-left text-xs flex items-center gap-2 px-3 py-2.5 rounded-xl transition-all cursor-pointer border ${activeSection === s.id
                                            ? 'font-bold text-gray-800 dark:text-gray-50 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 shadow-xs'
                                            : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-800 dark:hover:text-gray-50 hover:bg-gray-50 dark:hover:bg-gray-900/50'
                                            }`}
                                    >
                                        <s.icon className={`w-3.5 h-3.5 ${activeSection === s.id ? 'text-blue-500' : ''}`} />
                                        {s.label}
                                    </button>
                                ))}
                            </nav>
                        </div>
                    ))}
                </aside>

                {/* Conteúdo Principal Dinâmico */}
                <main className="flex-1 space-y-12">
                    <header className="space-y-3">
                        <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-black text-[10px] uppercase tracking-widest">
                            <Book className="w-4 h-4" /> Guia Técnico
                        </div>
                        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-50 tracking-tight">
                            {sections.find(s => s.id === activeSection)?.label}
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-2xl leading-relaxed">
                            {activeSection === 'auth'
                                ? 'Toda comunicação com a API Matrix requer uma chave secreta fornecida no dashboard de desenvolvedor.'
                                : `Instruções detalhadas para realizar chamadas ao recurso ${sections.find(s => s.id === activeSection)?.label.toLowerCase()}.`}
                        </p>
                    </header>

                    <section className="p-6 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-900 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gray-800 dark:bg-gray-50 rounded-lg">
                                    <Code2 className="w-4 h-4 text-white dark:text-gray-950" />
                                </div>
                                <h2 className="text-sm font-bold text-gray-800 dark:text-gray-50">Exemplo de Implementação</h2>
                            </div>

                            <div className="flex bg-gray-100 dark:bg-gray-900 p-1 rounded-xl self-start">
                                {(['javascript', 'php', 'python', 'go', 'curl'] as Lang[]).map((l) => (
                                    <button
                                        key={l}
                                        onClick={() => setActiveLang(l)}
                                        className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-tighter rounded-lg transition-all cursor-pointer ${activeLang === l ? 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-50 shadow-xs' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        {l === 'javascript' ? 'Node' : l}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="relative group">
                            <div className="absolute top-4 right-4 z-10">
                                <button
                                    onClick={() => copyToClipboard(codeSnippets[activeSection][activeLang], 'main')}
                                    className="p-2 bg-gray-800/50 hover:bg-gray-800 dark:bg-gray-900 dark:hover:bg-gray-700 rounded-lg transition-all text-white cursor-pointer"
                                >
                                    {copied === 'main' ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                            </div>
                            <pre className="p-8 bg-gray-950 rounded-2xl border border-gray-800 text-[13px] font-mono leading-relaxed text-gray-200 overflow-x-auto shadow-2xl min-h-48">
                                <span className="text-gray-500 mb-4 block italic">// {activeSection.toUpperCase()} Integration</span>
                                {codeSnippets[activeSection][activeLang]}
                            </pre>
                        </div>
                    </section>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="p-5 border border-gray-200 dark:border-gray-800 rounded-2xl space-y-3">
                            <div className="flex items-center gap-2 text-gray-800 dark:text-gray-50 font-bold text-xs">
                                <Zap className="w-4 h-4 text-yellow-500" /> Webhooks
                            </div>
                            <p className="text-[11px] text-gray-400 leading-relaxed font-medium">Receba notificações em tempo real diretamente no seu endpoint via POST.</p>
                            <button className="text-[10px] font-black uppercase text-gray-800 dark:text-gray-50 hover:underline underline-offset-4 cursor-pointer">Configurar Webhook →</button>
                        </div>
                        <div className="p-5 border border-gray-200 dark:border-gray-800 rounded-2xl space-y-3">
                            <div className="flex items-center gap-2 text-gray-800 dark:text-gray-50 font-bold text-xs">
                                <Terminal className="w-4 h-4 text-blue-500" /> Sandbox
                            </div>
                            <p className="text-[11px] text-gray-400 leading-relaxed font-medium">Ambiente isolado para testes sem afetar seus dados de produção.</p>
                            <button className="text-[10px] font-black uppercase text-gray-800 dark:text-gray-50 hover:underline underline-offset-4 cursor-pointer">Abrir Terminal →</button>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}