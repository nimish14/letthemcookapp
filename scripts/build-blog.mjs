import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import matter from 'gray-matter';
import { evaluate } from '@mdx-js/mdx';
import * as runtime from 'react/jsx-runtime';
import remarkGfm from 'remark-gfm';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content', 'blog');
const BLOG_OUT = path.join(ROOT, 'blog');
const SITE_URL = 'https://www.letthemcookapp.com';
const SITEMAP_PATH = path.join(ROOT, 'sitemap.xml');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

async function renderMdx(filePath, source) {
  const { default: MDXContent } = await evaluate(
    { path: filePath, value: source },
    {
      ...runtime,
      baseUrl: pathToFileURL(filePath),
      remarkPlugins: [remarkGfm],
      development: false,
    }
  );

  return renderToStaticMarkup(createElement(MDXContent));
}

function postSchema(post) {
  const url = `${SITE_URL}/blog/${post.slug}/`;
  const blogPosting = {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: post.title,
    description: post.description,
    image: post.image,
    datePublished: post.datePublished,
    dateModified: post.dateModified,
    inLanguage: 'en-US',
    isAccessibleForFree: true,
    articleSection: post.section || 'Cooking psychology',
    keywords: post.tags?.join(', '),
    author: {
      '@type': 'Organization',
      name: 'Let Them Cook',
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Let Them Cook',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/assets/ltc-logo.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['.blog-content p', '.blog-content h2'],
    },
  };

  const graph = [blogPosting];

  graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_URL}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: `${SITE_URL}/blog/`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: url,
      },
    ],
  });

  if (post.faqs?.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: post.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function blogPostingSchema(post) {
  return postSchema(post);
}

function blogIndexSchema(posts) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Let Them Cook Blog',
    description: 'Pantry-first cooking tips, food waste reduction, and AI meal planning guides.',
    url: `${SITE_URL}/blog/`,
    publisher: {
      '@type': 'Organization',
      name: 'Let Them Cook',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/assets/ltc-logo.png`,
      },
    },
    blogPost: posts.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      url: `${SITE_URL}/blog/${post.slug}/`,
      datePublished: post.datePublished,
    })),
  };
}

function siteRoot(depth) {
  return '../'.repeat(depth);
}

function assetPath(depth, imageUrl) {
  const root = siteRoot(depth);
  if (!imageUrl) return `${root}assets/app-hero.jpg`;
  if (imageUrl.startsWith('http')) {
    try {
      const pathname = new URL(imageUrl).pathname;
      return `${root}${pathname.replace(/^\//, '')}`;
    } catch {
      return `${root}assets/app-hero.jpg`;
    }
  }
  return `${root}${imageUrl.replace(/^\//, '')}`;
}

function pageShell({ title, description, canonical, schema, body, depth = 1, ogImage, ogType = 'article', keywords, publishedTime, modifiedTime }) {
  const root = siteRoot(depth);
  const schemaJson = JSON.stringify(schema, null, 2);
  const image = ogImage || `${SITE_URL}/assets/app-hero.jpg`;
  const keywordsTag = keywords
    ? `\n  <meta name="keywords" content="${escapeHtml(keywords)}">`
    : '';
  const articleTimes = publishedTime
    ? `\n  <meta property="article:published_time" content="${escapeHtml(publishedTime)}">\n  <meta property="article:modified_time" content="${escapeHtml(modifiedTime || publishedTime)}">`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, minimum-scale=1, user-scalable=no, viewport-fit=cover">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">${keywordsTag}
  <meta name="author" content="Let Them Cook team">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="en" href="${canonical}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonical}">${articleTimes}
  <meta property="og:image" content="${escapeHtml(image)}">
  <meta property="og:site_name" content="Let Them Cook">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(image)}">
  <link rel="icon" href="${root}assets/ltc-logo.png" type="image/png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="alternate" type="application/rss+xml" title="Let Them Cook Blog" href="${SITE_URL}/blog/feed.xml">
  <link rel="stylesheet" href="${root}styles.css">
  <script type="application/ld+json">
${schemaJson}
  </script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <nav class="nav shell" aria-label="Primary navigation">
      <a class="brand" href="${root}" aria-label="Let Them Cook home">
        <img src="${root}assets/ltc-logo.png" alt="" width="32" height="32">
        <span>Let Them Cook</span>
      </a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-panel" aria-label="Open menu">
        <span></span>
      </button>
      <div class="nav__panel" id="nav-panel">
        <a href="${root}#pantry">Pantry</a>
        <a href="${root}#recipes">Recipes</a>
        <a href="${root}#planner">Meal planner</a>
        <a href="${root}blog/" aria-current="page">Blog</a>
        <a href="${root}#faq">FAQ</a>
      </div>
      <a class="nav__cta" href="${root}waitlist/">Join waitlist</a>
    </nav>
  </header>
  ${body}
  <footer class="site-footer">
    <div class="shell">
      <div class="footer-grid">
        <div class="footer-brand">
          <img src="${root}assets/ltc-logo.png" alt="" width="28" height="28">
          <span>Let Them Cook</span>
        </div>
        <div class="footer-col">
          <h3>Guides</h3>
          <a href="${root}blog/">Blog</a>
          <a href="${root}blog/subscribe/">RSS feed</a>
        </div>
        <div class="footer-col">
          <h3>Download</h3>
          <a href="${root}waitlist/">Join waitlist</a>
        </div>
        <div class="footer-col">
          <h3>Legal</h3>
          <a href="${root}privacy-policy/">Privacy</a>
          <a href="${root}terms-and-conditions/">Terms</a>
        </div>
        <div class="footer-col">
          <h3>Contact</h3>
          <a href="mailto:contact@letthemcookapp.com">contact@letthemcookapp.com</a>
        </div>
      </div>
      <p class="footer-copy">&copy; <span id="current-year"></span> Let Them Cook. All rights reserved.</p>
    </div>
  </footer>
  <script src="${root}script.js"></script>
</body>
</html>`;
}

async function loadPosts() {
  const entries = await fs.readdir(CONTENT_DIR);
  const posts = [];

  for (const entry of entries) {
    if (!entry.endsWith('.mdx')) continue;

    const filePath = path.join(CONTENT_DIR, entry);
    const raw = await fs.readFile(filePath, 'utf8');
    const { data, content } = matter(raw);
    const slug = data.slug || entry.replace(/\.mdx$/, '');

    if (!data.title || !data.description) {
      throw new Error(`Missing title or description in ${entry}`);
    }

    const html = await renderMdx(filePath, content);
    const datePublished = data.datePublished || new Date().toISOString().slice(0, 10);
    const dateModified = data.dateModified || datePublished;

    posts.push({
      slug,
      title: data.title,
      seoTitle: data.seoTitle || data.title,
      description: data.description,
      datePublished,
      dateModified,
      image: data.image || `${SITE_URL}/assets/app-hero.jpg`,
      tags: data.tags || [],
      section: data.section || '',
      faqs: data.faqs || [],
      html,
    });
  }

  return posts.sort((a, b) => b.datePublished.localeCompare(a.datePublished));
}

function blogCtaSection(root) {
  return `
  <section class="download download--branded blog-page-cta" aria-labelledby="blog-cta-title">
    <div class="shell download__inner">
      <p class="download__eyebrow">Early access waitlist</p>
      <h2 id="blog-cta-title">Cook from your pantry with AI</h2>
      <p class="download__lead">Join the waitlist and be first to turn what you already have into dinner ideas tonight.</p>
      <a class="btn-pill" href="${root}waitlist/">Join the waitlist</a>
    </div>
  </section>`;
}

async function writePostPage(post) {
  const outDir = path.join(BLOG_OUT, post.slug);
  await fs.mkdir(outDir, { recursive: true });

  const canonical = `${SITE_URL}/blog/${post.slug}/`;
  const root = siteRoot(2);
  const tags = post.tags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join('');

  const body = `
  <main id="main" class="blog-post-page">
    <section class="blog-article-hero blog-article-hero--compact" aria-labelledby="post-title">
      <div class="blog-hero__bg" aria-hidden="true"></div>
      <div class="shell blog-article-hero__row">
        <div class="blog-article-hero__main">
          <p class="blog-breadcrumb"><a href="../">← Blog</a></p>
          <h1 id="post-title">${escapeHtml(post.title)}</h1>
        </div>
        <p class="blog-meta">
          <span>By Let Them Cook team</span>
          <span aria-hidden="true">·</span>
          <time datetime="${post.datePublished}">${formatDate(post.datePublished)}</time>
          ${
            post.dateModified !== post.datePublished
              ? `<span aria-hidden="true">·</span><span>Updated <time datetime="${post.dateModified}">${formatDate(post.dateModified)}</time></span>`
              : ''
          }
          ${post.tags.length ? `<ul class="blog-tags" aria-label="Tags">${tags}</ul>` : ''}
        </p>
      </div>
    </section>
    <section class="section blog-post-body">
      <div class="shell">
        <div class="blog-article-layout">
          <article class="blog-article-panel">
            <div class="blog-content">
              ${post.html}
            </div>
          </article>
          <p class="blog-back"><a href="../">← Back to all posts</a></p>
        </div>
      </div>
    </section>
    ${blogCtaSection(root)}
  </main>`;

  const page = pageShell({
    title: post.seoTitle,
    description: post.description,
    canonical,
    schema: blogPostingSchema(post),
    body,
    depth: 2,
    ogImage: post.image,
    keywords: post.tags?.join(', '),
    publishedTime: post.datePublished,
    modifiedTime: post.dateModified,
  });

  await fs.writeFile(path.join(outDir, 'index.html'), page, 'utf8');
}

async function writeBlogIndex(posts) {
  const postCard = (post, featured = false) => `
        <article class="blog-card blog-card--horizontal${featured ? ' blog-card--featured' : ''}">
          <div class="blog-card__body">
            <h2><a href="${post.slug}/">${escapeHtml(post.title)}</a></h2>
            <p class="blog-card__date"><time datetime="${post.datePublished}">${formatDate(post.datePublished)}</time></p>
          </div>
          <a class="blog-card__link" href="${post.slug}/">Read article →</a>
        </article>`;

  const cards = posts.map((post, index) => postCard(post, index === 0)).join('');

  const body = `
  <main id="main" class="blog-index-page">
    <section class="blog-hero" aria-labelledby="blog-title">
      <div class="blog-hero__bg" aria-hidden="true"></div>
      <div class="shell blog-hero__inner">
        <p class="download__eyebrow">Let Them Cook Blog</p>
        <h1 id="blog-title">Pantry-first cooking &amp; less waste</h1>
        <p class="blog-hero__lead">Practical guides on cooking from what you have, reducing food waste, and planning easier weeknight meals — without the 6pm panic.</p>
        <div class="blog-hero__actions">
          <a class="btn-pill" href="subscribe/">Subscribe via RSS</a>
          <a class="blog-hero__secondary" href="../waitlist/">Join the waitlist</a>
        </div>
      </div>
    </section>
    <section class="section blog-list" aria-label="Blog posts">
      <div class="shell">
        <div class="blog-grid">
          ${cards}
        </div>
      </div>
    </section>
    ${blogCtaSection(siteRoot(1))}
  </main>`;

  const page = pageShell({
    title: 'Blog — Let Them Cook',
    description: 'Pantry-first cooking tips, food waste reduction, and AI meal planning guides from Let Them Cook.',
    canonical: `${SITE_URL}/blog/`,
    schema: blogIndexSchema(posts),
    body,
    depth: 1,
    ogImage: posts[0]?.image || `${SITE_URL}/assets/app-hero.jpg`,
    ogType: 'website',
    keywords: 'pantry cooking, food waste, meal planning, weeknight dinner, AI recipes',
  });

  await fs.writeFile(path.join(BLOG_OUT, 'index.html'), page, 'utf8');
}

async function writeSubscribePage() {
  const feedUrl = `${SITE_URL}/blog/feed.xml`;
  const feedlyUrl = `https://feedly.com/i/subscription/feed/${encodeURIComponent(feedUrl)}`;

  const body = `
  <main id="main" class="blog-subscribe-page">
    <section class="blog-hero" aria-labelledby="subscribe-title">
      <div class="blog-hero__bg" aria-hidden="true"></div>
      <div class="shell blog-hero__inner">
        <p class="blog-breadcrumb"><a href="../">← Blog</a></p>
        <p class="download__eyebrow">Let Them Cook Blog</p>
        <h1 id="subscribe-title">Subscribe via RSS</h1>
        <p class="blog-hero__lead">Get new pantry-first cooking guides in your favourite reader — no inbox clutter.</p>
      </div>
    </section>
    <section class="section">
      <div class="shell">
        <div class="blog-subscribe-panel">
          <p class="blog-subscribe-panel__lead">Choose how you want to follow the blog:</p>
          <div class="blog-subscribe-actions">
            <a class="btn-pill" href="${feedlyUrl}" target="_blank" rel="noopener noreferrer">Subscribe in Feedly</a>
            <button class="btn-pill btn-pill--outline" type="button" id="copy-rss-url" data-rss-url="${feedUrl}">Copy feed URL</button>
          </div>
          <p class="blog-subscribe-url" id="rss-copy-status" role="status" aria-live="polite">
            <span class="blog-subscribe-url__label">Feed URL</span>
            <code>${feedUrl}</code>
          </p>
          <p class="blog-subscribe-help">Paste the URL into any RSS reader (Feedly, Inoreader, NetNewsWire, Apple News, etc.).</p>
        </div>
      </div>
    </section>
    ${blogCtaSection(siteRoot(2))}
  </main>`;

  const page = pageShell({
    title: 'Subscribe via RSS — Let Them Cook Blog',
    description: 'Subscribe to the Let Them Cook blog via RSS. Get pantry-first cooking and meal planning guides in your feed reader.',
    canonical: `${SITE_URL}/blog/subscribe/`,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Subscribe to Let Them Cook Blog',
      url: `${SITE_URL}/blog/subscribe/`,
    },
    body,
    depth: 2,
    ogType: 'website',
  });

  const outDir = path.join(BLOG_OUT, 'subscribe');
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(path.join(outDir, 'index.html'), page, 'utf8');
}

