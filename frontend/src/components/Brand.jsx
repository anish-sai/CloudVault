import { Cloud, Lock } from 'lucide-react';

export default function Brand({ compact = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative grid size-10 shrink-0 place-items-center rounded-xl bg-white text-black shadow-sm">
        <Cloud size={20} strokeWidth={2.2} />
        <Lock
          size={10}
          strokeWidth={2.6}
          className="absolute bottom-1.5 right-1.5 rounded-full bg-white p-[1px] text-black"
        />
      </div>
      {!compact && (
        <div>
          <div className="text-sm font-semibold tracking-tight text-white">
            CloudVault
          </div>
          <div className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-500">
            Private media vault
          </div>
        </div>
      )}
    </div>
  );
}
