export function PageHeader({ title, lead }: { title: string; lead?: string }) {
  return (
    <header className="mb-12 max-w-[40rem] lg:mb-16">
      <h1 className="font-serif text-5xl leading-[1.05] tracking-[-0.012em] text-paper lg:text-6xl">{title}</h1>
      {lead && <p className="mt-5 text-lg leading-relaxed text-mist">{lead}</p>}
    </header>
  );
}

/** Standard page frame: clears the fixed navigation and sets the measure. */
export function PageShell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-shell px-5 pb-24 pt-32 sm:px-8 lg:pt-40">{children}</div>;
}
