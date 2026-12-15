# Image and icon assets

## Social share images (`assets/images/`)

| File | Used by | Size | Weight |
|---|---|---|---|
| `og-access.webp` | Password page (`index.html`) | 1200 × 630 | 58 KB |
| `og-internship.webp` | Internship page (`internship-opportunities.html`) | 1200 × 630 | 78 KB |

Rules for every image on these pages: WebP, at most 100 KB, exactly the size of the
space it fills (here the 1200 × 630 share-image size declared in the page tags).
Icons are SVG.

Each image is rendered from the HTML file of the same name in this folder. To change
the wording (for example the deadline), edit the HTML, render it to a temporary PNG
with Chrome, then convert to WebP with ffmpeg (quality 100 keeps both images well
under 100 KB; lower `-quality` only if a new design goes over):

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --hide-scrollbars --window-size=1200,630 --virtual-time-budget=8000 --screenshot="$env:TEMP\og-internship.png" "file:///D:/Adfactor%2014.12.26/design/share-images/og-internship.html"
```

```powershell
ffmpeg -y -i "$env:TEMP\og-internship.png" -c:v libwebp -quality 100 -compression_level 6 -preset picture "D:\Adfactor 14.12.26\assets\images\og-internship.webp"
```

Once the pages are hosted, change the `og:image` and `twitter:image` tags in each page
to the full `https://` address of the image.

## Icons (`assets/icons/`)

24 × 24 line icons in the page style (2px stroke, `currentColor`, so they take the
surrounding text colour): `arrow-right`, `clock`, `document`, `eye`, `eye-off`,
`graduation-cap`, `key`, `location`, `lock`, `upload`. `check-circle` (64 × 64) is the
brand-gradient success mark from the application form.

The pages keep their icons inline, so these files are for reuse in new pages, the CMS,
emails or design tools.
