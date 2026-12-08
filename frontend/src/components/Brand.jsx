import { Cloud } from "lucide-react";

export default function Brand() {
    return (
        <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-blue-500 text-white">
                <Cloud size={23} />
            </div>

            <div>
                <h1 className="text-lg font-semibold text-white">
                    CloudVault
                </h1>

                <p className="text-xs text-neutral-400">
                    Your personal cloud space
                </p>
            </div>
        </div>
    );
}