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
      (p) =>
        `<a class="card" href="/amp/${sanitizeSlug(p.slug)}"><amp-img src="${ogImage(p.slug)}" width="1200" height="630" layout="responsive" alt="${escapeHTML(p.title)}"></amp-img><h3>${escapeHTML(p.title)}</h3></a>`
    )
    .join('');

  return (
    <Layout>
      <section className="amp-index">
        <h1>{escapeHTML(SITE.name)}</h1>

        <p>
          Tutorial SEO, AI, blogging, dan teknologi modern Indonesia
        </p>

        <div
          className="grid"
          dangerouslySetInnerHTML={{ __html: cards }}
        />
      </section>
    </Layout>
  );
}
