import {
    Cloud,
    Files,
    Image,
    Video,
    Folder,
    Settings,
} from "lucide-react";

const menuItems = [
    { label: "Dashboard", icon: Cloud },
    { label: "All Files", icon: Files },
    { label: "Images", icon: Image },
    { label: "Videos", icon: Video },
    { label: "Folders", icon: Folder },
    { label: "Settings", icon: Settings },
];

export default function Dashboard() {
    return (
        <div className="min-h-screen bg-neutral-950 text-white">

            <aside className="fixed inset-y-0 left-0 w-64 border-r border-neutral-800 bg-neutral-900 p-6">

                <h1 className="text-xl font-semibold">
                    CloudVault
                </h1>

                <p className="mt-1 text-xs text-neutral-500">
                    Your personal cloud space
                </p>

                <nav className="mt-10 space-y-2">

                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.label}
                                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-neutral-400 transition hover:bg-neutral-800 hover:text-white"
                            >
                                <Icon size={18} />

                                {item.label}
                            </button>
                        );
                    })}

                </nav>

            </aside>

            <main className="ml-64 p-8">

                <header>
                    <h2 className="text-3xl font-semibold">
                        Dashboard
                    </h2>

                    <p className="mt-2 text-neutral-400">
                        Manage your images, videos, and files.
                    </p>
                </header>

                <section className="mt-10 grid grid-cols-3 gap-6">

                    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
                        <p className="text-sm text-neutral-400">
                            Total Files
                        </p>

                        <h3 className="mt-3 text-3xl font-semibold">
                            0
                        </h3>
                    </div>

                    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
                        <p className="text-sm text-neutral-400">
                            Storage Used
                        </p>

                        <h3 className="mt-3 text-3xl font-semibold">
                            0 MB
                        </h3>
                    </div>

                    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
                        <p className="text-sm text-neutral-400">
                            Available Storage
                        </p>

                        <h3 className="mt-3 text-3xl font-semibold">
                            5 GB
                        </h3>
                    </div>

                </section>

                <section className="mt-10 rounded-2xl border border-neutral-800 bg-neutral-900 p-8">

                    <h3 className="text-lg font-medium">
                        Your files
                    </h3>

                    <p className="mt-3 text-sm text-neutral-400">
                        Your uploaded files will appear here.
                    </p>

                </section>

            </main>
        </div>
    );
}