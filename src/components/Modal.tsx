"use client";

export default function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-corvid-border bg-corvid-panel shadow-glow"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-corvid-border bg-corvid-panel px-5 py-4">
          <h2 className="text-lg font-semibold accent-gradient-text">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-md px-2 text-xl text-gray-400 hover:text-corvid-cyan"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
