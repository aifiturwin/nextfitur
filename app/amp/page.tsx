import Layout from '@/components/amp/Layout';
import { getPosts } from '@/lib/api';
import { ogImage, sanitizeSlug, escapeHTML } from '@/lib/config';

export const dynamic = 'force-static';

export default async function AmpPage() {
  const posts = (await getPosts()).slice(0, 12);

  return (
    <Layout>
      <section className="amp-home">
        <h1>Artikel Terbaru</h1>

        <p className="amp-description">
          Tutorial SEO, AI, blogging, dan teknologi modern Indonesia.
        </p>

        <div className="amp-grid">
          {posts.map((post) => {
            const slug = sanitizeSlug(post.slug);

            return (
              <a
                key={post.slug}
                href={`/amp/${slug}`}
                className="amp-card"
              >
                <amp-img
                  src={ogImage(post.slug)}
                  width="1200"
                  height="630"
                  layout="responsive"
                  alt={escapeHTML(post.title)}
                />

                <div className="amp-card-content">
                  <h2>{post.title}</h2>
                </div>
              </a>
            );
          })}
        </div>
      </section>
    </Layout>
  );
}
