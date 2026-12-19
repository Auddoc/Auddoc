Auddoc website (static HTML and CSS, one small script for Reading options, no cookies, no tracking)

TO PREVIEW: unzip, then double-click index.html. (Reading options save in the browser; some browsers do not keep them for files opened from disk, which is normal.)

BEFORE IT GOES PUBLIC, replace every highlighted yellow placeholder:
  - [Company legal name and registered number]   (footer, contact page, privacy page)
  - [Hosting provider], [Retention period], [date]  (privacy page)
Then have a solicitor check privacy.html. Search the files for "todo" to find them all.

RULES THE TEXT FOLLOWS (keep them if you edit):
  - No claim of NHS, ISO, MHRA or UKAS approval or compliance.
  - Audio is described as computer-generated, a learning aid, not the controlled document.
  - Typed names are not described as legal signatures.
  - No real customer or patient information anywhere.

HOSTING: GitHub Pages. Upload everything in this folder (including the hidden files .nojekyll and CNAME) to the ROOT of a PUBLIC GitHub repository, then turn on Pages. See docs/31. Do NOT upload the application code to a public repository.
TRY THE DEMO: demo.html uses your browser's built-in voice and sample text only.
Point www.auddoc.net or auddoc.net at the host in Squarespace DNS. Do NOT change the "app" record used by the application.
Squarespace itself will not accept uploaded HTML files; it needs its own site builder.

PAGES: index, how-it-works, laboratories, security, faq, accessibility, contact, privacy, 404, plus sitemap.xml, robots.txt, site.js (Reading options), style.css (light/dark, tints, print).
ALSO REPLACE: the [date] on accessibility.html once you rerun the check.

CHECKED (16 Dec 2026): automated accessibility check (axe, WCAG 2.0 to 2.2 AA tags) found no violations on all 9 pages at desktop and phone width, in light and dark mode, and with each background tint at 130% text size; no sideways scrolling. Reading options persist across pages, reset works, tampered saved values are ignored, no cookies are set, and the panel stays hidden without JavaScript. Not checked: real screen-reader use, other browsers, slow connections.
