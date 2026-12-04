# Hero Brief — How to Optimise S$500,000 Cash in Singapore

**Inputs:** `article.mdx` frontmatter, `public/` image inventory (checked 4 Dec 2026).

---

## What the draft uses

- **heroImage:** `/images/hero-freedom.jpg`
- **ogImage:** `/images/hero-freedom.jpg` (same existing file; the SEO helper falls back to the hero image when `ogImage` is empty, so pointing both at the same verified file is explicit and safe)

**Verified:** `/images/hero-freedom.jpg` exists in the repo at `public/images/hero-freedom.jpg` (tracked in git). No path in the draft was invented.

## Why this image, and what it is not

No article-specific photo of Yumi has been supplied for this article, and the site's rule is real photos of Yumi only — no stock photography, no AI-generated faces. The pillar hero image that the house pattern would suggest (`/images/articles/wealth-optimisation.jpg`) **does not exist** in `public/` in this repo (checked: `public/images/articles/` contains only `financially-independent-without-a-salary.jpg`, `warren-buffett-2010.jpg` and `.gitkeep`; no `wealth-optimisation.jpg`, `wealth-foundations.jpg` or `wealth-preservation.jpg` are tracked). The draft therefore does **not** point at the pillar path, because the task requires the hero image to point at an existing file.

`/images/hero-freedom.jpg` is the site's existing hero image — a real file, already used on the site. It is a stand-in, not a topical photograph for this article: it says "freedom", not "cash optimisation".

## What should happen before publishing

1. **Preferred:** Yumi supplies a real photograph of herself for this article (her originals stand — see MEMORY). The publisher swaps `heroImage`/`ogImage` to the supplied file's path. The image must be a real photo of Yumi; no stock photo and no AI-generated face may be substituted.
2. **Acceptable alternative:** the publisher prefers the house placeholder convention — point `heroImage` at `/images/articles/wealth-optimisation.jpg` and let the template render its branded placeholder (navy/sage gradient + emblem, "photography to be supplied") until a photo exists. This matches what most existing articles do today, but it points at a file that does not exist yet, so it was not used in this draft.
3. **Do not:** use a stock photo of money, coins, banknotes or a Singapore skyline; generate an AI image; or use a photo of anyone other than Yumi.

## Alt text / caption

The template renders the hero with `alt={article.title}`. No caption is needed: the image carries no information the article does not also state in words. No text is rendered inside the image.

## Update — 4 Dec 2026 (user request, after publishing)
- User asked for a different hero image that suits the article, and for the homepage hero to show the woman's full face (aesthetic rule: never crop a head out of frame).
- Article hero swapped to `/images/freedom-lifestyle.jpg` (heroImage + ogImage, in the published file and this draft). It is an existing site asset already used in `components/Journey.tsx` — a woman at ease in a bright home, which suits the article's opening theme ("what the money is for" — the life the cash enables) better than the Marina Bay walk. No new stock/AI image was introduced. In the template's 16/9 crop the woman's head and face sit fully inside the frame (verified by screenshot).
- Homepage hero (`components/Hero.tsx`) keeps `/images/hero-freedom.jpg` but the crop moved from `object-center` to `object-[center_25%]`, so the 4:3 window sits higher on the portrait and her full face is inside the frame (verified by screenshot at 390px and 1280px).
