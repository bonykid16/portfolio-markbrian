# Gabay: paano magdagdag ng gawa at i-publish ang site

Para ito sa iyo, Mark. Sunud-sunod ang mga hakbang. Lahat ng command ay itatype sa PowerShell sa loob ng folder na `D:\AI Website\portfolio`.

---

## 1. Patakbuhin ang site sa PC mo

Una mong gagawin (isang beses lang):

```powershell
npm install
```

Tuwing gusto mong makita ang site:

```powershell
npm run dev
```

Buksan ang **http://localhost:3000** sa browser. Habang tumatakbo ito, kusang nag-a-update ang page tuwing may babaguhin ka. Para ihinto, pindutin ang `Ctrl + C` sa PowerShell.

---

## 2. Magdagdag ng project

Ang page ay may ganitong ayos: Hero, **Selected work**, What I make, How a project goes, Who you'll work with, Tools, at Contact. Sa **Selected work** lumalabas ang mga website at ang mga video.

> **Mahalaga: ang Social media design (pubmats, posters) ay HINDI pa lumalabas sa page.** Nasa `content\projects.ts` ang klase na `social` at may dalawang sample, pero walang section na nagpapakita nito. Kung magdagdag ka ng `track: "social"`, walang magbabago sa site. Kakailanganin ng bagong pagbabago sa code: isang gallery component para sa mga larawan, isang heading sa `content\site.ts`, isang puwesto sa `app\page.tsx` (at sa menu), at mga test.

Dalawang bagay lang ang gagawin mo para sa website at video.

### Hakbang A: Ilagay ang file sa tamang folder

