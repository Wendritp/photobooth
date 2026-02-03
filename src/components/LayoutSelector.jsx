import { useState } from "react";

export default function LayoutSelector({ layouts, onSelect, onBack }) {
  const [selected, setSelected] = useState(null);

  const gridFor = (layout) =>
    layout.gridByOrientation?.vertical || layout.grid;

  const renderPreview = (layout) => {
    const grid = gridFor(layout);

    return (
      <div
        className="rounded-2xl"
        style={{
          background: "rgba(124, 58, 237, 0.1)", // #7C3AED 10%
          padding: "24px",
        }}
      >
        {/* AREA PREVIEW PUTIH */}
        <div className="w-full aspect-[3/4] rounded-xl bg-white/60 dark:bg-white/[0.05] p-4">
          <div
            className="grid w-full h-full"
            style={{
              gridTemplateColumns: `repeat(${grid.cols}, 1fr)`,
              gridTemplateRows: `repeat(${grid.rows}, 1fr)`,
              gap: "8px",
            }}
          >
            {Array(layout.shots).fill(0).map((_, i) => (
              <div
                key={i}
                className="
                  rounded-lg  
                  bg-gradient-to-br
                  from-[var(--color-brand-primary)]/35
                  to-[var(--color-brand-secondary)]/35
                  dark:from-[var(--color-brand-primary)]/45
                  dark:to-[var(--color-brand-secondary)]/45
                "
              />
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      {/* POPUP */}
      <div
        className="
          pointer-events-auto
          rounded-3xl
          backdrop-blur-xl backdrop-saturate-150
          border border-white/40 dark:border-white/10
          shadow-[0_20px_60px_rgba(0,0,0,0.25)]
        "
        style={{
          width: "428px",
          height: "734px",
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          gap: "28px",
          background: "var(--color-bg-surface)",
        }}
      >
        {/* HEADER */}
        <h2 className="text-xl font-semibold text-[var(--color-text-primary)]">
          Pilih frame yang tersedia
        </h2>

        {/* GRID LAYOUT */}
        <div className="grid grid-cols-2 gap-6">
          {layouts.slice(0, 4).map((layout) => (
            <div key={layout.id} className="flex flex-col gap-3">
              {/* TITLE ROW */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                  {layout.name}
                </span>
                <span className="text-xs font-semibold text-[#7C3AED]">
                  {layout.shots} photos
                </span>
              </div>

              {/* PREVIEW BUTTON */}
              <button
                onClick={() => {
                  setSelected(layout.id);
                  onSelect(layout);
                }}
                className="
                  rounded-2xl
                  transition-all duration-200 ease-out
                  transform
                  ring-0
                  hover:ring-2 hover:ring-[#7C3AED]/50
                  hover:scale-[1.02]
                  hover:shadow-[0_12px_30px_rgba(124,58,237,0.25)]
                  border-2 border-black/40 dark:border-transparent
                "
              >
                {renderPreview(layout)}
              </button>
            </div>
          ))}
        </div>

        {/* BUTTON TUTUP */}
        <button
          onClick={onBack}
          className="
            mt-auto
            self-center
            rounded-full
            border-1 border-black/50 dark:border-white/20
            bg-white/40 dark:bg-white/[0.06]
            text-[var(--color-text-primary)]
            font-semibold
            shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)]
            hover:bg-white/60 dark:hover:bg-white/[0.12]
            transition
          "
          style={{
            width: "380px",
            padding: "17px 24px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "10px",
          }}
        >
          Tutup
        </button>
      </div>
    </div>
  );
}
