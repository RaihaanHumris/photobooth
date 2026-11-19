export function GridLayoutPreview({ layoutId, active = false }) {
  const cellClass = active
    ? 'bg-[#141416] border-[#141416]'
    : 'bg-zinc-200 border-zinc-300';

  if (layoutId === 'strip-4') {
    return (
      <div className="w-6 h-9 flex flex-col gap-0.5 p-0.5 border border-zinc-300 rounded bg-white">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`flex-1 rounded-[1px] ${cellClass}`} />
        ))}
      </div>
    );
  }

  if (layoutId === 'strip-3') {
    return (
      <div className="w-6 h-9 flex flex-col gap-0.5 p-0.5 border border-zinc-300 rounded bg-white">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`flex-1 rounded-[1px] ${cellClass}`} />
        ))}
      </div>
    );
  }

  if (layoutId === 'grid-2x2') {
    return (
      <div className="w-8 h-8 grid grid-cols-2 gap-0.5 p-0.5 border border-zinc-300 rounded bg-white">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`rounded-[1px] ${cellClass}`} />
        ))}
      </div>
    );
  }

  if (layoutId === 'grid-2x3') {
    return (
      <div className="w-8 h-9 grid grid-cols-2 gap-0.5 p-0.5 border border-zinc-300 rounded bg-white">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`rounded-[1px] ${cellClass}`} />
        ))}
      </div>
    );
  }

  if (layoutId === 'grid-2x4') {
    return (
      <div className="w-8 h-10 grid grid-cols-2 gap-0.5 p-0.5 border border-zinc-300 rounded bg-white">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={i} className={`rounded-[1px] ${cellClass}`} />
        ))}
      </div>
    );
  }

  if (layoutId === 'bento-1-2') {
    return (
      <div className="w-8 h-8 grid grid-cols-2 grid-rows-2 gap-0.5 p-0.5 border border-zinc-300 rounded bg-white">
        <div className={`col-span-2 rounded-[1px] ${cellClass}`} />
        <div className={`rounded-[1px] ${cellClass}`} />
        <div className={`rounded-[1px] ${cellClass}`} />
      </div>
    );
  }

  if (layoutId === 'bento-1-3') {
    return (
      <div className="w-8 h-8 grid grid-cols-3 grid-rows-2 gap-0.5 p-0.5 border border-zinc-300 rounded bg-white">
        <div className={`col-span-3 rounded-[1px] ${cellClass}`} />
        <div className={`rounded-[1px] ${cellClass}`} />
        <div className={`rounded-[1px] ${cellClass}`} />
        <div className={`rounded-[1px] ${cellClass}`} />
      </div>
    );
  }

  return (
    <div className="w-8 h-8 flex flex-col gap-0.5 p-0.5 border border-zinc-300 rounded bg-white">
      <div className={`flex-1 rounded-[1px] ${cellClass}`} />
      <div className={`flex-1 rounded-[1px] ${cellClass}`} />
    </div>
  );
}
