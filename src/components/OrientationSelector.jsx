import { useState, useEffect } from "react";

export default function OrientationSelector({
  orientations,
  selectedLayout,
  onSelect,
  onBack,
}) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(t);
  }, []);

  const getGridForOrientation = (orientationId) => {
    if (selectedLayout.gridByOrientation) {
      return selectedLayout.gridByOrientation[orientationId];
    }
    return selectedLayout.grid;
  };

  const renderPreview = (orientation) => {
  const grid = getGridForOrientation(orientation.id);
  const isVertical = orientation.id === "vertical";

  return (
    <div
      className="rounded-2xl flex items-center justify-center"
      style={{
        background: "rgba(124, 58, 237, 0.1)",
        padding: "24px",
      }}
    >
      {/* CANVAS PREVIEW (ASPECT RATIO FIXED) */}
      <div
        className={`
          rounded-xl
          bg-white/60 dark:bg-white/[0.05]
          p-4
          ${isVertical ? "aspect-[9/16] w-32" : "aspect-[16/9] w-44"}
        `}
      >
        <div
          className="grid w-full h-full"
          style={{
            gridTemplateColumns: `repeat(${grid.cols}, 1fr)`,
            gridTemplateRows: `repeat(${grid.rows}, 1fr)`,
            gap: "8px",
          }}
        >
          {Array(selectedLayout.shots).fill(0).map((_, i) => (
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
          width: "520px",          // ✅ lebih lebar
          maxHeight: "90vh",       // ✅ aman viewport
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          gap: "28px",
          background: "var(--color-bg-surface)",
        }}
      >
        {/* HEADER */}
        <div>
          <h2 className="text-xl font-semibold text-[var(--color-text-primary)]">
            Pilih orientasi
          </h2>
          <p className="text-sm font-medium text-[var(--color-text-secondary)] mt-1">
            {selectedLayout.name} • {selectedLayout.shots} photos
          </p>
        </div>

        {/* ORIENTATION GRID */}
        <div
          className={`grid grid-cols-2 gap-6 ${
            isLoaded ? "fade-up delay-200" : "opacity-0"
          }`}
        >
          {orientations.map((orientation) => {
            const grid = getGridForOrientation(orientation.id);

            return (
              <div key={orientation.id} className="flex flex-col gap-3">
                {/* TITLE ROW */}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                    {orientation.name}
                  </span>
                  <span className="text-xs font-semibold text-[#7C3AED]">
                    {grid.cols}×{grid.rows}
                  </span>
                </div>

                {/* PREVIEW */}
                <button
                  onClick={() => onSelect(orientation)}
                  className="
                    rounded-2xl
                    transition-all duration-200 ease-out
                    transform
                    ring-0
                    hover:ring-2 hover:ring-[#7C3AED]/50
                    hover:scale-[1.02]
                  "
                >
                  {renderPreview(orientation)}
                </button>
              </div>
            );
          })}
        </div>


        <button
          onClick={onBack}
          className="
            mt-2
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
            width: "100%",
            padding: "17px 24px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "10px",
          }}
        >
          Kembali
        </button>
      </div>
    </div>
  );
}
