import { BackgroundSwitch } from "@/components/BackgroundSwitch";
import { FooterYear } from "@/components/FooterYear";
import { SITE } from "@/content/site";

export function SiteFooter({ email = SITE.contact.email }: { email?: string }) {
  return (
    <footer className="mx-auto max-w-5xl px-5 md:px-8">
      <div className="flex flex-col items-center justify-center gap-x-6 gap-y-1 border-t border-line py-6 sm:flex-row sm:flex-wrap text-center text-sm text-muted">
        <span>{SITE.name}</span>
        {email && (
          <a href={`mailto:${email}`} className="inline-flex min-h-11 max-w-full items-center [overflow-wrap:anywhere] hover:text-ink">
            {email}
          </a>
        )}
        <FooterYear />
        <BackgroundSwitch />
      </div>
    </footer>
  );
}
