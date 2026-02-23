// src/app/(pages)/dashboard/docs/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Book, Code2, Copy, Check, Terminal, Shield, Zap, Info, Users, UserCircle, Activity } from 'lucide-react';
import { toast, Toaster } from 'sonner';

type Lang = 'javascript' | 'php' | 'python' | 'go' | 'curl';
type Section = 'auth' | 'rate-limiting' | 'get-users' | 'get-profile' | 'post-logs';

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
        javascript: `// Limite: 100 requisições por minuto\n// Aguarde a janela resetar (Header X-RateLimit-Reset)`,
        php: `// Tratamento de Erro HTTP 429 Too Many Requests\nif ($http_code == 429) { /* Wait */ }`,
        python: `# Acessando cabeçalhos de limite de uso\nremaining = response.headers.get('X-RateLimit-Remaining')`,
        go: `// Verificando Header RateLimit\nlimit := resp.Header.Get("X-RateLimit-Limit")`,
        curl: `curl -I "http://localhost:3000/api/users" | grep "X-RateLimit"`
    },
    'post-logs': {
        javascript: `await fetch('/api/logs', {\n  method: 'POST',\n  body: JSON.stringify({ event: 'login_success' })\n});`,
        php: `// Envio de logs de auditoria estruturados em JSON\n$payload = json_encode(["event" => "audit"]);`,
        python: `requests.post(url, json={"action": "DELETE", "resource": "PROJECT"})`,
        go: `// Post Payload JSON\n// body := bytes.NewBuffer([]byte(\`{"event":"audit"}\`))`,
        curl: `curl -X POST -H "Content-Type: application/json" -d '{"event":"audit"}' "http://localhost:3000/api/logs"`
    }
};

const sections = [
    { id: 'auth', label: 'Autenticação', icon: Info, group: 'Introdução' },
    { id: 'rate-limiting', label: 'Rate Limiting', icon: Shield, group: 'Introdução' },
    { id: 'get-users', label: 'GET /users', icon: Users, group: 'Endpoints' },
    { id: 'get-profile', label: 'GET /profile', icon: UserCircle, group: 'Endpoints' },
    { id: 'post-logs', label: 'POST /logs', icon: Activity, group: 'Endpoints' },
];

