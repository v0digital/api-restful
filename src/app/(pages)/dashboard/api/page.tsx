// src/app/(pages)/dashboard/api/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Terminal, Copy, RefreshCw, Check, Code2, ShieldAlert, Globe, Cpu, Play } from 'lucide-react';
import { toast } from 'sonner';

type Language = 'js' | 'node' | 'php' | 'python' | 'go';

export default function ApiSettingsPage() {
    // Estados controlados para evitar erros de renderização
    const [apiKey, setApiKey] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    const [activeTab, setActiveTab] = useState<Language>('js');

    // Estados do Playground de Teste
    const [isTesting, setIsTesting] = useState(false);
    const [testResponse, setTestResponse] = useState<any>(null);

    const fetchKey = async () => {
        try {
            const res = await fetch('/api/auth/api-key');
            const data = await res.json();
            setApiKey(data.apiKey || '');
        } catch (error) {
            toast.error('Erro ao carregar configurações');
        } finally {
            setLoading(false);
        }
    };

    const generateKey = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/auth/api-key', { method: 'POST' });
            const data = await res.json();
            setApiKey(data.apiKey || '');
            toast.success('Chave sk_live atualizada!');
        } catch (error) {
            toast.error('Falha ao gerar nova chave');
        } finally {
            setLoading(false);
        }
    };

    const runTest = async () => {
        if (!apiKey) return toast.error('Gere uma chave antes de testar');
        setIsTesting(true);
        setTestResponse(null);
        try {
            const res = await fetch('/api/users', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                }
            });
            const data = await res.json();
            setTestResponse(data);
            toast.success('Resposta recebida do servidor');
        } catch (error) {
            setTestResponse({ error: 'Falha na conexão local' });
        } finally {
            setIsTesting(false);
        }
    };

    const copyToClipboard = (text: string) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        toast.success('Copiado!');
    };

    useEffect(() => { fetchKey(); }, []);

    const snippets: Record<Language, string> = {
        js: `// Fetch API (Standard)\nconst res = await fetch('http://localhost:3000/api/users', {\n  headers: {\n    'Authorization': 'Bearer ${apiKey || 'SUA_CHAVE'}'\n  }\n});\nconst data = await res.json();`,
        node: `// Node.js (Axios)\nconst axios = require('axios');\nconst { data } = await axios.get('http://localhost:3000/api/users', {\n  headers: { 'Authorization': 'Bearer ${apiKey || 'SUA_CHAVE'}' }\n});`,
        php: `// PHP (cURL)\n$ch = curl_init('http://localhost:3000/api/users');\ncurl_setopt($ch, CURLOPT_HTTPHEADER, ['Authorization: Bearer ${apiKey || 'SUA_CHAVE'}']);\ncurl_setopt($ch, CURLOPT_RETURNTRANSFER, true);\n$data = json_decode(curl_exec($ch));`,
        python: `# Python (Requests)\nimport requests\nres = requests.get(\n    "http://localhost:3000/api/users", \n    headers={"Authorization": "Bearer ${apiKey || 'SUA_CHAVE'}"}\n)\ndata = res.json()`,
        go: `// Go (http)\nreq, _ := http.NewRequest("GET", "http://localhost:3000/api/users", nil)\nreq.Header.Set("Authorization", "Bearer ${apiKey || 'SUA_CHAVE'}")\nres, _ := client.Do(req)`
    };

    return (
        <div className="w-full max-w-5xl mx-auto space-y-10 animate-in fade-in duration-500 pb-20">
            <header>
                <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-50">Documentação da API</h1>
                <p className="text-sm text-gray-500 dark:text-gray-100 font-medium">Integre seu ecossistema ERP via RESTful de forma simplificada.</p>
            </header>

            {/* Gerenciamento de Chave */}
            <section className="p-6 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl space-y-4 shadow-xs">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-gray-800 dark:text-gray-50 text-xs font-black uppercase tracking-widest">
                        <Code2 className="w-4 h-4" /> Credentials
                    </div>
                    <button onClick={generateKey} disabled={loading} className="flex items-center gap-2 text-[10px] font-black uppercase text-gray-400 hover:text-gray-800 dark:hover:text-gray-50 transition-all cursor-pointer disabled:opacity-50">
                        <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} /> Rotacionar sk_live
                    </button>
                </div>
                <div className="relative group">
                    <input type="text" readOnly value={loading ? 'Sincronizando banco...' : apiKey} className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-sm font-mono text-gray-400 focus:outline-none" />
                    <button onClick={() => copyToClipboard(apiKey)} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md transition-all cursor-pointer">
                        {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-400" />}
                    </button>
                </div>
            </section>

            {/* Documentação Técnica */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-4 space-y-6">
                    <div className="space-y-3">
                        <h3 className="font-bold text-gray-800 dark:text-gray-50 flex items-center gap-2 text-xs uppercase tracking-tighter italic"><Globe className="w-4 h-4" /> Server Endpoint</h3>
                        <div className="p-3 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg font-mono text-[11px] text-gray-400">http://localhost:3000/api</div>
                    </div>
                    <div className="space-y-3">
                        <h3 className="font-bold text-gray-800 dark:text-gray-50 flex items-center gap-2 text-xs uppercase tracking-tighter"><ShieldAlert className="w-4 h-4 text-red-500" /> Auth Policy</h3>
                        <ul className="text-[11px] space-y-2 text-gray-400 font-bold uppercase">
                            <li className="flex gap-2 underline decoration-gray-200 dark:decoration-gray-800 underline-offset-4 decoration-2">Auth: Bearer sk_live_...</li>
                            <li className="flex gap-2">Content-Type: application/json</li>
                        </ul>
                    </div>
                </div>

                <div className="lg:col-span-8 space-y-4">
                    <div className="flex gap-3 overflow-x-auto border-b border-gray-200 dark:border-gray-800 pb-2 no-scrollbar">
                        {(['js', 'node', 'php', 'python', 'go'] as Language[]).map((lang) => (
                            <button key={lang} onClick={() => setActiveTab(lang)} className={`text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer px-2 py-1 ${activeTab === lang ? 'text-gray-800 dark:text-gray-50 border-b-2 border-gray-800 dark:border-gray-50' : 'text-gray-400'}`}>
                                {lang === 'js' ? 'Standard JS' : lang}
                            </button>
                        ))}
                    </div>
                    <div className="relative group">
                        <pre className="p-6 bg-gray-950 rounded-xl border border-gray-800 text-[12px] font-mono leading-relaxed overflow-x-auto text-gray-200 shadow-2xl min-h-35 max-h-75">
                            {snippets[activeTab]}
                        </pre>
                        <button onClick={() => copyToClipboard(snippets[activeTab])} className="absolute top-4 right-4 p-2 bg-gray-800 hover:bg-gray-700 rounded-md transition-all cursor-pointer">
                            <Copy className="w-3 h-3 text-gray-400" />
                        </button>
                    </div>
                </div>
            </div>

            {/* API Playground */}
            <section className="space-y-6 pt-10 border-t border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-black text-gray-800 dark:text-gray-50 uppercase tracking-widest flex items-center gap-2">
                            <Terminal className="w-4 h-4" /> Request Playground
                        </h3>
                        <p className="text-[11px] text-gray-400 font-medium">Execute chamadas reais ao endpoint /api/users para validar sua integração.</p>
                    </div>
                    <button onClick={runTest} disabled={isTesting || !apiKey} className="flex items-center gap-2 px-5 py-2.5 bg-gray-800 hover:bg-gray-950 dark:bg-gray-50 dark:hover:bg-gray-200 text-white dark:text-gray-950 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all disabled:opacity-50 cursor-pointer">
                        {isTesting ? 'Sincronizando...' : <><Play className="w-3 h-3 fill-current" /> Executar GET</>}
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl space-y-3">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Headers Enviados</span>
                        <div className="font-mono text-[11px] space-y-1 text-gray-500 font-bold">
                            <p><span className="text-gray-800 dark:text-gray-50">GET</span> /api/users</p>
                            <p className="text-pink-500">Authorization: <span className="text-gray-400">Bearer {apiKey ? apiKey.substring(0, 12) + '...' : '---'}</span></p>
                        </div>
                    </div>

                    <div className="p-5 bg-gray-950 border border-gray-800 rounded-xl space-y-3 min-h-37.5">
                        <div className="flex justify-between items-center border-b border-gray-800 pb-2">
                            <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Server Response</span>
                            {testResponse && (
                                <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase ${testResponse.error ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-400'}`}>
                                    {testResponse.error ? 'Error 401' : 'Status 200 OK'}
                                </span>
                            )}
                        </div>
                        <div className="font-mono text-[11px] text-gray-300 overflow-y-auto max-h-62.5 no-scrollbar">
                            {testResponse ? (
                                <pre className="whitespace-pre-wrap">{JSON.stringify(testResponse, null, 2)}</pre>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-8 text-gray-400">
                                    <Cpu className="w-8 h-8 mb-2 opacity-50" />
                                    <span className="italic">Aguardando execução...</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}