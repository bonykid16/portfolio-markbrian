import { FooterYear } from "@/components/FooterYear";
import { SITE } from "@/content/site";

export function SiteFooter({ email = SITE.contact.email }: { email?: string }) {
  return (
    <footer className="mx-auto mt-24 max-w-5xl px-5 md:px-8">
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-line py-8 text-center text-sm text-muted">
        <span>{SITE.name}</span>
        {email && (
          <a href={`mailto:${email}`} className="hover:text-ink">
            {email}
          </a>
        )}
        <FooterYear />
      </div>
    </footer>
  );
}
