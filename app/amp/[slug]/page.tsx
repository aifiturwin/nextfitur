import Layout from '@/components/amp/Layout';
import { getPost, getPosts } from '@/lib/api';
import {
  SITE,
  ogImage,
  readingTime,
  sanitizeSlug,
  stripHTML,
  cleanDescription,
  escapeHTML,
} from '@/lib/config';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  const posts = await getPosts();

  return posts
    .map((p) => ({
      slug: sanitizeSlug(p.slug),
    }))
    .filter((x) => x.slug);
}

export default async function AmpPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = await getPost(slug);

  if (!p) {
    return (
      <Layout>
        <div>Not Found</div>
      </Layout>
    );
  }

  const related = (await getPosts())
    .filter(
      (x) =>
        sanitizeSlug(x.slug) !== slug &&
        x.kategori === p.kategori
    )
    .slice(0, 8);

  const d = cleanDescription(
    stripHTML(p.content).slice(0, 160)
  );

  /*
   * Ubah gambar biasa menjadi amp-img terlebih dahulu,
   * seperti versi AMP lama.
   */
  const ampContent = String(p.content).replace(
    /<img([^>]+?)src="([^"]+)"([^>]*)>/gi,
    `<amp-img src="$2" width="1200" height="630" layout="responsive"></amp-img>`
  );

  /*
   * Generate TOC setelah content menjadi AMP.
   * Hanya H2 yang dimasukkan ke TOC,
   * sama seperti kode AMP lama.
   */
  const tocData = generateTOC(ampContent);

  const rel = related
    .map(
      (x) => `
        <li>
          <a href="/amp/${sanitizeSlug(x.slug)}">
            ${escapeHTML(x.title)}
          </a>
        </li>
      `
    )
    .join('');

  const html = `
    <!doctype html>
    <html amp lang="id">
      <head>
        <meta charset="utf-8">

        <title>${escapeHTML(p.title)}</title>

        <meta
          name="description"
          content="${escapeHTML(d)}"
        >

        <meta
          name="viewport"
          content="width=device-width,minimum-scale=1,initial-scale=1"
        >

        <link
          rel="canonical"
          href="${SITE.domain}/${sanitizeSlug(p.slug)}"
        >

        <script
          async
          src="https://cdn.ampproject.org/v0.js"
        ></script>

        <style amp-custom>
          body {
            margin: 0;
            padding: 24px;
            background: #020617;
            color: #e5e7eb;
            font-family: Arial, sans-serif;
            line-height: 1.8;
          }

          a {
            color: #a78bfa;
          }

          article {
            max-width: 900px;
            margin: 0 auto;
          }

          h1 {
            font-size: 36px;
            line-height: 1.25;
            margin: 16px 0;
          }

          h2 {
            margin-top: 36px;
            line-height: 1.35;
          }

          .meta {
            color: #94a3b8;
            margin: 16px 0 24px;
          }

          .post-content {
            font-size: 18px;
          }

          .post-content img {
            max-width: 100%;
            height: auto;
          }

          .post-content pre {
            overflow-x: auto;
            padding: 16px;
            background: #0f172a;
            border-radius: 12px;
          }

          .post-content code {
            font-family: monospace;
          }

          .toc {
            margin: 24px 0;
            padding: 16px 20px;
            background: #0f172a;
            border: 1px solid #1e293b;
            border-radius: 18px;
          }

          .toc-title {
            cursor: pointer;
            font-weight: 700;
          }

          .toc ul {
            margin: 8px 0;
            padding-left: 20px;
          }

          .toc li {
            margin: 5px 0;
          }

          .related {
            margin-top: 40px;
          }

          .related ul {
            padding-left: 22px;
          }

          .breadcrumb {
            margin-bottom: 20px;
            color: #94a3b8;
          }
        </style>
      </head>

      <body>
        <article>

          <div class="breadcrumb">
            <a href="/amp/">Home</a>
            ›
            ${escapeHTML(p.kategori)}
          </div>

          <h1>
            ${escapeHTML(p.title)}
          </h1>

          <div class="meta">
            ⏱ ${readingTime(p.content)} min read
          </div>

          <amp-img
            src="${ogImage(p.slug)}"
            width="1200"
            height="630"
            layout="responsive"
            alt="${escapeHTML(p.title)}"
          ></amp-img>

          <div class="post-content">

            ${tocData.toc}

            ${tocData.content}

          </div>

          ${
            related.length
              ? `
                <section class="related">
                  <h2>Artikel Terkait</h2>
                  <ul>
                    ${rel}
                  </ul>
                </section>
              `
              : ''
          }

        </article>
      </body>
    </html>
  `;

  return (
    <Layout>
      <div
        dangerouslySetInnerHTML={{
          __html: html,
        }}
      />
    </Layout>
  );
}


/*
 * Generate TOC
 *
 * Hanya mengambil H2.
 * Contoh:
 *
 * <h2>Apa Itu AI?</h2>
 *
 * menjadi:
 *
 * <h2 id="apa-itu-ai">Apa Itu AI?</h2>
 *
 * dan TOC:
 *
 * <a href="#apa-itu-ai">Apa Itu AI?</a>
 */
function generateTOC(html = '') {
  const headings: {
    id: string;
    title: string;
  }[] = [];

  const content = html.replace(
    /<h2>(.*?)<\/h2>/gi,
    (match, title) => {
      const clean = stripHTML(title);
      const id = sanitizeSlug(clean);

      headings.push({
        id,
        title: clean,
      });

      return `<h2 id="${id}">${title}</h2>`;
    }
  );

  if (!headings.length) {
    return {
      toc: '',
      content,
    };
  }

  const toc = `
    <details class="toc">
      <summary class="toc-title">
        <span>📑 Daftar Isi</span>
        <span class="toc-toggle"></span>
      </summary>

      <ul>
        ${headings
          .map(
            (h) => `
              <li>
                <a href="#${h.id}">
                  ${escapeHTML(h.title)}
                </a>
              </li>
            `
          )
          .join('')}
      </ul>
    </details>
  `;

  return {
    toc,
    content,
  };
}
