import { SITE } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-24 flex max-w-6xl items-center justify-between border-t border-line px-5 py-8 text-sm text-muted md:px-8">
      <span>{SITE.name}</span>
      <a href="#top" className="hover:text-ink">
        {SITE.footer.backToTop}
      </a>
    </footer>
  );
}
