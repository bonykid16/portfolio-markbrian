import { FooterYear } from "@/components/FooterYear";
import { SITE } from "@/content/site";

export function SiteFooter({ email = SITE.contact.email }: { email?: string }) {
  return (
    <footer className="mx-auto mt-24 flex max-w-5xl flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-line px-5 py-8 text-center text-sm text-muted md:px-8">
      <span>{SITE.name}</span>
      {email && (
        <a href={`mailto:${email}`} className="hover:text-ink">
          {email}
        </a>
      )}
      <FooterYear />
    </footer>
  );
}
