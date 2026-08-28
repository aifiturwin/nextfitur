import Layout from '@/components/amp/Layout';
import { getPost, getPosts } from '@/lib/api';
import {
  ogImage,
  readingTime,
  sanitizeSlug,
  stripHTML,
  cleanDescription,
  escapeHTML,
} from '@/lib/config';
import { withTOC } from '@/components/PostHtml';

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
        <div className="amp-not-found">
          <h1>Artikel tidak ditemukan</h1>
          <p>Artikel yang kamu cari tidak tersedia.</p>
          <a href="/amp/">← Kembali ke artikel</a>
        </div>
      </Layout>
    );
  }

  const related = (await getPosts())
    .filter(
      (x) =>
        x.slug !== p.slug &&
        x.kategori === p.kategori
    )
    .slice(0, 8);

  const description = cleanDescription(
    stripHTML(p.content).slice(0, 160)
  );

  const toc = withTOC(p.content);

  const relatedHtml = related
    .map(
      (x) =>
        `<li><a href="/amp/${sanitizeSlug(x.slug)}">${escapeHTML(
          x.title
        )}</a></li>`
    )
    .join('');

  const contentHtml = `
    <nav class="amp-breadcrumb" aria-label="Breadcrumb">
      <a href="/amp/">Home</a>
      <span>›</span>
      <span>${escapeHTML(p.kategori)}</span>
    </nav>

    <article class="amp-post">
      <h1>${escapeHTML(p.title)}</h1>

      <p class="amp-reading-time">
        ⏱ ${readingTime(p.content)} min read
      </p>

      <amp-img
        src="${ogImage(p.slug)}"
        width="1200"
        height="630"
        layout="responsive"
        alt="${escapeHTML(p.title)}">
      </amp-img>

      ${
        toc.toc
          ? `<div class="toc">${toc.toc}</div>`
          : ''
      }

      <div class="post-content">
        ${toc.content}
      </div>

      ${
        related.length
          ? `
            <section class="related-posts">
              <h2>Artikel Terkait</h2>
              <ul>${relatedHtml}</ul>
            </section>
          `
          : ''
      }
    </article>
  `;

  return (
    <Layout>
      <div
        dangerouslySetInnerHTML={{
          __html: contentHtml,
        }}
      />
    </Layout>
  );
}
