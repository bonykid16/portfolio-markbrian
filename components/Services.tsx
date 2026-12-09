import { SITE } from "@/content/site";
import { TRACKS } from "@/content/tracks";

const colorOf = (id: string) => TRACKS.find((t) => t.id === id)?.colorClass ?? "bg-line";

export function Services() {
  return (
    <section id="services" aria-labelledby="services-heading" className="mx-auto mt-24 max-w-6xl px-5 md:mt-32 md:px-8">
      <h2 id="services-heading" className="text-3xl font-bold tracking-[-0.03em] md:text-4xl">
        {SITE.services.heading}
      </h2>
      <div className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
        {SITE.services.items.map((item) => (
          <div key={item.track} className="flex gap-4">
            <span aria-hidden="true" className={`w-1 shrink-0 rounded-[2px] ${colorOf(item.track)}`} />
            <div>
              <h3 className="text-lg font-semibold tracking-[-0.02em]">{item.title}</h3>
              <p className="mt-1.5 max-w-[48ch] leading-relaxed text-muted">{item.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
