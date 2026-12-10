"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Key,
    Plus,
    Copy,
    Check,
    Trash2,
    ShieldCheck,
    Terminal,
    BookOpen,
    AlertCircle,
    Eye,
    EyeOff,
    ExternalLink,
    Zap,
    X,
} from "lucide-react";
import Input from "@/components/ui/input";
import Alert from "@/components/ui/alert";
import useSWR from 'swr';
import Skeleton from "@/components/ui/Skeleton";
import { fetcher } from "../chat/GetContacts";

interface ApiKeyItem {
    id: string,
    expired_date?: string,
    created_at?: string,
    nameKey: string,
    PrefixKey: string,
    RawKey: string,
    ValidKey: 1 | 0,
}


export default function ApiKeysPage() {
    const [keys, setKeys] = useState<ApiKeyItem[]>([]);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [visibleKeyId, setVisibleKeyId] = useState<string | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [keyName, setKeyName] = useState("");
    const [keyExpiration, setKeyExpiration] = useState("never");
    const [isGenerating, setIsGenerating] = useState(false);
    const [createdKey, setCreatedKey] = useState<string | null>(null);
    const [activeSnippetTab, setActiveSnippetTab] = useState<"curl" | "javascript" | "python">("curl");
    const { data, error, isLoading } = useSWR('/api/apikey', fetcher);


    useEffect(() => {
        if (data)
            setKeys(data);
    }, [data]);

    if (isLoading)
        return <Skeleton />;
    else if (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return <Alert variant="danger" position="top-left">{errorMessage}</Alert>;
    }


    const handleCopy = (id: string, textToCopy: string) => {
        navigator.clipboard?.writeText(textToCopy);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const handleGenerateKey = async (e: any) => {
        e.preventDefault();
        if (!keyName.trim())
            return;
        if (keyExpiration != "30d" && keyExpiration != "90d" && keyExpiration != "1y" && keyExpiration != "never")
            return;

        let numberDays;
        if (keyExpiration == "30d" || keyExpiration == "90d")
            numberDays = Number(keyExpiration.slice(0, 2));
        else if (keyExpiration == "1y")
            numberDays = 365;
        else
            numberDays = -1;
        setIsGenerating(true);

        try {
            const res = await fetch("/api/apikey", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nameKey: keyName, expired_date: numberDays })

            });

            let fullKey = "";
            let prefix = "";


            const data = await res.json();
            if (res.ok) {
                fullKey = data.keyapi;
                prefix = data.prefix;
                setIsGenerating(false);
            } else {
                setKeyName("");
                setIsGenerating(false);
                throw new Error(data);
            }


            const newEntry: ApiKeyItem = {
                id: data.id,
                created_at: new Date().toDateString(),
                nameKey: keyName.trim(),
                PrefixKey: prefix,
                RawKey: fullKey,
                ValidKey: 1,
            };
            setKeys((prev) => [newEntry, ...prev]);
            setCreatedKey(fullKey);
            setKeyName("");
        } catch (error: any) {

            setIsGenerating(false);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleRevokeKey = async (id: string) => {
        try {
            setKeys((prev) => prev.filter((k) => k.id !== id));
            const response = await fetch("/api/apikey", {
                method: "DELETE",
                body: JSON.stringify({ id: id })
            });
            if (!response.ok)
                throw new Error(await response.json() || "error faced while processing data");
        } catch (error: any) {
            return <Alert variant="danger" children={error} />
        }
    };

    const activeKeyExample = "your_api_key_here";

    const snippets = {
        curl: `curl -X GET "https://nataalmo.com/api/publicQuiz" \\
  -H "api-key: ${activeKeyExample}" \\
  -H "Content-Type: application/json"`,
        javascript: `const response = await fetch("https://nataalmo.com/api/publicQuiz", {
  method: "GET",
  headers: {
    "api-key": "${activeKeyExample}",
    "Content-Type": "application/json"
  }
});
const data = await response.json();
console.log(data);`,
        python: `import requests

url = "https://nataalmo.com/api/publicQuiz"
headers = {
    "api-key": "${activeKeyExample}",
    "Content-Type": "application/json"
}

response = requests.get(url, headers=headers)
print(response.json())`,
    };
    return (
        <>

            <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">

                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#7367f0]/10 via-[#7367f0]/5 to-transparent border border-[#7367f0]/15 p-6 sm:p-8 backdrop-blur-xl">
                    <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#7367f0]/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#7367f0]/15 text-[#7367f0] mb-2">
                                <Key className="w-3.5 h-3.5" />
                                <span>Developer Settings</span>
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                                API Keys & Developer Access
                            </h1>
                            <p className="text-xs sm:text-sm text-gray-600 mt-1 max-w-xl">
                                Generate and manage API keys to authenticate with public APIs, export quizzes, or build peer-learning integrations.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <Link
                                href="/ApiKey/docs"
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/85 hover:bg-white border border-gray-200/80 text-gray-800 text-xs sm:text-sm font-semibold shadow-2xs transition-all active:scale-95"
                            >
                                <BookOpen className="w-4 h-4 text-[#7367f0]" />
                                <span>API Docs</span>
                            </Link>
                            <button
                                type="button"
                                onClick={() => { setCreatedKey(null); setShowCreateModal(true); }}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-primary hover:bg-[#5e50ee] text-white text-xs sm:text-sm font-semibold shadow-sm shadow-[#7367f0]/25 transition-all active:scale-95 cursor-pointer"
                            >
                                <Plus className="w-4 h-4 stroke-[2.5]" />
                                <span>Generate New Key</span>
                            </button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
                    <div className="lg:col-span-8 space-y-6">
                        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100/90 shadow-[0_4px_20px_-4px_rgba(47,43,61,0.06)] space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
                                <div>
                                    <h2 className="text-base sm:text-lg font-bold text-gray-900 tracking-tight">
                                        Your Secret Keys
                                    </h2>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        {keys.length} active API key{keys.length === 1 ? "" : "s"}
                                    </p>
                                </div>

                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80 self-start sm:self-auto">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    <span>API Status: Normal</span>
                                </span>
                            </div>

                            {keys.length === 0 ? (
                                <div className="py-12 px-4 text-center">
                                    <div className="w-12 h-12 rounded-2xl bg-gray-50 border border-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3">
                                        <Key className="w-6 h-6 stroke-[1.8]" />
                                    </div>
                                    <h3 className="text-sm font-semibold text-gray-800">No API keys created yet</h3>
                                    <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                                        Click &quot;Generate New Key&quot; above to create your first developer access key.
                                    </p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-100/90">
                                    {keys.map((item) => {
                                        const isVisible = visibleKeyId === item.id;
                                        const isCopied = copiedId === item.id;
                                        const displayKey = isVisible
                                            ? item.PrefixKey || `${item.RawKey}...`
                                            : `${item.RawKey}••••••••••••••••••••••••`;
                                        return (
                                            <div
                                                key={item.id}
                                                className="py-4.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                                            >
                                                <div className="min-w-0 flex-1 space-y-1.5">
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="text-sm font-semibold text-gray-900 truncate">
                                                            {item.nameKey}
                                                        </h3>
                                                        <span className={`text-[10px] font-semibold uppercase tracking-wider ${item.ValidKey ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'} px-2 py-0.5 rounded-md`}>
                                                            {item.ValidKey ? "Active" : "Disable"}
                                                        </span>
                                                    </div>

                                                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-200/80 font-mono text-xs text-gray-700 max-w-full overflow-hidden">
                                                        <span className="truncate">{displayKey}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => setVisibleKeyId(isVisible ? null : item.id)}
                                                            className="p-1 rounded text-gray-400 hover:text-gray-700 transition-colors cursor-pointer shrink-0"
                                                            title={isVisible ? "Hide secret key" : "Reveal secret key"}
                                                        >
                                                            {isVisible ? (
                                                                <EyeOff className="w-3.5 h-3.5" />
                                                            ) : (
                                                                <Eye className="w-3.5 h-3.5" />
                                                            )}
                                                        </button>
                                                    </div>

                                                    <p className="text-[11px] text-gray-400 flex items-center gap-3">
                                                        <span>Created: {item.created_at?.slice(0, 10)}</span>
                                                        <span>•</span>
                                                        <span>expired date: {item.expired_date?.slice(0, 10) ?? "never"}</span>
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-2 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(item.id, item.RawKey || item.PrefixKey)}
                                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 shadow-2xs active:scale-95 transition-all cursor-pointer"
                                                    >
                                                        {isCopied ? (
                                                            <>
                                                                <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />
                                                                <span className="text-emerald-700">Copied</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Copy className="w-3.5 h-3.5 text-gray-500" />
                                                                <span>Copy Key</span>
                                                            </>
                                                        )}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleRevokeKey(item.id)}
                                                        className="p-2 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 active:scale-95 transition-all cursor-pointer"
                                                        title="Revoke this key"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100/90 shadow-[0_4px_20px_-4px_rgba(47,43,61,0.06)] space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#7367f0] flex items-center justify-center border border-purple-100/80">
                                        <Terminal className="w-4 h-4 stroke-[2]" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-gray-900 tracking-tight leading-tight">
                                            Quickstart Example
                                        </h3>
                                        <p className="text-[11px] text-gray-500">Authenticate requests using your <code className="font-mono">api-key</code> header</p>
                                    </div>
                                </div>

                                <div className="inline-flex p-1 rounded-xl bg-gray-100/80 self-start sm:self-auto">
                                    {(["curl", "javascript", "python"] as const).map((tab) => (
                                        <button
                                            key={tab}
                                            type="button"
                                            onClick={() => setActiveSnippetTab(tab)}
                                            className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${activeSnippetTab === tab
                                                ? "bg-white text-gray-900 shadow-2xs"
                                                : "text-gray-500 hover:text-gray-900"
                                                }`}
                                        >
                                            {tab}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="relative rounded-2xl bg-[#1e1b2e] p-4 text-xs font-mono text-purple-100 overflow-x-auto shadow-inner">
                                <button
                                    type="button"
                                    onClick={() => handleCopy("snippet", snippets[activeSnippetTab])}
                                    className="absolute right-3 top-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-sans font-medium transition-colors cursor-pointer backdrop-blur-sm"
                                >
                                    {copiedId === "snippet" ? (
                                        <>
                                            <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[2.5]" />
                                            <span className="text-emerald-400">Copied</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="w-3.5 h-3.5 text-gray-300" />
                                            <span>Copy</span>
                                        </>
                                    )}
                                </button>
                                <pre className="pr-16 leading-relaxed">
                                    <code>{snippets[activeSnippetTab]}</code>
                                </pre>
                            </div>
                        </div>
                    </div>

                    <aside className="lg:col-span-4 space-y-6">
                        <div className="bg-white rounded-3xl p-6 border border-gray-100/90 shadow-[0_4px_20px_-4px_rgba(47,43,61,0.06)] space-y-4">
                            <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
                                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/80">
                                    <ShieldCheck className="w-4 h-4 stroke-[2]" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-900 tracking-tight">
                                        Security Best Practices
                                    </h3>
                                    <p className="text-[11px] text-gray-500">Protecting your credentials</p>
                                </div>
                            </div>

                            <ul className="space-y-3 text-xs text-gray-600 leading-relaxed">
                                <li className="flex items-start gap-2.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-[#7367f0] mt-1.5 shrink-0" />
                                    <span>
                                        <strong>Do not expose keys in public code:</strong> Never commit API keys to GitHub or client-side bundles.
                                    </span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-[#7367f0] mt-1.5 shrink-0" />
                                    <span>
                                        <strong>Store in environment variables:</strong> Use <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-800">.env.local</code> on your server.
                                    </span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-[#7367f0] mt-1.5 shrink-0" />
                                    <span>
                                        <strong>Rotate compromised keys:</strong> If a key is leaked, revoke it immediately and issue a replacement.
                                    </span>
                                </li>
                            </ul>
                        </div>

                        <div className="bg-gradient-to-br from-[#7367f0]/8 via-[#7367f0]/4 to-transparent border border-[#7367f0]/15 rounded-3xl p-6 space-y-3">
                            <div className="flex items-center gap-2 text-[#7367f0]">
                                <Zap className="w-4 h-4" />
                                <h4 className="text-xs font-bold tracking-tight uppercase">Public API Docs</h4>
                            </div>
                            <p className="text-xs text-gray-600 leading-relaxed">
                                Access documentation for all 6 public endpoints under <code className="bg-purple-100/60 px-1 py-0.5 rounded text-purple-900">/api/publicQuiz</code> to consume or manage quizzes programmatically.
                            </p>
                            <Link
                                href="/ApiKey/docs"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7367f0] hover:underline"
                            >
                                <span>View API Documentation</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                    </aside>
                </div>

                {showCreateModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-gray-100 shadow-2xl relative space-y-5 animate-in zoom-in-95 duration-200">

                            <button
                                type="button"
                                onClick={() => setShowCreateModal(false)}
                                className="absolute right-5 top-5 p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            {!createdKey ? (
                                <form onSubmit={handleGenerateKey} className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-purple-50 text-[#7367f0] flex items-center justify-center border border-purple-100 shadow-2xs">
                                            <Key className="w-5 h-5 stroke-[2]" />
                                        </div>
                                        <div>
                                            <h3 className="text-base sm:text-lg font-bold text-gray-900 tracking-tight leading-tight">
                                                Generate New API Key
                                            </h3>
                                            <p className="text-xs text-gray-500">Enter a descriptive name for this key</p>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5 pt-2">
                                        <label
                                            htmlFor="modal-key-name"
                                            className="text-xs font-semibold text-gray-700 tracking-wide"
                                        >
                                            Key Name / Application
                                        </label>
                                        <Input
                                            id="modal-key-name"
                                            type="text"
                                            required
                                            autoFocus
                                            value={keyName}
                                            onChange={(e) => setKeyName(e.target.value)}
                                            placeholder="e.g. CI/CD Pipeline, Quiz Bot"
                                            className="w-full text-sm rounded-xl bg-gray-50/70 border border-gray-200/90 px-3.5 py-2.5 text-gray-800 placeholder:text-gray-400 focus:bg-white focus:border-[#7367f0] focus:ring-2 focus:ring-[#7367f0]/15 outline-none transition-all"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label htmlFor="modal-key-exp" className="text-xs font-semibold text-gray-700 tracking-wide">
                                            Expiration
                                        </label>
                                        <select
                                            id="modal-key-exp"
                                            value={keyExpiration}
                                            onChange={(e) => setKeyExpiration(e.target.value)}
                                            className="w-full text-sm rounded-xl bg-gray-50/70 border border-gray-200/90 px-3.5 py-2.5 text-gray-700 focus:bg-white focus:border-[#7367f0] focus:ring-2 focus:ring-[#7367f0]/15 outline-none transition-all cursor-pointer"
                                        >
                                            <option value="never">No expiration</option>
                                            <option value="30d">30 days</option>
                                            <option value="90d">90 days</option>
                                            <option value="1y">1 year</option>
                                        </select>
                                    </div>

                                    <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
                                        <button
                                            type="button"
                                            onClick={() => setShowCreateModal(false)}
                                            className="px-4 py-2.5 rounded-xl border border-gray-200/90 text-xs font-semibold text-gray-700 hover:bg-gray-50 active:scale-95 transition-all cursor-pointer"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={!keyName.trim() || isGenerating}
                                            className="px-5 py-2.5 rounded-xl bg-[#7367f0] hover:bg-[#5e50ee] text-white text-xs font-semibold shadow-sm shadow-[#7367f0]/25 active:scale-95 transition-all cursor-pointer disabled:opacity-40"
                                        >
                                            {isGenerating ? "Generating..." : "Create Secret Key"}
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shadow-2xs">
                                            <Check className="w-5 h-5 stroke-[2.5]" />
                                        </div>
                                        <div>
                                            <h3 className="text-base sm:text-lg font-bold text-gray-900 tracking-tight leading-tight">
                                                API Key Created!
                                            </h3>
                                            <p className="text-xs text-gray-500">Copy this key now. You won&apos;t see it again.</p>
                                        </div>
                                    </div>

                                    <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-800 text-xs flex items-start gap-2">
                                        <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                                        <span>
                                            Store this key securely. For your security, it will not be displayed in full again.
                                        </span>
                                    </div>

                                    <div className="relative flex items-center">
                                        <input
                                            type="text"
                                            readOnly
                                            value={createdKey}
                                            className="w-full text-xs font-mono rounded-xl bg-gray-50 border border-gray-200/90 pl-3.5 pr-20 py-3 text-gray-900 select-all outline-none"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleCopy("modal-created-key", createdKey)}
                                            className="absolute right-2 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#7367f0] text-white text-xs font-semibold shadow-2xs active:scale-95 transition-all cursor-pointer"
                                        >
                                            {copiedId === "modal-created-key" ? (
                                                <>
                                                    <Check className="w-3 h-3 stroke-[2.5]" />
                                                    <span>Copied</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="w-3 h-3" />
                                                    <span>Copy</span>
                                                </>
                                            )}
                                        </button>
                                    </div>

                                    <div className="flex justify-end pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setShowCreateModal(false)}
                                            className="px-6 py-2.5 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-semibold shadow-sm active:scale-95 transition-all cursor-pointer"
                                        >
                                            Done
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}