// Marca tipográfica. El apóstrofo en ámbar es el detalle de identidad.
export function Logo({ compact = false }) {
  return (
    <div className="font-display font-bold leading-none select-none">
      {compact ? (
        <span className="text-xl text-ink">
          K<span className="text-amber">'</span>
        </span>
      ) : (
        <div className="flex flex-col">
          <span className="text-lg tracking-tight text-ink">
            KAIRO<span className="text-amber">'</span>S
          </span>
          <span className="label-tech mt-1 !tracking-[0.2em]">Multiservicios</span>
        </div>
      )}
    </div>
  );
}
