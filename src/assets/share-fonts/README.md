# Fonts for the link preview images

`next/og` cannot read WOFF2, so the images drawn by `src/lib/share-image.tsx` use these WOFF copies
of the site's own families. They come unmodified from the `@fontsource/newsreader`,
`@fontsource/inter` and `@fontsource/jetbrains-mono` npm packages, version 5. The `latin-ext` files
carry the Romanian letters ă, ș and ț. They are read on the server only and never sent to a browser.

All three families are under the SIL Open Font License 1.1; the licence texts are in `public/fonts/`.
