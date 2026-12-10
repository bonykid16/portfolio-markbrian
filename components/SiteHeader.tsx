import { SITE } from "@/content/site";

export function SiteHeader() {
  return (
    <header id="top" className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
      <a href="#top" className="whitespace-nowrap text-[15px] font-bold tracking-[-0.02em]">
        {SITE.name}
      </a>
      <nav aria-label="Main">
        <ul className="flex gap-3.5 text-[13px] text-muted sm:gap-5 sm:text-sm">
          {SITE.nav.map((item) => (
            <li key={item.href}>
              <a href={item.href} className="hover:text-ink">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
