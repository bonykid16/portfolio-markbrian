# Mark's portfolio

A quiet, centered, black-and-white one-page portfolio with a single blue accent. The page runs in this order: Hero, Selected work (websites, then video edits and animated shorts), What I make, How a project goes, Who you'll work with (with an Ask me chat), a Tools strip, and Contact.

- **Adding work, the contact form key, and publishing:** see [HOW-TO-ADD-WORK.md](HOW-TO-ADD-WORK.md) (Tagalog/Taglish).
- **Design rules:** [BIBLE.md](BIBLE.md)

```powershell
npm install
npm run dev     # http://localhost:3000
npm test
npm run build
```

Built with Next.js, Tailwind CSS and Poppins. Content lives in `content/`; components in `components/`.

## What shows on the page

- **Websites** (`track: "web"`) and **video edits and animated shorts** (`track: "video"` or `"animation"`) appear under Selected work.
- Items marked `sample: true` carry a "Sample" label until you replace them with real work.
- **Social media design work (`track: "social"`) is not shown on the page yet.** The project type exists in `content/`, and the two sample items (`sample-pubmats`, `sample-poster`) are stored, but no section displays them. Showing it needs a new component (a gallery for pubmats and posters) that filters `PROJECTS` for `track === "social"`, a heading in `content/site.ts`, a place for it in `app/page.tsx` and the nav, and tests. Until then, adding a social project to `content/projects.ts` changes nothing on the page.