export default function DocsPage() {
    const router = useRouter(); // Hook para navegação
    const [activeLang, setActiveLang] = useState<Lang>('javascript');
    const [activeSection, setActiveSection] = useState<Section>('auth');
    const [copied, setCopied] = useState<string | null>(null);

    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopied(id);
        toast.success('Snippet copiado para a área de transferência');
        setTimeout(() => setCopied(null), 2000);
    };

    const currentSectionData = sections.find(s => s.id === activeSection);

    return (
        <div className="w-full max-w-6xl mx-auto space-y-12 pb-20 animate-in fade-in duration-500">
            <Toaster position="top-right" richColors />

            {/* Page Header */}
            <div className="border-b border-gray-200 dark:border-gray-800 pb-8">
                <h1 className="text-3xl font-black text-gray-800 dark:text-gray-50 tracking-tighter uppercase">API Reference</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-2">Integre o core do ERP em qualquer aplicação externa.</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-12">
                {/* Sidebar Dinâmica */}
                <aside className="lg:w-64 space-y-10 shrink-0">
                    {['Introdução', 'Endpoints'].map((group) => (
                        <div key={group} className="space-y-4">
                            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">{group}</h3>
                            <nav className="flex flex-col gap-2">
                                {sections.filter(s => s.group === group).map((s) => {
                                    const isActive = activeSection === s.id;
                                    return (
                                        <button
                                            key={s.id}
                                            type="button"
                                            onClick={() => setActiveSection(s.id as Section)}
                                            className={`text-left text-sm flex items-center gap-3 px-4 py-3 rounded-2xl transition-all cursor-pointer border ${isActive
                                                ? 'font-bold text-gray-800 dark:text-gray-50 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 shadow-sm'
                                                : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-800 dark:hover:text-gray-50 hover:bg-gray-50 dark:hover:bg-gray-900/50'
                                                }`}
                                        >
                                            <s.icon className={`w-4 h-4 ${isActive ? 'text-gray-800 dark:text-gray-50' : 'text-gray-400'}`} />
                                            {s.label}
                                        </button>
                                    );
                                })}
                            </nav>
                        </div>
                    ))}
                </aside>

                {/* Conteúdo Principal Dinâmico */}
                <main className="flex-1 min-w-0 space-y-10">
                    <header className="space-y-4">
                        <div className="flex items-center gap-2 text-gray-800 dark:text-gray-50 font-black text-xs uppercase tracking-widest">
                            <Book className="w-4 h-4" /> Guia Técnico
                        </div>
                        <h2 className="text-4xl font-black text-gray-800 dark:text-gray-50 tracking-tighter">
                            {currentSectionData?.label}
                        </h2>
                        <p className="text-base text-gray-500 dark:text-gray-400 max-w-2xl leading-relaxed font-medium">
                            {activeSection === 'auth'
                                ? 'Toda comunicação com a API requer uma chave secreta Bearer Token fornecida nas configurações de segurança do dashboard.'
                                : `Instruções detalhadas e exemplos de payload para realizar chamadas ao recurso ${currentSectionData?.label.toLowerCase()}.`}
                        </p>
                    </header>

                    <section className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-3xl overflow-hidden shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-900 p-6 bg-gray-50/50 dark:bg-gray-900/20">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-gray-800 dark:bg-gray-50 rounded-xl shadow-inner">
                                    <Code2 className="w-4 h-4 text-white dark:text-gray-950" />
                                </div>
                                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-50 uppercase tracking-tight">Implementação</h3>
                            </div>

                            <div className="flex bg-gray-100 dark:bg-gray-900 p-1.5 rounded-2xl overflow-x-auto hide-scrollbar">
                                {(['javascript', 'php', 'python', 'go', 'curl'] as Lang[]).map((l) => (
                                    <button
                                        key={l}
                                        type="button"
                                        onClick={() => setActiveLang(l)}
                                        className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer whitespace-nowrap ${activeLang === l
                                            ? 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-50 shadow-sm'
                                            : 'text-gray-400 hover:text-gray-800 dark:hover:text-gray-50'
                                            }`}
                                    >
                                        {l === 'javascript' ? 'Node' : l}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="relative group p-6 bg-gray-950">
                            <div className="absolute top-6 right-6 z-10">
                                <button
                                    type="button"
                                    onClick={() => copyToClipboard(codeSnippets[activeSection][activeLang], 'main')}
                                    className="p-3 bg-gray-800/80 hover:bg-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800 rounded-xl transition-all text-white cursor-pointer shadow-lg backdrop-blur-sm"
                                    aria-label="Copy code"
                                >
                                    {copied === 'main' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                                </button>
                            </div>
                            <pre className="font-mono text-sm leading-loose text-gray-300 overflow-x-auto min-h-64">
                                <span className="text-gray-600 mb-6 block font-bold">// {activeSection.toUpperCase()} Integration via {activeLang.toUpperCase()}</span>
                                <code>{codeSnippets[activeSection][activeLang]}</code>
                            </pre>
                        </div>
                    </section>

                    {/* Quick Links corrigidos com useRouter */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                        <button
                            type="button"
                            onClick={() => router.push('/dashboard/webhooks')}
                            className="text-left p-8 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 rounded-3xl space-y-4 hover:border-gray-300 dark:hover:border-gray-700 transition-colors group cursor-pointer"
                        >
                            <div className="flex items-center gap-3 text-gray-800 dark:text-gray-50 font-black text-sm uppercase tracking-widest">
                                <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded-lg group-hover:bg-gray-100 dark:group-hover:bg-gray-800 transition-colors">
                                    <Zap className="w-5 h-5 text-gray-800 dark:text-gray-50" />
                                </div>
                                Webhooks
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium">Receba notificações em tempo real diretamente no seu endpoint via requisições POST seguras.</p>
                            <div className="text-xs font-black uppercase text-gray-800 dark:text-gray-50 group-hover:underline underline-offset-4 pt-2">
                                Configurar Webhook &rarr;
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => router.push('/dashboard/api')}
                            className="text-left p-8 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 rounded-3xl space-y-4 hover:border-gray-300 dark:hover:border-gray-700 transition-colors group cursor-pointer"
                        >
                            <div className="flex items-center gap-3 text-gray-800 dark:text-gray-50 font-black text-sm uppercase tracking-widest">
                                <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded-lg group-hover:bg-gray-100 dark:group-hover:bg-gray-800 transition-colors">
                                    <Terminal className="w-5 h-5 text-gray-800 dark:text-gray-50" />
                                </div>
                                Console da API
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium">Utilize nosso console interativo para realizar testes de integração sem afetar seus dados de produção.</p>
                            <div className="text-xs font-black uppercase text-gray-800 dark:text-gray-50 group-hover:underline underline-offset-4 pt-2">
                                Abrir Terminal &rarr;
                            </div>
                        </button>
                    </div>
                </main>
            </div>
        </div>
    );
}