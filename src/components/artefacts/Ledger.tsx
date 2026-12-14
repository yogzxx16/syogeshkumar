export function Ledger() {
  return (
    <div
      aria-hidden="true"
      className="relative w-[196px] h-[176px] mx-auto flex items-center justify-center select-none"
    >
      {/* Flat paper dashboard card matching neighbouring artefacts */}
      <div className="w-[192px] h-[168px] rounded-[var(--radius-paper)] bg-paper border-2 border-ink shadow-[4px_4px_0_var(--ink)] flex flex-col overflow-hidden transition-transform duration-300 ease-[var(--ease-out)] motion-safe:group-hover:-translate-y-1.5">
        {/* Cobalt top header */}
        <div className="bg-cobalt border-b-2 border-ink px-2.5 py-1.5 flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-extrabold tracking-wider text-paper">
            MINUTOS ERP
          </span>
          <span className="px-1.5 py-0.5 rounded-xs bg-lime text-ink border border-ink font-mono text-[8px] font-extrabold leading-none">
            RBAC
          </span>
        </div>

        {/* Three mini modules: Employees, Projects, Tasks */}
        <div className="grid grid-cols-3 gap-1.5 p-2 flex-1 items-stretch">
          <div className="rounded-xs bg-paper-2 border-2 border-ink p-1 flex flex-col justify-between min-w-0">
            <span className="w-full h-1.5 rounded-xs bg-cobalt border border-ink/50" />
            <span className="font-display font-bold text-[7.5px] leading-tight text-ink">
              Employees
            </span>
          </div>

          <div className="rounded-xs bg-lime border-2 border-ink p-1.5 flex flex-col justify-between">
            <span className="w-2.5 h-2.5 rounded-full bg-ink" />
            <span className="font-display font-bold text-[8.5px] leading-tight text-ink">
              Projects
            </span>
          </div>

          <div className="rounded-xs bg-sticky border-2 border-ink p-1.5 flex flex-col justify-between">
            <span className="w-3 h-1.5 rounded-xs bg-cobalt border border-ink/60" />
            <span className="font-display font-bold text-[8.5px] leading-tight text-ink">
              Tasks
            </span>
          </div>
        </div>

        {/* Tiny status row */}
        <div className="border-t-2 border-ink bg-paper-2 px-2.5 py-1.5 flex items-center justify-between font-mono text-[8.5px] font-bold">
          <span className="text-ink/85">JWT · REDIS</span>
          <span className="text-cobalt">SOCKET.IO</span>
        </div>
      </div>
    </div>
  );
}
