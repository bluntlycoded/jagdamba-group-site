# Jagdamba Group of Industries — website

Static site (no framework, served by GitHub Pages) for Jagdamba Group of Industries and its four businesses:
Shri Jagdamba Construction & Co., Shri Jagdamba Rice Mill, Shri Jagdamba Stone Crusher and M/s Kailash Kumar.

## Pages
- `index.html` — home: full-screen cover (rotates through the four businesses), Our numbers (count-up), Who We Are, Our Businesses (vertical photo switcher), Milestones, Vision/Mission, Commitments, How We Work, Sectors (photo cards), Leadership, Gallery, Core Values, Contact directory, Enquiry form
- `logo-options.html` — four logo concepts for the client to choose from (not linked from the site, noindex)
- `construction.html`, `rice-mill.html`, `stone-crusher.html`, `kailash-kumar.html` — one full page per division (overview, scope of work, process diagram, clients, why us, gallery, contacts, enquiry form, other companies)
- `404.html` — "page not found" (GitHub Pages serves it for any missing URL)

Layout ideas for About and the drawn diagrams follow the reference site nrindia.in; all icons and drawings are original inline SVG.

## Shared header, footer and form: edit once, run the build
The header, footer, icon set, common `<head>` tags and the enquiry form live in `partials/`. Each page holds a
generated copy between markers such as `<!-- @include header -->` … `<!-- @end header -->`.

1. Edit the file in `partials/` (never the copy inside a page; it is overwritten).
2. Run `python3 build.py` (Python 3, no packages needed).
3. Commit the updated pages.

To add a page, copy a division page, keep its `@include` markers and add it to `PAGES` in `build.py`.
The site address used for canonical links and the share image is `SITE` in `build.py`; change it if the site moves to its own domain, and update `sitemap.xml` and `robots.txt` too.

## Hindi / English
The हिन्दी button in the header switches every page to Hindi and remembers the choice. Pages are written in
English; `js/i18n.js` holds the Hindi for each visible English string. If you change or add English text,
add the same text (exactly) as a key in `js/i18n.js` with its Hindi, or it will stay English in Hindi mode.

## Still to fill in
- **Milestones:** items with class `ms-item--tbc` in `index.html` show "Year TBC"; fill in the year and text, remove the class.
- **Our numbers:** add more `.num` blocks (years of experience, projects, employees) once supplied; `data-to` is the final number.
- **Sectors:** `sx-fig--tbc` lines are placeholders for a notable project or figure.
- **Cache:** after changing `css/style.css` or `js/*.js`, bump `?v=` in `partials/head.html` / `partials/footer.html` and run the build.
- **Contacts:** phone / email / address per person and division: the `data-phone`, `data-email`, `data-address` attributes on `index.html` and on each division page. `js/main.js` turns filled values into call, WhatsApp and email links.
- **WhatsApp:** `data-wa` on the `wa-btn` link in `partials/footer.html` (country code + digits, e.g. `91XXXXXXXXXX`), then `python3 build.py`.
- **Enquiry form:** create a free access key at web3forms.com using the client's email address, put it in `data-access-key` in `partials/enquiry.html`, then `python3 build.py`. Until then the form validates but tells visitors online enquiries are not active yet.
- **Photos:** `assets/img/` holds compressed stock stand-ins (Unsplash / Pexels licence). Replace with the company's own photos (WebP, about 1200 px wide for sections, 2000 px for heroes). Leadership circles show initials; put an `<img>` inside each `.avatar` when portraits arrive.
- **Logo:** the "J" monogram (`assets/favicon.svg`, header/footer SVG) is a placeholder until the real logo is supplied. `assets/og-image.jpg` is the WhatsApp / social share preview (1200×630).

Add `?intro` to the home page URL to replay the pencil preloader.
