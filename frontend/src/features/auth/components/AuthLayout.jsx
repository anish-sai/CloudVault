import { FolderKanban, HardDrive, Image, Video } from 'lucide-react';
import Brand from '../../../components/Brand.jsx';

export default function AuthLayout({ children }) {
    return (
        <main className="min-h-screen bg-[#080808] text-white lg:grid lg:grid-cols-2">
            <section className="flex min-h-screen flex-col px-6 py-7 sm:px-12 lg:px-16">
                <Brand />
                <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
                    {children}
                </div>
                <p className="text-xs text-neutral-600">CloudVault © 2026</p>
            </section>

            <aside className="relative hidden overflow-hidden border-l border-white/10 bg-[#111111] p-12 lg:flex lg:flex-col lg:justify-center">
                <div
                    className="absolute inset-0 opacity-30"
                    style={{
                        backgroundImage: 'radial-gradient(#555 0.6px, transparent 0.6px)',
                        backgroundSize: '18px 18px',
                    }}
                />
                <div className="relative mx-auto w-full max-w-lg">
                    <div className="mb-10 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-4 py-2 text-xs text-neutral-400">
                        <span className="size-1.5 rounded-full bg-emerald-400" />
                        5 GB PERSONAL MEDIA VAULT
                    </div>

                    <div className="relative h-76">
                        <div className="absolute left-6 top-2 flex h-60 w-56 rotate-[-8deg] flex-col justify-end rounded-3xl border border-white/15 bg-[#222222] p-6 shadow-2xl">
                            <Image size={28} className="mb-auto text-neutral-400" />
                            <span className="text-lg font-semibold">High-res images.</span>
                            <span className="text-xs text-neutral-500">
                                JPG, PNG, WebP & GIF
                            </span>
                        </div>
                        <div className="absolute left-36 top-8 flex h-60 w-56 rotate-[7deg] flex-col justify-end rounded-3xl border border-white/20 bg-[#323232] p-6 shadow-2xl">
                            <Video size={28} className="mb-auto text-neutral-300" />
                            <span className="text-lg font-semibold">Streamable videos.</span>
                            <span className="text-xs text-neutral-400">
                                Up to 50 MB per upload
                            </span>
                        </div>
                    </div>

                    <h2 className="mt-6 text-4xl font-semibold leading-tight tracking-[-0.04em]">
                        Store it. Folder it.
                        <br />
                        <span className="text-neutral-500">Find it in seconds.</span>
                    </h2>

                    <div className="mt-6 grid grid-cols-2 gap-3 text-xs text-neutral-400">
                        <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-black/40 p-3.5">
                            <FolderKanban size={16} className="shrink-0 text-white" />
                            <span>Custom folders & sorting</span>
                        </div>
                        <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-black/40 p-3.5">
                            <HardDrive size={16} className="shrink-0 text-white" />
                            <span>Real-time quota tracking</span>
                        </div>
                    </div>
                </div>
            </aside>
        </main>
    );
}

export function AuthField({ icon: Icon, label, trailing, children }) {
    return (
        <label className="block">
            <span className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-neutral-400">
                {label}
            </span>
            <span className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#171717] px-4 py-3.5 text-neutral-500 transition focus-within:border-white/50">
                <Icon size={17} className="shrink-0" />
                {children}
                {trailing}
            </span>
        </label>
    );
}
