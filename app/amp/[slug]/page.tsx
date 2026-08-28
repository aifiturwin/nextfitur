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
        <div>Not Found</div>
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

  const d = cleanDescription(
    stripHTML(p.content).slice(0, 160)
  );

  const toc = withTOC(p.content);

  const rel = related
    .map(
      (x) =>
        `<li><a href="/amp/${sanitizeSlug(x.slug)}">${escapeHTML(x.title)}</a></li>`
    )
    .join('');

  const html = `
    <p>
      <a href="/amp/">Home</a> › ${escapeHTML(p.kategori)}
    </p>

    <article>
      <h1>${escapeHTML(p.title)}</h1>

      <amp-img
        src="${ogImage(p.slug)}"
        width="1200"
        height="630"
        layout="responsive"
        alt="${escapeHTML(p.title)}">
      </amp-img>

      <p>⏱ ${readingTime(p.content)} min read</p>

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
            <h2>Artikel Terkait</h2>
            <ul>${rel}</ul>
          `
          : ''
      }
    </article>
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
