# Blog posts (MDX)

Drop `.mdx` files here. Run `npm run build` to generate pages at `/blog/[slug]/`.

**Archived drafts** live in `archive/` and are **not published**. Move a file back here when ready.

## Frontmatter (required)

```yaml
---
title: "Your post title"
description: "SEO description — 150–160 characters."
slug: your-post-slug
datePublished: "2026-07-10"
dateModified: "2026-07-10"
image: "https://www.letthemcookapp.com/assets/app-hero.jpg"
tags: ["pantry", "cooking"]
---
```

If `slug` is omitted, the filename (without `.mdx`) is used.

## MDX components

Add this import at the top of each `.mdx` file (after frontmatter):

```mdx
import { Callout, BlogCta } from '../../components/mdx-components.mjs';
```

Then use in the post:

```mdx
<Callout type="tip">
  Start with what is already in your fridge.
</Callout>

<BlogCta>Join the waitlist and cook from your pantry first.</BlogCta>
```

## Deploy

Vercel runs `npm run build` before deploy, which regenerates `/blog/` pages, RSS feed, and sitemap entries.
