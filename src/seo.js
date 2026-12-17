import { BLOG_POSTS } from './data/blogPosts.js';

const COVERAGE =
  'Gloucestershire, Winchcombe, Greet, Evesham and the Cotswold villages around them';

function siteUrl() {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/`;
  }
  return '/';
}

const DEFAULT_TITLE =
  'Bamm Groundworks | Groundworks, Excavations & Dig Outs | Cotswolds, Gloucestershire & Evesham';
const DEFAULT_DESCRIPTION =
  `Cotswold groundworks specialists — excavations, dig outs, driveways, foundations, fencing, patios, landscaping and drainage across ${COVERAGE}. Fully insured. Free quotes.`;

const TAB_SEO = {
  home: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  services: {
    title: 'Groundworks Services | Excavations, Dig Outs, Driveways & Foundations | Bamm Groundworks',
    description:
      `Driveways, excavations, dig outs, foundations, fencing, patios, landscaping, drainage, extensions and site clearance across the Cotswolds. ${COVERAGE}.`,
  },
  work: {
    title: 'Our Work | Groundworks Projects in the Cotswolds | Bamm Groundworks',
    description:
      `Before-and-after groundworks, driveways, patios, gardens, extensions, foundations and fencing across ${COVERAGE}.`,
  },
  reviews: {
    title: 'Customer Reviews | Bamm Groundworks Cotswolds',
    description:
      'Five-star groundworks reviews from homeowners across Gloucestershire, Winchcombe, Greet, Evesham and the Cotswolds — driveways, fencing, landscaping and drainage.',
  },
  blog: {
    title: 'Groundworks Blog | Tips for the Cotswolds & Gloucestershire | Bamm Groundworks',
    description:
      `Practical groundworks advice — drainage, driveways, excavations, fencing, patios and foundations for homes across ${COVERAGE}.`,
  },
  visualise: {
    title: 'Garden Visualiser | Preview Paving & Turf in Your Garden | Bamm Groundworks',
    description:
      'Free camera preview — see Raj Green sandstone, Kandla Grey, porcelain, block paving and artificial turf in your garden before you request a quote. Cotswold groundworks.',
  },
  quote: {
    title: 'Request a Quote | Groundworks & Excavations | Bamm Groundworks',
    description:
      `Request a free groundworks quote for driveways, dig outs, excavations, foundations, fencing, patios or landscaping. ${COVERAGE}.`,
  },
};

const SEO_SERVICES = [
  'Groundworks',
  'Excavations',
  'Dig outs',
  'Site clearance',
  'Driveways',
  'Block paving',
  'Resin-bound driveways',
  'Patios and paving',
  'Indian sandstone',
  'Fencing and gates',
  'Landscaping',
  'Garden drainage',
  'Foundations and footings',
  'Concrete dig outs',
  'Extension groundworks',
  'Dropped kerbs',
  'Retaining walls',
  'Porches',
];

function setMeta(name, content, attr = 'name') {
  if (!content) return;
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyPageSeo({ activeTab, blogSlug }) {
  const post = blogSlug ? BLOG_POSTS.find((p) => p.slug === blogSlug) : null;
  const tab = TAB_SEO[activeTab] || TAB_SEO.home;

  const title = post ? `${post.title} | Bamm Groundworks Blog` : tab.title;
  const description = post
    ? `${post.excerpt} Groundworks advice from Bamm Groundworks — ${COVERAGE}.`
    : tab.description;

  document.title = title;
  setMeta('description', description);
  setMeta('og:title', title, 'property');
  setMeta('og:description', description, 'property');
  setMeta('twitter:title', title);
  setMeta('twitter:description', description);
}

export function injectSupplementalStructuredData() {
  const id = 'bamm-supplemental-ld-json';
  if (document.getElementById(id)) return;

  const SITE_URL = siteUrl();
  const payload = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}#website`,
        url: SITE_URL,
        name: 'Bamm Groundworks',
        description: DEFAULT_DESCRIPTION,
        inLanguage: 'en-GB',
        publisher: { '@id': `${SITE_URL}#business` },
      },
      {
        '@type': 'Blog',
        '@id': `${SITE_URL}#blog`,
        name: 'Bamm Groundworks Blog',
        description: 'Groundworks, excavations and landscaping notes for the Cotswolds.',
        blogPost: BLOG_POSTS.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt,
          datePublished: post.date,
          author: { '@type': 'Organization', name: 'Bamm Groundworks' },
          keywords: SEO_SERVICES.slice(0, 8).join(', '),
        })),
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}#services`,
        name: 'Bamm Groundworks services',
        itemListElement: SEO_SERVICES.map((name, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'Service',
            name,
            provider: { '@id': `${SITE_URL}#business` },
            areaServed: 'The Cotswolds, Gloucestershire, Winchcombe, Greet and Evesham',
          },
        })),
      },
    ],
  };

  const script = document.createElement('script');
  script.id = id;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(payload);
  document.head.appendChild(script);
}
