/**
 * Words and pictures for the Discover Malolos case study (app/work/discover-malolos).
 * Images live in public/work/case/discover-malolos/. Facts here match the project's
 * git history and README; keep them that way.
 */

export type CaseImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
};

export type CaseChapter = {
  id: string;
  title: string;
  /** When this stage happened, shown under the heading. */
  when?: string;
  paragraphs: string[];
  /** Short points under the text. */
  points?: string[];
  /** One wide picture, or two shown side by side (before and after, or a pair). */
  images?: CaseImage[];
  /** Phone screenshots, shown in a row. */
  phones?: CaseImage[];
  /** Marks a chapter that is not finished yet. */
  pending?: boolean;
};

const dir = "/work/case/discover-malolos";

export const CASE = {
  title: "Discover Malolos",
  summary:
    "An independent city guide for Malolos, Bulacan, the town where the First Philippine Republic was inaugurated in 1899. This is how it went from a written brief to a working site, step by step, with screenshots from each stage.",
  facts: [
    { label: "Role", value: "Design and front-end development" },
    { label: "Timeline", value: "10 to 20 December 2026" },
    { label: "Stack", value: "Next.js 16, React 19, TypeScript, Tailwind CSS v4, Leaflet, Supabase" },
    { label: "Status", value: "Front end done on sample content; database and admin next" },
  ],
  code: "https://github.com/bonykid16/discover-malolos",
  cover: {
    src: `${dir}/home-hero.jpg`,
    alt: "Discover Malolos home page: Barasoain Church under a blue sky with the line \"Come to Malolos for its history.\"",
    width: 1440,
    height: 900,
  } satisfies CaseImage,
  chapters: [
    {
      id: "brief",
      title: "The brief",
      paragraphs: [
        "The goal was a city discovery site for Malolos: heritage sites, food, festivals, local businesses and a map, plus an admin area where editors can keep it up to date.",
        "The rules mattered as much as the features. The site is independent, so no government seals or claims of being official. Every photo had to be properly licensed and credited, every historical fact checked, and every map pin placed on verified coordinates. Nothing could be invented: no fake events, contacts or photos.",
      ],
      points: [
        "Independent branding with a clear transparency note",
        "Licensed, credited photos only; no AI images presented as real places",
        "Verified facts and coordinates",
        "Public visitors read; only signed-in editors and admins can change content",
      ],
    },
    {
      id: "planning",
      title: "Planning",
      when: "Day 1",
      paragraphs: [
        "I split the work into seven phases so each one could be checked before the next began: foundation and design system, home page, public pages, database and sign-in, admin, map and search, and testing.",
        "The stack was chosen for speed and low running cost: Next.js and TypeScript for the site, Tailwind CSS for styling, Supabase for the database and sign-in, and Leaflet with OpenStreetMap for a free, properly credited map. The brand got four colours (deep teal, heritage gold, warm cream and charcoal) and two typefaces, Playfair Display for headings and Inter for text.",
        "Before any code, there was a concept mock-up to agree on the direction. It was AI-generated, so its photos, events and footer were placeholders, and none of them made it into the real site.",
      ],
      images: [
        {
          src: `${dir}/01-concept-mockup.jpg`,
          alt: "Concept mock-up of the home page with a large church photo, quick links, featured destination and upcoming events",
          width: 1024,
          height: 1536,
          caption: "The concept mock-up. Direction only: its images and event listings were not real and were replaced in the build.",
        },
      ],
    },
    {
      id: "first-build",
      title: "First build and honest review",
      when: "Days 1 and 2",
      paragraphs: [
        "The first version followed the mock-up closely: the home page, then every public page with its own detail template. It worked, but a design review was blunt about it. It looked like a generic tourism template: the same small label, heading and button in every section, a row of six icons that repeated the menu, and filler lines like \"A City Rich in History and Culture\".",
        "So I rebuilt the home page as a heritage editorial: real photographs leading, fewer boxes, and copy that says something specific about Malolos.",
      ],
      images: [
        {
          src: `${dir}/02-first-hero.jpg`,
          alt: "Earlier home page hero with the large headline \"Where History Lives, and Stories Begin.\" over Barasoain Church",
          width: 1440,
          height: 830,
          caption: "Day 2: the first editorial hero. Better, but the headline still did the talking instead of the place.",
        },
        {
          src: `${dir}/home-hero.jpg`,
          alt: "Final home page hero: Barasoain Church with one short line, \"Come to Malolos for its history.\"",
          width: 1440,
          height: 900,
          caption: "Final: the photograph leads, with one short line and a slideshow of five landmarks.",
        },
      ],
    },
    {
      id: "content",
      title: "Real photos, checked facts",
      paragraphs: [
        "Every photo comes from Wikimedia Commons under a free licence. For each one I recorded the author, the licence and the source, and the site shows the credit on the photo and on a Photo Credits page. Historical dates were checked against sources, and anything that could not be confirmed was left out.",
        "The map uses OpenStreetMap, credited as its licence requires, and only places with verified coordinates get a pin.",
      ],
      images: [
        {
          src: `${dir}/page-credits.jpg`,
          alt: "Photo Credits page listing each photo with its file name, author, licence and a link to its source",
          width: 1440,
          height: 900,
          caption: "The Photo Credits page: author, licence and source for every image.",
        },
        {
          src: `${dir}/page-map.jpg`,
          alt: "Map page with numbered pins for Barasoain Church, Malolos Cathedral and Casa Real Shrine",
          width: 1440,
          height: 900,
          caption: "The map: numbered pins on verified coordinates, OpenStreetMap credited.",
        },
      ],
    },
    {
      id: "hero",
      title: "A photo that comes forward",
      paragraphs: [
        "The opening photo of Barasoain Church is split into two layers made from the same licensed photo: the sky on its own, and the church cut out in front of it. As you scroll, the sky moves more slowly than the church, so the building seems to step toward you.",
        "Getting the cut-out clean took several passes. The crosses, the top of the bell tower and the leaves at the edge kept separating from the building while scrolling, so the mask was rebuilt until nothing came apart. The credit on the photo says the sky was separated for this layout.",
      ],
      images: [
        {
          src: `${dir}/layer-sky.jpg`,
          alt: "The sky layer: blue sky and clouds with the church removed",
          width: 1200,
          height: 900,
          caption: "Back layer: the sky, with the church painted out.",
        },
        {
          src: `${dir}/layer-church.jpg`,
          alt: "The front layer: Barasoain Church cut out on a transparent background",
          width: 1200,
          height: 900,
          caption: "Front layer: the church, crosses and leaves cut out.",
        },
      ],
    },
    {
      id: "sections",
      title: "Sections built around the place",
      paragraphs: [
        "Each section of the home page tells one part of the Malolos story and does it differently, so the page never falls into a repeating pattern.",
      ],
      points: [
        "Then and now: drag across the photo to compare the Malolos Congress in 1898 with the same church today",
        "Stories carved in stone: a photo mosaic of the landmarks, names set on the photographs",
        "A morning on foot: the three landmarks of the Republic as a short walk, with the distance between each",
        "The people behind the Republic: the Women of Malolos and the leaders of the 1898 Congress",
        "Festivals and sweets: a filmstrip of Singkaban and a slow marquee of Malolos sweets",
      ],
      images: [
        {
          src: `${dir}/home-then-now.jpg`,
          alt: "Then and now section: a split photo of Barasoain's nave in 1898 and today",
          width: 1440,
          height: 1371,
          caption: "Then and now.",
        },
        {
          src: `${dir}/home-mosaic.jpg`,
          alt: "Stories carved in stone: a mosaic of photos of Barasoain Church, Malolos Cathedral, Casa Real and more",
          width: 1440,
          height: 1156,
          caption: "Stories carved in stone.",
        },
        {
          src: `${dir}/home-people.jpg`,
          alt: "The people behind the Republic: an ancestral house, Rizal's letter and portraits of Congress leaders",
          width: 1440,
          height: 1751,
          caption: "The people behind the Republic.",
        },
        {
          src: `${dir}/home-culture.jpg`,
          alt: "Festival photos from Paseo del Congreso above a row of Malolos sweets",
          width: 1440,
          height: 1941,
          caption: "Festivals and sweets.",
        },
      ],
    },
    {
      id: "motion",
      title: "Motion, tried and edited",
      paragraphs: [
        "Every animation was shown as a preview before it went on the site, and several were turned down. An organic, blob-shaped transition for the hero was built, reviewed and removed because it hurt more than it helped. Three scroll effects for the sections were tried and dropped too.",
        "What stayed is quiet: on load, the words of the headline sharpen out of a soft blur, and the last word turns over a few times before settling on \"history.\" The section headings use the same effect once as they scroll into view. Visitors who ask their device to reduce motion see everything still and complete.",
      ],
    },
    {
      id: "phones",
      title: "On phones",
      paragraphs: [
        "Every section was checked on a phone-sized screen as it was built: no sideways scrolling, text that stays readable over photos, and buttons large enough to tap.",
      ],
      phones: [
        {
          src: `${dir}/phone-hero.jpg`,
          alt: "Home page on a phone: Barasoain Church with the headline below the tower",
          width: 780,
          height: 1688,
        },
        {
          src: `${dir}/phone-next.jpg`,
          alt: "Further down on a phone: the then-and-now comparison",
          width: 780,
          height: 1688,
        },
      ],
    },
    {
      id: "pages",
      title: "Beyond the home page",
      paragraphs: [
        "The site has more than fifteen pages: explore, heritage, things to do, food, events, businesses, map, gallery, articles, search, about, contact and photo credits, with detail pages for places, events, businesses and articles.",
      ],
      images: [
        {
          src: `${dir}/page-explore.jpg`,
          alt: "Explore page with a photo header and cards for heritage sites",
          width: 1440,
          height: 900,
          caption: "Explore.",
        },
        {
          src: `${dir}/page-food.jpg`,
          alt: "Food and Dining page with a photo of kakanin",
          width: 1440,
          height: 900,
          caption: "Food and dining.",
        },
      ],
    },
    {
      id: "checks",
      title: "Checking the work",
      paragraphs: [
        "After every change, the code was type-checked and linted, the site was built for production, and the result was opened in a browser on desktop and phone sizes to confirm it looked and behaved as intended. Design reviews were run on the finished pages and their findings fixed.",
        "Automated tests are part of the plan's final phase and are not written yet.",
      ],
    },
    {
      id: "deploy",
      title: "Deployment",
      pending: true,
      paragraphs: [
        "The code is on GitHub, with the original design saved under its own tag before the motion experiments began. The site is going live on Vercel next, and this chapter will show the live site once it is up.",
      ],
    },
    {
      id: "next",
      title: "What's next",
      paragraphs: [
        "The next phases add the Supabase database, sign-in with editor and admin roles, an admin area where every button does real work, and site-wide search.",
      ],
    },
  ] satisfies CaseChapter[],
};
