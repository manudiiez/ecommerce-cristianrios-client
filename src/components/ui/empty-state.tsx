export function EmptyState({ message }: { message: string }) {
  return (
    <div className="px-5 py-20 text-center">
      <div className="mx-auto mb-5 flex h-[88px] w-[88px] rotate-[-4deg] items-center justify-center rounded-full border-[1.5px] border-line-strong font-script text-[46px] text-ink-soft">
        ∅
      </div>
      <p className="text-ink-soft">{message}</p>
    </div>
  );
}
