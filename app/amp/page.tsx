import Layout from '@/components/amp/Layout';
import { getPosts } from '@/lib/api';
import { SITE, ogImage, sanitizeSlug, escapeHTML } from '@/lib/config';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return [{}];
}

export default async function AmpIndexPage() {
  const posts = (await getPosts()).slice(0, 12);

  const cards = posts
    .map(
      (p) => `
        <a class="card" href="/amp/${sanitizeSlug(p.slug)}">
          <amp-img
            src="${ogImage(p.slug)}"
            width="1200"
            height="630"
            layout="responsive"
            alt="${escapeHTML(p.title)}"
          ></amp-img>
          <h3>${escapeHTML(p.title)}</h3>
        </a>
      `
    )
    .join('');

  const html = `
    <!doctype html>
    <html amp lang="id">
      <head>
        <meta charset="utf-8">
        <title>${escapeHTML(SITE.name)}</title>
        <meta
          name="viewport"
          content="width=device-width,minimum-scale=1,initial-scale=1"
        >

        <script async src="https://cdn.ampproject.org/v0.js"></script>

        <style amp-custom>
          body {
            margin: 0;
            padding: 24px;
            background: #020617;
            color: #e5e7eb;
            font-family: Arial, sans-serif;
          }

          h1 {
            margin: 0 0 8px;
          }

          p {
            margin: 0 0 24px;
            color: #94a3b8;
          }

          .grid {
            display: grid;
            grid-template-columns: repeat(
              auto-fit,
              minmax(240px, 1fr)
            );
            gap: 18px;
          }

          .card {
            display: block;
            overflow: hidden;
            background: #0f172a;
            border: 1px solid #1e293b;
            border-radius: 20px;
            color: #fff;
            text-decoration: none;
          }

          .card amp-img {
            display: block;
          }

          .card h3 {
            margin: 0;
            padding: 16px;
            font-size: 18px;
            line-height: 1.4;
          }
        </style>
      </head>

      <body>
        <h1>${escapeHTML(SITE.name)}</h1>

        <p>
          Tutorial SEO, AI, blogging, dan teknologi modern Indonesia
        </p>

        <div class="grid">
          ${cards}
        </div>
      </body>
    </html>
  `;

  return (
    <Layout>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </Layout>
  );
}
