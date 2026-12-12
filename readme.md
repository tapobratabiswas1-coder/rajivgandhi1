# RGYCSM website

Static site: HTML, CSS and vanilla JavaScript. No build step, no backend.

## Folder structure
- `index.html` – page structure and SEO tags
- `css/style.css` – all styling (themes and accents are CSS variables)
- `js/site-data.js` – **all editable content**
- `js/script.js` – behaviour (rarely needs changes)
- `assets/images/` – your photographs
- `assets/icons/` – favicon and logo

## Everyday updates (all in `js/site-data.js`)

**Photographs.** Export photos as WebP, then put them in `assets/images/`.
- Teacher photo: portrait 4:5, about 800×1000 px, under 150 KB.
- Gallery photo: about 800×600 px, under 120 KB. Set `width` and `height` to the real pixel size.
- Hero photo (optional): portrait about 880×1100 px. Set `hero.image` to replace the illustration.
- Free tools: squoosh.app, or `cwebp -q 75 input.jpg -o output.webp`.
- Only publish genuine photographs, and only with permission from the people shown.

**Teachers.** Edit the `teachers` list: `name`, `initials`, `designation`, `photo`, `bio` (one string per paragraph) and `facts`. Set `placeholder: false` once a profile is complete. `photoSide` controls left or right on desktop.

**Courses.** Each category in `programs` has a `courses` array. While it is empty, an enquiry message is shown. To add a course:
```js
courses: [
  { name: "Course name", duration: "3 months", fee: "₹ …", eligibility: "…", note: "optional" }
]
```
Missing fields show "Ask at the centre". Added courses appear automatically in the enquiry form's dropdown.

**Gallery.** Fill `src`, `alt`, `width` and `height` for an item, or add more items. Tiles with an empty `src` show a "Photo coming soon" placeholder.

**Social links.** Paste full `https://` URLs into `social`. Empty ones are hidden everywhere.

**Phones, email and WhatsApp.** Edit `contact`. The floating buttons and the enquiry form use these values. The structured data in `index.html` also lists phones and email, so update it there too.

## Before going live
1. Replace `YOUR-DOMAIN.netlify.app` in `index.html` (canonical, `og:url`, `og:image`), `robots.txt` and `sitemap.xml`.
2. Add a 1200×630 `assets/images/og-image.jpg` for link previews.
3. Do not add accreditation, certificate or placement claims unless they are true and documented.

## Deploy on Netlify
- **Drag and drop:** open app.netlify.com/drop and drop the whole project folder.
- **Git:** push to GitHub, choose "Import from Git" in Netlify, leave the build command empty and set the publish directory to `.`.

## Notes
- Fonts (Fraunces, Manrope) load from Google Fonts without blocking rendering, with system-font fallbacks. To self-host them, download the files and replace the `<link>` tags.
- The enquiry form only opens WhatsApp with a prepared message. Nothing is sent until the visitor presses Send in WhatsApp.
- The Google Maps embed URLs are used exactly as supplied.
