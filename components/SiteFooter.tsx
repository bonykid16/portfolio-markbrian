import { SITE } from "@/content/site";

export function SiteFooter({ email = SITE.contact.email }: { email?: string }) {
  return (
    <footer className="mx-auto mt-24 flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-ink/[0.07] px-5 py-8 text-sm text-muted md:px-8">
      <span>{SITE.name}</span>
      {email && (
        <a href={`mailto:${email}`} className="hover:text-ink">
          {email}
        </a>
      )}
      <a href="#top" className="hover:text-ink">
        {SITE.footer.backToTop}
      </a>
    </footer>
  );
}