| Klase ng gawa | Folder | Lalabas sa page? |
|---|---|---|
| Animated short | `public\work\animation\` | Oo (Video edits) |
| Video edit | `public\work\video\` | Oo (Video edits) |
| Website (screenshot) | `public\work\web\` | Oo (Websites) |
| Social media design | `public\work\social\` | Hindi pa |

Gumawa ng folder kung wala pa. Gumamit ng maiikling pangalan na walang space, halimbawa `kape-reel.mp4`.

### Hakbang B: Isulat ito sa listahan

Buksan ang `content\projects.ts`. Bawat `{ ... }` ay isang project. Ang pagkakasunod-sunod sa listahan ang pagkakasunod-sunod ng mga card sa page. Kopyahin ang isa sa mga halimbawa sa ibaba at palitan ang laman.

**Maikling video o animated short** (file na nasa site mismo):

```ts
{
  id: "kape-reel",                       // walang space, hindi puwedeng maulit
  title: "Kape ni Juan reel",            // lalabas sa card at sa player
  track: "animation",                    // animation | video  (ang dalawang ito ang lumalabas sa Video edits)
  client: "Kape ni Juan",                // puwedeng tanggalin
  orientation: "portrait",               // portrait = patayo (9:16), landscape = pahiga (16:9)
  length: "0:15",                        // haba ng video
  description: "15-second cartoon para sa opening ng café.",
  media: {
    type: "video",
    src: "/work/animation/kape-reel.mp4",
    poster: "/work/animation/kape-reel.jpg", // larawan sa card habang hindi pa pinipindot (optional, pero inirerekomenda)
  },
},
```

Kapag pinindot ang card, magbubukas ang player na may controls. Pindutin ang Close, ang madilim na bahagi sa labas, o ang `Esc` para isara ito.

**Mahabang video na nasa YouTube:**

```ts
{
  id: "resort-vlog",
  title: "Resort vlog",
  track: "video",
  orientation: "landscape",
  description: "10-minute vlog para sa isang beach resort.",
  media: {
    type: "youtube",
    id: "dQw4w9WgXcQ",                   // ang code pagkatapos ng "v=" sa YouTube link
    poster: "/work/video/resort-vlog.jpg",
  },
},
```

### Ayos ng Video edits

Ilagay ang `orientation` sa bawat video. Kapag wala, itinuturing itong `portrait` (patayo). Dapat tugma ito sa totoong hugis ng video, kung hindi ay mapuputol ang gilid.

- **Pahiga** (`landscape`): sakop ang buong lapad, at laging nauuna sa listahan.
- **Patayo** (`portrait`): dalawa bawat hanay. Kapag may natirang isa, nasa gitna ito.
- Sa phone, isa-isa ang lahat pababa.

Isulat ang haba sa `length`, halimbawa `length: "0:45",`. Lalabas ito sa tabi ng pamagat.

Kusang tumutugtog ang **MP4** nang walang tunog kapag natapat sa screen. Kapag pinindot, bubukas ang player na **may tunog**, kaya siguraduhing may tunog ang file. Ang YouTube ay poster lang hanggang pindutin. Kapag naka-"reduce motion" o Data Saver ang device, poster lang ang makikita.

Ang video at poster ay dapat magkapareho ng hugis: 1920x1080 kung pahiga, 1080x1920 kung patayo. Panatilihing mas maliit sa **35 MB** ang bawat video.

**Website:**

```ts
{
  id: "clinic-site",
  title: "Barangay clinic website",
  track: "web",
  description: "Site na may schedule at mapa.",
  year: "2026", // opsyonal: hindi lumalabas sa website card
  caseStudy: "https://halimbawa.com/kwento", // opsyonal: dagdag na link na "View case study"
  testProject: true, // opsyonal: para sa site na tapos na pero hindi inilagay online ("Not hosted" ang lalabas sa address). Gawing "#" ang url.
  media: {
    type: "site",
    screenshot: "/work/web/clinic-phone.jpg", // screenshot ng site sa phone (patayo); ginagamit kung walang desktopScreenshot
    desktopScreenshot: "/work/web/clinic-desktop.jpg", // screenshot sa computer (pahiga, mga 1560x800), para sa card sa "Selected work"
    url: "https://halimbawa.com",
  },
},
```

Mahalaga: sa `src`, `poster`, `srcs`, `screenshot` at `desktopScreenshot`, **huwag isama ang `public`** sa simula. Ang file na `public\work\web\clinic-phone.jpg` ay isusulat bilang `/work/web/clinic-phone.jpg`.

### Case study (ang kuwento ng isang website)

Ang mga salita at larawan ng case study ay nasa `content\case-faith-store.ts`, `content\case-discover-malolos.ts` at `content\case-earthbloom.ts`. Iisa ang itsura ng lahat, galing sa `components\CaseStudy.tsx`. Pare-pareho ang pitong bahagi (Plan, Requirements, Design, Build, Test and security, Launch and SEO, Maintain) at ang mga check sa security at SEO.

Para sa bagong case study:

1. Kopyahin ang isang `case-....ts` at palitan ang laman. Huwag magbura ng bahagi: kapag may kulang, magrereklamo ang TypeScript at hindi matutuloy ang build.
2. Kopyahin ang maliit na `page.tsx` sa `app\work\faith-store\` at palitan ang dalawang font (una ang sa headings, ikalawa ang sa text).
3. Ilagay ang mga larawan sa `public\work\case\pangalan-ng-site\`. Isulat ang tamang `width` at `height` ng bawat isa.
4. Ilagay ang `caseStudy: "/work/pangalan-ng-site"` sa project sa `content\projects.ts`.

Isang maikling pangungusap lang bawat text, hanggang 170 na letra.

**Security at SEO.** Sa bawat check, pumili ng isa: `"Done"`, `"Part done"`, `"Next"` o `"Not needed"`. Kung hindi pa tapos, `"Next"` ang ilagay. Ang `scores` ay galing sa Google Lighthouse. Kung hindi pa nasusukat, tanggalin ang `scores` at hindi ito lalabas.

**Video ad o demo reel ("See it in action").** Dito mo ilalagay ang advertisement mo:

1. Gumawa ng patayong video (**9:16**, halimbawa 720x1280), **MP4**, mas maliit sa **8 MB**, at isang JPG na poster na pareho ang hugis. Puwedeng may tunog: tahimik ito sa page at tutunog kapag pinindot.
2. Ilagay ang dalawa sa `public\work\web\`.
3. Sa `case-....ts`, sa loob ng `wall`, isulat o palitan ang `tall`:

```ts
tall: {
  src: "/work/web/faith-store-ad.mp4",
  poster: "/work/web/faith-store-ad.jpg",
  title: "Faith store in 30 seconds",
},
```

May ikalawang video ka na pahiga (**16:9**)? Ilagay ito sa `wide` sa parehong paraan, kapalit ng larawan. Kapag walang `tall`, hindi makikita ng mga bisita ang buong section. Makikita mo lang ang bakanteng lugar kapag naka-`npm run dev`.

### Mga tools

Ang "Tools I use" na hanay ay galing sa `tools` sa `content\site.ts`. Maglagay ng logo sa `public\tools\` at magdagdag ng linya:

```ts
{ name: "Figma", logo: "/tools/figma.svg" },
```

Puwedeng walang `logo` (pangalan lang ang lalabas).

### Ang mga sample

Ang mga project na may `sample: true` ay placeholder lang. Sa video, may tatak itong **"Sample"**. Sa website, ang pangalan sa tab ang tanging tatak, kaya dapat nagsisimula sa **"Sample"** ang `title`. Burahin mo ang mga ito habang dumarami ang tunay mong gawa. **Huwag i-publish ang site kung puro sample pa lang ang laman.**

Kapag walang website at walang video na project, nawawala ang buong **Selected work** section.

---

## 3. Ihanda ang mga video

Para mabilis ang site:

- **MP4**, H.264, **720p**, at mas maliit sa **8 MB** bawat file.
- Libreng paraan: i-download ang **HandBrake** (handbrake.fr), buksan ang video, piliin ang preset na **Fast 720p30**, at i-save.
- Kusang tumutugtog ang video pagbukas ng player, at may controls para sa tunog.
- **Mas mahaba sa isang minuto?** I-upload sa YouTube at gamitin ang `youtube` na klase sa itaas.

Mga larawan: JPG o WebP, hindi lalaki sa mga 1600px ang haba.

### Video sa loob ng mga letra ng headline

Sa taas ng page, may tumutugtog na video sa loob ng limang umiikot na salita. Nasa `public\work\hero\` ang mga clip: isang `.mp4` at isang `.jpg` (poster) bawat isa.

Para palitan ang isang clip, gumawa ng bago na:

- **pahiga at malapad**, 720x240 (3:1),
- **maikli**, mga 5 segundo, at maayos ang pag-ulit,
- **walang tunog**,
- **maliit ang file**, mas mababa sa mga 300 KB, at
- **medyo madilim** ang kuha. Ang video ang nagiging kulay ng letra sa puting page, kaya kapag maliwanag ang footage, hindi na mababasa ang salita.

Pinakamadali: i-save ito sa parehong pangalan (halimbawa `reels.mp4` at `reels.jpg`) para palitan ang luma. Kung ibang pangalan ang gamit mo, o gusto mong dagdagan o tanggalin ang video ng isang salita, baguhin ang `clips` sa loob ng `hero` sa `content\site.ts`. Ang salitang walang laman sa `clips` ay itim lang.

Siguraduhing may karapatan kang gamitin ang video, at ilista ang pinanggalingan sa `BIBLE.md` (seksiyon 3). Kapag naka-"reduce motion" ang device, plain na itim ang mga salita.

---

## 4. I-set up ang contact form (Web3Forms)

1. Pumunta sa **web3forms.com** at ilagay ang email kung saan mo gustong matanggap ang mga mensahe. Ikaw mismo ang gagawa nito.
2. Ipapadala nila sa email mo ang isang **access key**.
3. Sa folder ng site, kopyahin ang `.env.example` at pangalanan itong `.env.local`.
4. Buksan ang `.env.local` at idikit ang key:
   ```
   NEXT_PUBLIC_WEB3FORMS_KEY=ang-key-mo-dito
   ```
5. I-restart ang `npm run dev`, tapos subukang magpadala ng mensahe sa sarili mong site.

Huwag ibahagi ang `.env.local` kahit kanino. Hindi ito kasama sa ia-upload sa GitHub.

Kapag walang key, may lalabas na babala tuwing `npm run build`. Huwag i-publish hangga't may babalang iyon.

### Backup na contact link

Kung hindi maipadala ang form (halimbawa, may problema ang Web3Forms), puwedeng magpakita ang site ng ibang paraan para makontak ka. Sa `content\site.ts`, hanapin ang `fallback` at punan ito:

```ts
fallback: { label: "Message me on Facebook", href: "https://facebook.com/pangalan-ng-page-mo" },
```

Puwede ring email: `href: "mailto:ikaw@example.com"`. Kapag walang laman ang `href`, hindi ito lalabas.

---

## 5. Unang pag-publish online (isang beses lang)

Kailangan mo ng sarili mong **GitHub** at **Vercel** account. Libre ang dalawa.

1. **Gumawa ng GitHub account** sa github.com.
2. **Gumawa ng bagong repository** (halimbawa `portfolio`). Piliin ang *Private* kung ayaw mong makita ng iba ang code.
3. Sa PowerShell, sa folder ng site (palitan ang `USERNAME`):
   ```powershell
   git remote add origin https://github.com/USERNAME/portfolio.git
   ```
   ```powershell
   git push -u origin master
   ```
4. **Gumawa ng Vercel account** sa vercel.com at mag-sign in gamit ang GitHub.
5. I-click ang **Add New → Project**, piliin ang `portfolio` repo, at i-click ang **Import**.
6. Bago i-deploy, buksan ang **Environment Variables** at idagdag:
   - Name: `NEXT_PUBLIC_WEB3FORMS_KEY`
   - Value: ang access key mo
7. I-click ang **Deploy**. Pagkatapos ng isa o dalawang minuto, makakakuha ka ng link na tulad ng `portfolio-xxxx.vercel.app`.

---

## 6. Pag-update ng site pagkatapos

Tuwing may bagong project:

```powershell
git add -A
```
```powershell
git commit -m "Add Kape ni Juan reel"
```
```powershell
git push
```

Kusang ia-update ng Vercel ang site sa loob ng mga isang minuto.

---

## 7. Baguhin ang mga salita sa site

Lahat ng text (headline, services, mga hakbang, tools, form, at ang mga sagot ng "Ask me" chat) ay nasa `content\site.ts`. Palitan lang ang nasa loob ng mga `"..."`.

Bago i-publish, patakbuhin ang mga ito para matiyak na walang sira:

```powershell
npm test
```
```powershell
npm run build
```
