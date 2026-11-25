# Hero Image Brief — "What I Learned About Wealth After 20 Years in Banking"

- Article slug: `what-i-learned-about-wealth-after-20-years-in-banking`
- Pillar: `wealth-foundations`
- Frontmatter `heroImage`: `/images/articles/wealth-foundations.jpg`
- Frontmatter `ogImage`: (empty in the draft — the dynamic `/api/og` route supplies the 1200×630 image)

## What the image should show

A real photograph of Yumi, the founder — warm, direct, at ease — in a setting that says "twenty years inside a bank, now explaining it plainly": for example, Yumi seated at a simple desk or standing in a calm, uncluttered interior, looking toward the camera, with no product, logo, document or screen visible. The mood should match the article's stance: steady and unhurried, not salesy and not celebratory. The photograph is the visual proof of the byline — the reader is hearing from a former banker, not from an anonymous brand.

## Why this image

- The piece is a first-person opinion column ("In my twenty years…", "That is my view"). A portrait of the author carries the stance in a way a generic finance image cannot: it anchors the "I" in the text.
- The article's argument is that wealth is a boring, reliable system, not a clever product. A calm portrait of Yumi reinforces that — no charts, vaults, coins or skyline in the hero, because the article is about a person and a system, not about money as an object.
- It also keeps the hero consistent with the site's other articles, where the hero is the author's presence, not a decorative illustration.

## Until a real photo is supplied — labelled placeholder frame (mandatory)

No real photograph of Yumi has been supplied for this article yet, so **no photograph is to be used at all** until one is.

- Use the site's labelled placeholder frame for the hero slot (the branded placeholder the article page renders when no real photo is supplied), in the site's brand tokens, with the article title and the author's name shown as text in the frame.
- **Never a stock photo.** No bank interior, no handshake, no coins, no skyline, no smiling model — stock photography is a hard-rule violation on this site.
- **Never an AI-generated face.** No generated portrait of Yumi or of any person, and no AI-generated illustration standing in for a photograph.
- **Never a photograph of anyone else.** Only a real photograph of Yumi may occupy the hero slot.
- The placeholder must be visibly labelled as a placeholder (so nobody mistakes it for a finished hero), and it must carry an `alt` / aria-label describing it as the article hero placeholder, not as a photograph of a person.

## Constraints (from Spec.md and SEO-GEO-STRATEGY.md)

- Real photos of Yumi only; no stock photography; no AI-generated faces.
- No text rendered inside an image that the article does not also state in words (the placeholder's title/author text is the article's own title and author, so it complies; the chart is the separate exception).
- The hero image must have an `alt` / aria-label. The OG image is 1200×630 via the dynamic `/api/og` route while `ogImage` is empty in the frontmatter.
- No product, brand or institution is to be identifiable in the photograph — the article names no bank product and criticises no named product, and the hero must not introduce one visually.