async function writeFeed(posts) {
  const items = posts
    .map(
      (post) => `
    <item>
      <title>${escapeHtml(post.title)}</title>
      <link>${SITE_URL}/blog/${post.slug}/</link>
      <guid isPermaLink="true">${SITE_URL}/blog/${post.slug}/</guid>
      <pubDate>${new Date(post.datePublished).toUTCString()}</pubDate>
      <description>${escapeHtml(post.description)}</description>
    </item>`
    )
    .join('');

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Let Them Cook Blog</title>
    <link>${SITE_URL}/blog/</link>
    <description>Pantry-first cooking tips and food waste guides.</description>
    <language>en-us</language>
    ${items}
  </channel>
</rss>`;

  await fs.writeFile(path.join(BLOG_OUT, 'feed.xml'), feed, 'utf8');
}

async function updateSitemap(posts) {
  let sitemap = await fs.readFile(SITEMAP_PATH, 'utf8');
  // Remove only blog URL entries so non-blog routes after /blog/ are preserved.
  sitemap = sitemap.replace(
    /\s*<url>\s*<loc>https:\/\/www\.letthemcookapp\.com\/blog\/(?:[^<]*)<\/loc>[\s\S]*?<\/url>/g,
    ''
  );

  const blogUrls = [
    `  <url>
    <loc>${SITE_URL}/blog/</loc>
    <lastmod>${posts[0]?.dateModified || new Date().toISOString().slice(0, 10)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`,
    `  <url>
    <loc>${SITE_URL}/blog/subscribe/</loc>
    <lastmod>${posts[0]?.dateModified || new Date().toISOString().slice(0, 10)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>`,
    ...posts.map(
      (post) => `  <url>
    <loc>${SITE_URL}/blog/${post.slug}/</loc>
    <lastmod>${post.dateModified}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`
    ),
  ].join('\n');

  sitemap = sitemap.replace(/\s*<\/urlset>\s*$/, `\n${blogUrls}\n</urlset>\n`);
  await fs.writeFile(SITEMAP_PATH, sitemap, 'utf8');
}

async function main() {
  await fs.rm(BLOG_OUT, { recursive: true, force: true });
  await fs.mkdir(BLOG_OUT, { recursive: true });

  const posts = await loadPosts();
  if (!posts.length) {
    console.warn('No .mdx posts found in content/blog');
    return;
  }

  for (const post of posts) {
    await writePostPage(post);
    console.log(`Built /blog/${post.slug}/`);
  }

  await writeBlogIndex(posts);
  await writeSubscribePage();
  await writeFeed(posts);
  await updateSitemap(posts);

  console.log(`Built /blog/ (${posts.length} posts) + subscribe + feed.xml`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
