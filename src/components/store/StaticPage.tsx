export default function StaticPage({ title, intro, sections }: { title: string; intro: string; sections: [string, string][] }) {
  return (
    <div className="container-x max-w-3xl py-10">
      <h1 className="text-3xl font-extrabold">{title}</h1>
      <p className="mt-2 text-ink-2">{intro}</p>
      <div className="card mt-6 divide-y divide-line">{sections.map(([h, b]) => <section key={h} className="p-5"><h2 className="font-bold">{h}</h2><p className="mt-1 text-sm leading-relaxed text-ink-2">{b}</p></section>)}</div>
      <p className="mt-6 text-xs text-ink-4">HD Dukaan is a client demonstration. Designed &amp; Developed by NEXTROVA LABS.</p>
    </div>
  );
}
