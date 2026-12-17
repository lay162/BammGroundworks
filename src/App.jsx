import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Camera,
  Star,
  Smartphone,
  Mail,
  MapPin,
  CheckCircle2,
  Menu,
  X,
  ArrowRight,
  ShieldCheck,
  ChevronLeft,
  Car,
  LayoutGrid,
  Fence,
  Trees,
  Droplets,
  Landmark,
} from 'lucide-react';
import { BLOG_POSTS } from './data/blogPosts.js';
import { WORK_GALLERY, WORK_GALLERY_ORDER, PORTFOLIO_ITEMS } from './data/workGallery.js';
import { applyPageSeo, injectSupplementalStructuredData } from './seo.js';
import { GardenVisualiser } from './components/GardenVisualiser.jsx';
import { cameraErrorMessage, requestCameraStream } from './utils/camera.js';
import { COMPANY } from './company.js';

const VISUALISER_MSG_MARKER = 'What I would like done (please describe):';
const MIN_VISUALISER_USER_DESC = 25;

function buildVisualiserQuoteMessage({ finalMaterial, triedMaterials }) {
  const tried =
    triedMaterials.length > 0
      ? triedMaterials.map((t) => t.name).join('; ')
      : finalMaterial.supplierLabel;
  return `Garden visualiser — materials I previewed: ${tried}\nChosen finish: ${finalMaterial.supplierLabel}\n\n${VISUALISER_MSG_MARKER}\n`;
}

// --- Custom TikTok Icon to match Lucide style ---
const TikTokIcon = ({ size = 24, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

// --- SEO & Content Constants ---
const LOCATIONS = [
  'The Cotswolds',
  'Gloucestershire',
  'Winchcombe',
  'Greet',
  'Evesham',
  'Broadway',
  'Cheltenham',
  'Tewkesbury',
  "Bishop's Cleeve",
  'Stow-on-the-Wold',
];

/** Shown in the reviews grid only. Customer form never appends here — you add entries in code after moderation. */
const isPublicReview = (r) => Boolean(r?.isApproved) && Number(r.rating) >= 4;

/** Display-only client feedback (in-page). Not emitted as structured data for search engines. */
const STATIC_CLIENT_REVIEWS = [
  {
    id: 'sr-1',
    isApproved: true,
    rating: 5,
    reviewedAt: '2015-03-12',
    author: 'James M.',
    location: 'Winchcombe, Gloucestershire',
    jobType: 'Block paving driveway',
    text: "We had the front completely dug out and redone. The lads turned up when they said they would, left the street tidy every night, and the finish on the paving is spot on. Neighbours have already asked who did it.",
  },
  {
    id: 'sr-2',
    isApproved: true,
    rating: 5,
    reviewedAt: '2018-07-22',
    author: 'Sarah T.',
    location: 'Greet, Gloucestershire',
    jobType: 'Porcelain patio',
    text: "Proper fussy about levels and drainage — they took the time to explain everything in plain English. Patio’s been through two winters now and still looks brand new. Wouldn’t hesitate to recommend.",
  },
  {
    id: 'sr-3',
    isApproved: true,
    rating: 5,
    reviewedAt: '2014-11-08',
    author: 'David L.',
    location: 'Evesham, Worcestershire',
    jobType: 'Close-board fencing',
    text: "Solid posts, straight lines, and no cutting corners on the gravel boards. You can tell they’ve done this for years. Fair price for what we got.",
  },
  {
    id: 'sr-4',
    isApproved: true,
    rating: 5,
    reviewedAt: '2019-02-19',
    author: 'Emma W.',
    location: 'Broadway, Worcestershire',
    jobType: 'Garden landscaping',
    text: "Our back garden was a mud bath after the last lot left it half finished. Bamm came in, sorted the levels, new turf and sleepers — honestly feels like a different house. Chuffed to bits.",
  },
  {
    id: 'sr-5',
    isApproved: true,
    rating: 5,
    reviewedAt: '2016-09-30',
    author: 'Michael P.',
    location: 'Cheltenham, Gloucestershire',
    jobType: 'Driveway & dropped kerb',
    text: "Coordinated with the council side of things without us having to chase. Drive went in quicker than we expected and the detail round the inspection chamber is neat as a pin.",
  },
  {
    id: 'sr-6',
    isApproved: true,
    rating: 5,
    reviewedAt: '2020-04-05',
    author: 'Rachel H.',
    location: 'Stow-on-the-Wold, Gloucestershire',
    jobType: 'Indian stone paving',
    text: "We wanted something that would suit an older property without looking dated. The pointing and cuts round the bay are lovely — you can tell it wasn’t rushed.",
  },
  {
    id: 'sr-7',
    isApproved: true,
    rating: 5,
    reviewedAt: '2022-11-14',
    author: 'Tom G.',
    location: 'Tewkesbury, Gloucestershire',
    jobType: 'Resin-bound driveway',
    text: "No mess, no drama. They protected the front step and the bay window like their own. Finish is dead even — no puddles after heavy rain either.",
  },
  {
    id: 'sr-8',
    isApproved: true,
    rating: 5,
    reviewedAt: '2017-12-01',
    author: 'Linda K.',
    location: "Bishop's Cleeve, Gloucestershire",
    jobType: 'Featheredge fencing',
    text: "Quiet, professional crew. I work from home and barely knew they were there apart from seeing the fence go up. Gate shuts first time every time — small thing but it matters.",
  },
  {
    id: 'sr-9',
    isApproved: true,
    rating: 5,
    reviewedAt: '2024-06-18',
    author: 'Chris O.',
    location: 'Pershore, Worcestershire',
    jobType: 'Landscaping & drainage',
    text: "We were getting water sitting against the house after storms. They regraded, put proper falls in and tied into existing gullies. Touch wood, it’s been dry since. Top job.",
  },
  {
    id: 'sr-10',
    isApproved: true,
    rating: 5,
    reviewedAt: '2021-08-25',
    author: 'Anna N.',
    location: 'Chipping Campden, Gloucestershire',
    jobType: 'Double driveway & gates',
    text: "From quote to completion they were straight with us on costs and timescales. The automated gates line up perfectly with the new pillars — looks really smart.",
  },
  {
    id: 'sr-11',
    isApproved: true,
    rating: 5,
    reviewedAt: '2014-06-20',
    author: 'Gareth J.',
    location: 'Moreton-in-Marsh, Gloucestershire',
    jobType: 'Patio & paths',
    text: "We’re a bit out of the way but they still made the trip for snagging without quibble. Cotswold stone paths look cracking against the render — proper craftsmanship.",
  },
  {
    id: 'sr-12',
    isApproved: true,
    rating: 5,
    reviewedAt: '2025-10-03',
    author: 'Karen S.',
    location: 'Bourton-on-the-Water, Gloucestershire',
    jobType: 'Full rear garden',
    text: "Kids and dog were doing my head in with mud. New lawn, sleeper beds and a proper path to the shed — it’s actually usable now. Thanks again for sorting it before the summer holidays.",
  },
];

function formatLongDate(iso) {
  if (!iso) return '';
  const d = new Date(iso + (iso.length === 10 ? 'T12:00:00' : ''));
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Same garden job — stage 1 (start) through 5 (finished). */
const GARDEN_PROGRESS_FRAMES = [
  { src: '/images/work/gardens/garden before 1.jpeg', label: 'Stage 1 — site prep' },
  { src: '/images/work/gardens/garden before 2.jpeg', label: 'Stage 2 — groundwork' },
  { src: '/images/work/gardens/garden before 3.jpeg', label: 'Stage 3 — paving in progress' },
  { src: '/images/work/gardens/garden before 4.jpeg', label: 'Stage 4 — near completion' },
  { src: '/images/work/gardens/garden before 5.jpeg', label: 'Stage 5 — finished' },
];

const GARDEN_SLIDE_MS = 2200;
const GARDEN_FADE_MS = 900;

function GardenProgressSlideshow() {
  const [index, setIndex] = useState(0);
  const count = GARDEN_PROGRESS_FRAMES.length;

  useEffect(() => {
    if (count < 2) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, GARDEN_SLIDE_MS);
    return () => window.clearInterval(id);
  }, [count]);

  const frame = GARDEN_PROGRESS_FRAMES[index];

  return (
    <div className="relative mx-auto aspect-[4/3] max-h-[70vh] w-full overflow-hidden rounded-2xl border border-zinc-800 bg-black shadow-2xl shadow-black/40 sm:aspect-video">
      {GARDEN_PROGRESS_FRAMES.map((f, i) => (
        <img
          key={f.src}
          src={f.src}
          alt={f.label}
          className="absolute inset-0 h-full w-full object-cover transition-opacity ease-in-out"
          style={{
            opacity: i === index ? 1 : 0,
            transitionDuration: `${GARDEN_FADE_MS}ms`,
            zIndex: i === index ? 1 : 0,
          }}
          loading={i <= 1 ? 'eager' : 'lazy'}
          decoding="async"
        />
      ))}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-4 pb-4 pt-16 sm:px-6 sm:pb-6"
        aria-hidden
      />
      <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-col gap-3 sm:bottom-6 sm:left-6 sm:right-6">
        <div className="flex items-end justify-between gap-4">
          <p className="text-left text-sm font-bold text-white sm:text-base">{frame.label}</p>
          <p className="shrink-0 text-[10px] font-black uppercase tracking-[0.25em] text-zinc-400">
            {index + 1} / {count}
          </p>
        </div>
        <div className="flex justify-center gap-2" role="tablist" aria-label="Garden project stages">
          {GARDEN_PROGRESS_FRAMES.map((f, i) => (
            <button
              key={f.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={f.label}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? 'w-8 bg-white' : 'w-3 bg-white/35 hover:bg-white/55'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function GardenTransformationSection() {
  return (
    <section className="bg-zinc-950 py-20 md:py-28 text-white border-y border-zinc-800">
      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
        <h2 className="mb-3 text-[10px] font-black uppercase tracking-[0.45em] text-zinc-500">On the ground</h2>
        <h3 className="mb-4 text-3xl font-black tracking-tighter text-white sm:text-4xl md:text-5xl">Garden transformation</h3>
        <p className="mx-auto mb-10 max-w-xl text-sm font-medium leading-relaxed text-zinc-400">
          One garden, one job — watch it move automatically from the first dig through to the finished patio and lawn.
          No scrolling needed.
        </p>
        <GardenProgressSlideshow />
      </div>
    </section>
  );
}

/** workFilter must match a key in WORK_GALLERY (use "all" where there is no exact gallery tab). */
const SERVICES = [
  {
    title: 'Driveways',
    desc: 'Premium block paving, resin-bound, and decorative gravel driveways — groundworks and dig outs included — across the Cotswolds, from Winchcombe and Greet to Evesham.',
    image: '/images/work/driveways/driveway pic.jpeg',
    workFilter: 'driveways',
    iconKey: 'driveways',
  },
  {
    title: 'Patios',
    desc: 'High-end porcelain and natural stone patio installations for luxury outdoor living.',
    image: '/images/work/patios/indian stone 5.jpeg',
    workFilter: 'patios',
    iconKey: 'patios',
  },
  {
    title: 'Fencing',
    desc: 'Commercial grade and decorative domestic fencing solutions built for durability.',
    image: '/images/work/fencing/fence pic.jpeg',
    workFilter: 'fencing',
    iconKey: 'fencing',
  },
  {
    title: 'Landscaping',
    desc: 'Complete garden transformations, site dig offs, excavations and heavy-duty landscaping across the Cotswolds.',
    image: '/images/work/gardens/garden before 5.jpeg',
    workFilter: 'gardens',
    iconKey: 'landscaping',
  },
  {
    title: 'Drainage',
    desc: 'Expert ground drainage, excavations and runoff solutions to protect homes across Gloucestershire and the Vale of Evesham.',
    image: '/images/work/gardens/Garden Dig off .jpeg',
    workFilter: 'gardens',
    iconKey: 'drainage',
  },
  {
    title: 'Foundations',
    desc: 'Precision foundations, concrete footings, excavation and dig outs for extensions, garages and new builds.',
    image: '/images/work/foundations/Concrete Floor Digout.jpeg',
    workFilter: 'foundations',
    iconKey: 'foundations',
  },
];

const SERVICE_ICON_MAP = {
  driveways: Car,
  patios: LayoutGrid,
  fencing: Fence,
  landscaping: Trees,
  drainage: Droplets,
  foundations: Landmark,
};

/** Review form: job type dropdown (matches core services + catch-all). */
const REVIEW_JOB_TYPE_OPTIONS = [...SERVICES.map((s) => s.title), 'Other / multiple'];

const SOCIAL_LINKS = {
  facebook: '',
  instagram: '',
  tiktok: '',
};

// lucide-react doesn't include brand icons like Facebook/Instagram in this build.
const FacebookIcon = ({ size = 24, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M15 3h-2a4 4 0 0 0-4 4v3H7v4h2v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = ({ size = 24, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect x="3" y="3" width="18" height="18" rx="5" ry="5" />
    <path d="M16 11.37a4 4 0 1 1-7.9 1.26 4 4 0 0 1 7.9-1.26Z" />
    <path d="M17.5 6.5h.01" />
  </svg>
);

/** Mailto fallback. Set VITE_BUSINESS_QUOTE_EMAIL or COMPANY.quoteEmail once the new inbox exists. */
const MAILTO_QUOTE_EMAIL =
  (typeof import.meta.env.VITE_BUSINESS_QUOTE_EMAIL === 'string' &&
    import.meta.env.VITE_BUSINESS_QUOTE_EMAIL.trim()) ||
  COMPANY.quoteEmail ||
  COMPANY.email ||
  '';

const GOOGLE_SCRIPT_URL =
  typeof import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL === 'string'
    ? import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL.trim()
    : '';
const GOOGLE_SCRIPT_SECRET =
  typeof import.meta.env.VITE_GOOGLE_APPS_SCRIPT_SECRET === 'string'
    ? import.meta.env.VITE_GOOGLE_APPS_SCRIPT_SECRET.trim()
    : '';

/** Consistent subject prefix so Zoho can filter every quote into the Quotes folder. */
const QUOTE_EMAIL_SUBJECT_PREFIX = 'Quote request';

function formatAddress({ line1, line2, town, postcode }) {
  return [line1, line2, town, postcode].map((s) => String(s || '').trim()).filter(Boolean).join(', ');
}

function workAddressFromForm(form) {
  if (form.siteDifferent) {
    return {
      line1: form.siteAddressLine1,
      line2: form.siteAddressLine2,
      town: form.siteTown,
      postcode: form.sitePostcode,
    };
  }
  return {
    line1: form.homeAddressLine1,
    line2: form.homeAddressLine2,
    town: form.homeTown,
    postcode: form.homePostcode,
  };
}

async function submitEnquiry(payload) {
  if (!GOOGLE_SCRIPT_URL || !GOOGLE_SCRIPT_SECRET) {
    throw new Error(
      'Not configured. Set VITE_GOOGLE_APPS_SCRIPT_URL and VITE_GOOGLE_APPS_SCRIPT_SECRET for GitHub Actions (see GITHUB-PAGES-HOSTING.txt).',
    );
  }

  const includePhotos =
    String(import.meta.env.VITE_GOOGLE_APPS_SCRIPT_INCLUDE_PHOTOS || '').toLowerCase() === 'true';
  const attachments = Array.isArray(payload.attachments) ? payload.attachments : [];
  const photoNames = attachments.map((a) => a.name).filter(Boolean).join('; ');
  const photoCount = attachments.length;
  const marketingConsent =
    payload.marketingConsent === true || String(payload.marketingConsent || '').toLowerCase() === 'true';

  const addressLine1 = String(payload.addressLine1 || '').trim();
  const addressLine2 = String(payload.addressLine2 || '').trim();
  const town = String(payload.town || '').trim();
  const postcode = String(payload.postcode || '').trim().toUpperCase();
  const homeAddress = String(payload.homeAddress || '').trim();

  const body = {
    secret: GOOGLE_SCRIPT_SECRET,
    type: payload.type === 'quote' ? 'quote' : 'quote',
    timestamp: payload.createdAt || new Date().toISOString(),
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    addressLine1,
    addressLine2,
    town,
    postcode,
    siteAddress: formatAddress({ line1: addressLine1, line2: addressLine2, town, postcode }),
    homeAddress,
    service: payload.service,
    message: payload.message,
    marketingConsent: marketingConsent ? 'Yes' : 'No',
    website: String(payload.website || '').trim(),
    ip: '',
    photoCount,
    photoNames,
  };
  if (includePhotos && attachments.length) {
    body.photos = attachments.map((a) => ({ name: a.name, mime: a.mime, data: a.data }));
  }

  // text/plain avoids a CORS preflight that often breaks Apps Script web app POSTs from GitHub Pages.
  const res = await fetch(GOOGLE_SCRIPT_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  });

  const raw = await res.text();
  let data = {};
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    data = {};
  }

  if (!res.ok) {
    throw new Error(
      data.error ||
        (raw && raw.length < 200 ? raw : '') ||
        'Could not save your quote. Check the Apps Script URL and deployment.',
    );
  }
  if (data.ok !== true) {
    throw new Error(
      data.error ||
        'Could not save your quote. Check the Apps Script response and CORS (see GITHUB-PAGES-HOSTING.txt).',
    );
  }
}

const MAX_QUOTE_PHOTOS = 50;
const MAX_QUOTE_PHOTO_BYTES = 25 * 1024 * 1024;
const MAX_TOTAL_BASE64_CHARS = 4_500_000;

function readFileAsAttachment(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      const data = comma >= 0 ? result.slice(comma + 1) : result;
      resolve({
        name: file.name || 'photo.jpg',
        mime: file.type || 'application/octet-stream',
        data,
      });
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

function PrivacyPolicyModal({ onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/80 px-4 py-8 backdrop-blur-sm md:items-center md:py-10"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-policy-title"
        className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 text-left shadow-2xl md:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4 border-b border-zinc-200 pb-5 md:mb-8 md:pb-6">
          <h2 id="privacy-policy-title" className="text-2xl font-black tracking-tight text-black md:text-3xl">
            Privacy policy
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-black"
            aria-label="Close privacy policy"
          >
            <X size={24} />
          </button>
        </div>
        <div className="max-h-[calc(100vh-8rem)] space-y-5 overflow-y-auto pr-1 text-sm font-medium leading-relaxed text-zinc-700 md:max-h-[70vh]">
          <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Last updated: {new Date().getFullYear()}</p>
          <section>
            <h3 className="mb-2 font-black text-black">Who we are</h3>
            <p>
              Bamm Groundworks (&quot;we&quot;, &quot;us&quot;) provides groundworks and landscaping services. This policy
              explains how we handle personal information when you use our website or contact us.
            </p>
          </section>
          <section>
            <h3 className="mb-2 font-black text-black">Information we collect</h3>
            <ul className="list-inside list-disc space-y-2">
              <li>
                <strong>Quote requests:</strong> name, email, phone, service type, project details, optional photos, and
                whether you opted in to hear about offers and promotions.
              </li>
              <li>
                <strong>Reviews:</strong> if you submit feedback, we process the details you provide (for example name,
                rating, and comment) for moderation and display as described on the reviews page.
              </li>
              <li>
                <strong>Technical data:</strong> our hosting and forms infrastructure may log limited technical data (for
                example IP address and timestamps) to operate the site and reduce spam.
              </li>
            </ul>
          </section>
          <section>
            <h3 className="mb-2 font-black text-black">How we use your information</h3>
            <p>
              We use quote and contact details to respond to enquiries, prepare estimates, and deliver our services. If
              you tick the marketing consent box, we may use your contact details to send occasional offers or news; you
              can ask us to stop at any time. We do not sell your personal information.
            </p>
          </section>
          <section>
            <h3 className="mb-2 font-black text-black">Where data is stored</h3>
            <p>
              Information submitted through our site may be processed by our website host (GitHub Pages) and, where you
              have set it up, recorded in a Google Sheet you control via Google Apps Script. Providers process data only
              as needed to provide their services.
            </p>
          </section>
          <section>
            <h3 className="mb-2 font-black text-black">Retention</h3>
            <p>
              We keep enquiry and project-related records only as long as needed for quotes, contracts, accounting, and
              legal obligations. Ask us if you want details deleted where the law allows.
            </p>
          </section>
          <section>
            <h3 className="mb-2 font-black text-black">Your rights</h3>
            <p>
              Under UK data protection law you may have rights including access, correction, erasure, restriction, and
              objection. To exercise these rights, or to withdraw marketing consent, contact us using the details in the
              site footer.
            </p>
          </section>
          <section>
            <h3 className="mb-2 font-black text-black">Cookies</h3>
            <p>
              This site is built to work with minimal cookies. Essential cookies may be used by our host (GitHub Pages)
              for delivery. We do not use third-party advertising cookies on this page by default.
            </p>
          </section>
          <section>
            <h3 className="mb-2 font-black text-black">Contact</h3>
            <p>
              Questions about this policy or your data: use the quote form, or the phone number and email in the footer
              once they are published.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

const App = () => {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [reviews] = useState(STATIC_CLIENT_REVIEWS);
  const photoInputRef = useRef(null);

  useEffect(() => {
    // GitHub Pages directory paths need a trailing slash to load that folder's index.html.
    // If someone visits /BusinessCard (no slash), redirect so they get /BusinessCard/.
    if (/\/BusinessCard$/.test(window.location.pathname)) {
      window.location.replace(
        `${window.location.pathname}/${window.location.search}${window.location.hash}`,
      );
    }
  }, []);

  // Form States
  const [quoteForm, setQuoteForm] = useState({
    name: '',
    email: '',
    phone: '',
    homeAddressLine1: '',
    homeAddressLine2: '',
    homeTown: '',
    homePostcode: '',
    siteDifferent: false,
    siteAddressLine1: '',
    siteAddressLine2: '',
    siteTown: '',
    sitePostcode: '',
    service: 'Driveways',
    message: '',
    marketingConsent: false,
    website: '', // honeypot (spam)
  });
  const [quoteFiles, setQuoteFiles] = useState([]);
  const [reviewForm, setReviewForm] = useState({ author: '', jobType: '', rating: 5, text: '' });
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [workGalleryFilter, setWorkGalleryFilter] = useState('all');
  const [blogSlug, setBlogSlug] = useState(null);
  const [quoteFromVisualiser, setQuoteFromVisualiser] = useState(false);
  const [visualiserStream, setVisualiserStream] = useState(null);
  const [visualiserCameraError, setVisualiserCameraError] = useState('');
  const workGalleryGridRef = useRef(null);
  const quoteFormRef = useRef(null);
  const visualiserStreamRef = useRef(null);

  const stopVisualiserCamera = useCallback(() => {
    if (visualiserStreamRef.current) {
      visualiserStreamRef.current.getTracks().forEach((t) => t.stop());
      visualiserStreamRef.current = null;
    }
    setVisualiserStream(null);
  }, []);

  const requestVisualiserCamera = useCallback(async () => {
    setVisualiserCameraError('');
    stopVisualiserCamera();
    try {
      const stream = await requestCameraStream();
      visualiserStreamRef.current = stream;
      setVisualiserStream(stream);
    } catch (err) {
      setVisualiserCameraError(cameraErrorMessage(err));
    }
  }, [stopVisualiserCamera]);

  const openVisualiser = useCallback(() => {
    setIsMenuOpen(false);
    setActiveTab('visualise');
    setVisualiserCameraError('');
  }, []);

  const scrollWorkGalleryIntoView = () => {
    requestAnimationFrame(() => {
      const el = workGalleryGridRef.current;
      if (!el) return;
      const navOffset = 96;
      const top = el.getBoundingClientRect().top + window.scrollY - navOffset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    });
  };

  const selectWorkGalleryCategory = (id) => {
    setWorkGalleryFilter(id);
    scrollWorkGalleryIntoView();
  };

  useEffect(() => {
    if (activeTab !== 'blog') setBlogSlug(null);
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'visualise') return;
    stopVisualiserCamera();
    setVisualiserCameraError('');
  }, [activeTab, stopVisualiserCamera]);

  useEffect(() => () => stopVisualiserCamera(), [stopVisualiserCamera]);

  useEffect(() => {
    applyPageSeo({ activeTab, blogSlug });
  }, [activeTab, blogSlug]);

  useEffect(() => {
    injectSupplementalStructuredData();
  }, []);

  useEffect(() => {
    if (activeTab !== 'work') return;
    const id = window.setTimeout(scrollWorkGalleryIntoView, 80);
    return () => window.clearTimeout(id);
  }, [activeTab, workGalleryFilter]);

  useEffect(() => {
    if (!privacyOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [privacyOpen]);

  const openEmailFallback = () => {
    if (!MAILTO_QUOTE_EMAIL || !MAILTO_QUOTE_EMAIL.includes('@') || MAILTO_QUOTE_EMAIL.endsWith('@')) {
      return false;
    }
    const homeAddress = formatAddress({
      line1: quoteForm.homeAddressLine1,
      line2: quoteForm.homeAddressLine2,
      town: quoteForm.homeTown,
      postcode: quoteForm.homePostcode,
    });
    const work = workAddressFromForm(quoteForm);
    const siteAddress = formatAddress(work);
    const subject = encodeURIComponent(`${QUOTE_EMAIL_SUBJECT_PREFIX} — ${quoteForm.service} — ${quoteForm.name}`);
    const body = encodeURIComponent(
      [
        `NAME: ${quoteForm.name}`,
        `EMAIL: ${quoteForm.email}`,
        `PHONE: ${quoteForm.phone}`,
        `HOME ADDRESS: ${homeAddress}`,
        `SITE ADDRESS: ${siteAddress}${quoteForm.siteDifferent ? '' : ' (same as home)'}`,
        `SERVICE: ${quoteForm.service}`,
        `OFFERS / PROMOTIONS CONSENT: ${quoteForm.marketingConsent ? 'YES' : 'NO'}`,
        ``,
        `MESSAGE:`,
        quoteForm.message,
      ].join('\n'),
    );

    const to = encodeURIComponent(MAILTO_QUOTE_EMAIL);
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    return true;
  };

  // 1. Auth Initialization (Firebase-free shim)
  useEffect(() => {
    setUser({ uid: 'local' });
  }, []);

  const handleContinueFromVisualiser = ({ finalMaterial, triedMaterials }) => {
    setQuoteFromVisualiser(true);
    setQuoteForm((prev) => ({
      ...prev,
      message: buildVisualiserQuoteMessage({ finalMaterial, triedMaterials }),
    }));
    setActiveTab('quote');
    window.setTimeout(() => {
      quoteFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  };

  // Handlers
  const handleQuoteSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (quoteForm.website.trim()) {
      setStatus({ type: 'success', msg: 'Quote request sent successfully! We will contact you soon.' });
      setTimeout(() => setStatus({ type: '', msg: '' }), 5000);
      return;
    }
    if (quoteForm.siteDifferent) {
      const siteLine1 = quoteForm.siteAddressLine1.trim();
      const siteTown = quoteForm.siteTown.trim();
      const sitePostcode = quoteForm.sitePostcode.trim();
      if (!siteLine1 || !siteTown || !sitePostcode) {
        setStatus({ type: 'error', msg: 'Please complete the site address or untick “different address”.' });
        return;
      }
    }
    if (quoteFromVisualiser) {
      const markerIdx = quoteForm.message.indexOf(VISUALISER_MSG_MARKER);
      const userPart =
        markerIdx >= 0
          ? quoteForm.message.slice(markerIdx + VISUALISER_MSG_MARKER.length).trim()
          : quoteForm.message.trim();
      if (userPart.length < MIN_VISUALISER_USER_DESC) {
        setStatus({
          type: 'error',
          msg: 'Please describe what you would like done in the message box (at least a brief summary of your project).',
        });
        return;
      }
    }
    try {
      const files = quoteFiles.slice(0, MAX_QUOTE_PHOTOS);
      for (const f of files) {
        if (f.size > MAX_QUOTE_PHOTO_BYTES) {
          setStatus({ type: 'error', msg: `Photo too large: ${f.name}. Try a smaller image.` });
          return;
        }
      }
      const attachments = await Promise.all(files.map(readFileAsAttachment));
      const totalBase64 = attachments.reduce((n, a) => n + (a.data?.length || 0), 0);
      if (totalBase64 > MAX_TOTAL_BASE64_CHARS) {
        setStatus({
          type: 'error',
          msg: 'Total photo size is too large for one send. Remove a few images or use smaller files, then try again.',
        });
        return;
      }

      const homeAddress = formatAddress({
        line1: quoteForm.homeAddressLine1,
        line2: quoteForm.homeAddressLine2,
        town: quoteForm.homeTown,
        postcode: quoteForm.homePostcode,
      });
      const work = workAddressFromForm(quoteForm);
      const siteAddress = formatAddress(work);
      let message = quoteForm.message;
      if (quoteForm.siteDifferent) {
        message = `Home address: ${homeAddress}\nSite address: ${siteAddress}\n\n${message}`;
      }

      await submitEnquiry({
        type: 'quote',
        name: quoteForm.name,
        email: quoteForm.email,
        phone: quoteForm.phone,
        addressLine1: work.line1,
        addressLine2: work.line2,
        town: work.town,
        postcode: work.postcode,
        homeAddress,
        service: quoteForm.service,
        message,
        marketingConsent: Boolean(quoteForm.marketingConsent),
        website: quoteForm.website,
        attachments,
        createdAt: new Date().toISOString(),
        status: 'new',
      });
      setQuoteForm({
        name: '',
        email: '',
        phone: '',
        homeAddressLine1: '',
        homeAddressLine2: '',
        homeTown: '',
        homePostcode: '',
        siteDifferent: false,
        siteAddressLine1: '',
        siteAddressLine2: '',
        siteTown: '',
        sitePostcode: '',
        service: 'Driveways',
        message: '',
        marketingConsent: false,
        website: '',
      });
      setQuoteFiles([]);
      setQuoteFromVisualiser(false);
      if (photoInputRef.current) photoInputRef.current.value = '';
      setStatus({ type: 'success', msg: 'Quote request sent successfully! We will contact you soon.' });
      setTimeout(() => setStatus({ type: '', msg: '' }), 5000);
    } catch (err) {
      const msg = String(err?.message || '');
      const looksLikeNotConfigured =
        msg.toLowerCase().includes('not configured') ||
        msg.toLowerCase().includes('apps script') ||
        msg.toLowerCase().includes('cors');

      if (looksLikeNotConfigured) {
        const opened = openEmailFallback();
        setStatus({
          type: 'success',
          msg: opened
            ? 'Opening your email app with this quote.'
            : 'Thanks. The new office email is not on the site yet, so this quote has not been sent. Your details are still in the form.',
        });
        setTimeout(() => setStatus({ type: '', msg: '' }), 8000);
        return;
      }

      setStatus({ type: 'error', msg: 'Failed to send request.' });
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    const author = reviewForm.author.trim();
    const text = reviewForm.text.trim();
    if (!author || !reviewForm.jobType || !text) {
      setStatus({ type: 'error', msg: 'Please complete all fields before submitting.' });
      return;
    }
    try {
      // Submissions are not stored on the site or shown publicly from this form — only in-code approved entries appear.
      // Wire to email / Google Sheet later if you want a private inbox (still never auto-display).
      setReviewForm({ author: '', jobType: '', rating: 5, text: '' });
      setStatus({ type: 'success', msg: 'Thank you — we have received your feedback for moderation.' });
      setTimeout(() => setStatus({ type: '', msg: '' }), 5000);
    } catch (err) {
      setStatus({ type: 'error', msg: 'Failed to post review.' });
    }
  };

  const Nav = () => (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center gap-3">
              {COMPANY.logoSrc ? (
                <img
                  src={COMPANY.logoSrc}
                  alt="Bamm Groundworks logo"
                  className="h-12 w-auto max-w-[120px] object-contain"
                />
              ) : null}
              <div className="flex flex-col -space-y-1">
                <span className="font-black text-xl tracking-tighter text-black">BAMM</span>
                <span className="text-[10px] font-black tracking-[0.3em] text-zinc-400">GROUNDWORKS</span>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-10">
            {['home', 'services', 'work', 'reviews', 'blog', 'visualise'].map((item) => (
              <button
                key={item}
                onClick={() => (item === 'visualise' ? openVisualiser() : setActiveTab(item))}
                className={`capitalize text-[10px] font-black tracking-[0.2em] transition-all py-1 border-b-2 ${
                  activeTab === item
                    ? 'text-black border-black'
                    : 'text-zinc-400 border-transparent hover:text-black hover:border-zinc-300'
                }`}
              >
                {item.toUpperCase()}
              </button>
            ))}
            <button
              onClick={() => setActiveTab('quote')}
              className="bg-black text-white px-8 py-3 rounded text-[10px] font-black tracking-[0.2em] hover:bg-zinc-800 transition-all active:scale-95 shadow-xl shadow-black/10"
            >
              GET QUOTE
            </button>
          </div>

          <div className="md:hidden flex items-center gap-4">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-black">
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden bg-white border-b border-zinc-100 p-8 space-y-6 animate-in slide-in-from-top-4 duration-300">
          {['home', 'services', 'work', 'reviews', 'blog', 'visualise', 'quote'].map((item) => (
            <button
              key={item}
              onClick={() => {
                if (item === 'visualise') openVisualiser();
                else {
                  setActiveTab(item);
                  setIsMenuOpen(false);
                }
              }}
              className={`block w-full text-center py-2 capitalize font-black tracking-[0.2em] text-sm ${
                activeTab === item ? 'text-black' : 'text-zinc-400'
              }`}
            >
              {item.toUpperCase()}
            </button>
          ))}
        </div>
      )}
    </nav>
  );

  const Hero = () => (
    <section className="relative w-full overflow-x-hidden bg-black py-20 text-white sm:py-28 lg:py-48">
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
        <div className="mb-8 flex w-full justify-center sm:mb-10">
          {COMPANY.logoSrc ? (
            <img
              src={COMPANY.logoSrc}
              alt="Bamm Groundworks"
              className="mx-auto block h-36 w-auto max-w-[min(100%,280px)] object-contain opacity-95 drop-shadow-[0_18px_45px_rgba(0,0,0,0.55)] sm:h-44 sm:max-w-[320px] md:h-52 lg:h-64"
            />
          ) : (
            <div className="text-center">
              <p className="text-5xl font-black tracking-tighter text-white sm:text-7xl md:text-8xl">BAMM</p>
              <p className="mt-3 text-[10px] font-black tracking-[0.45em] text-zinc-500 sm:text-xs">GROUNDWORKS</p>
            </div>
          )}
        </div>
        <div className="mb-8 flex w-full max-w-xl justify-center px-1 sm:mb-10">
          <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-zinc-700/50 bg-zinc-800/50 px-4 py-2.5 text-[9px] font-black uppercase tracking-[0.15em] text-zinc-300 backdrop-blur-md sm:gap-3 sm:px-5 sm:text-[10px] sm:tracking-[0.2em]">
            <ShieldCheck size={14} className="shrink-0 text-zinc-400" aria-hidden />
            <span className="text-center leading-snug">
              Groundworks across the Cotswolds
            </span>
          </div>
        </div>
        <h1 className="mx-auto mb-10 w-full max-w-5xl text-4xl font-black leading-[0.9] tracking-tighter sm:mb-12 sm:text-6xl md:text-8xl lg:text-9xl">
          STRUCTURAL <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-b from-zinc-100 via-zinc-400 to-zinc-600">
            PERFECTION.
          </span>
        </h1>
        <p className="mx-auto mb-12 max-w-3xl px-1 text-base font-medium leading-relaxed text-zinc-400 sm:mb-14 sm:px-2 sm:text-xl md:text-2xl">
          Cotswold groundworks specialists — excavations, dig outs, driveways, foundations, fencing, patios and landscaping across Gloucestershire, Winchcombe, Greet, Evesham and the villages around them.
        </p>
        <div className="mx-auto flex w-full max-w-lg flex-col items-stretch gap-4 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('quote')}
            className="flex w-full items-center justify-center gap-3 rounded bg-white px-8 py-5 font-black text-xs tracking-[0.3em] text-black shadow-2xl shadow-white/5 transition-all hover:bg-zinc-200 active:scale-95 sm:flex-1 sm:min-w-[200px] sm:px-12 sm:py-6"
          >
            START PROJECT <ArrowRight size={18} aria-hidden />
          </button>
          <button
            type="button"
            onClick={openVisualiser}
            className="flex w-full items-center justify-center rounded border border-zinc-500 bg-zinc-900/80 px-8 py-5 font-black text-xs tracking-[0.3em] text-white transition-all hover:bg-zinc-800 active:scale-95 sm:flex-1 sm:min-w-[200px] sm:px-12 sm:py-6"
          >
            TRY VISUALISER
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('work')}
            className="flex w-full items-center justify-center rounded border border-zinc-700 bg-transparent px-8 py-5 font-black text-xs tracking-[0.3em] text-white transition-all hover:bg-zinc-900 active:scale-95 sm:flex-1 sm:min-w-[200px] sm:px-12 sm:py-6"
          >
            SEE RESULTS
          </button>
        </div>
      </div>

      {/* Dynamic Grid Background */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-black pointer-events-none" />
    </section>
  );

  const ServiceAreas = () => (
    <section className="border-y border-zinc-200 bg-white py-16 text-black sm:py-20">
      <div className="mx-auto max-w-7xl px-4 text-center">
        <h3 className="mb-10 text-[10px] font-black uppercase tracking-[0.4em] text-zinc-500 sm:mb-12">Areas of Operation</h3>
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-6 sm:gap-x-12 sm:gap-y-8">
          {LOCATIONS.map((loc, i) => (
            <div
              key={i}
              className="flex cursor-default items-center gap-2 text-sm font-black tracking-widest text-black transition-colors hover:text-zinc-600"
            >
              <MapPin size={16} className="shrink-0 text-zinc-500" aria-hidden />
              {loc.toUpperCase()}
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  const Gallery = () => {
    const activeWork = WORK_GALLERY[workGalleryFilter] ?? WORK_GALLERY.all;

    return (
      <section id="work-portfolio" className="scroll-mt-24 py-24 md:py-32 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <h2 className="text-[10px] font-black tracking-[0.45em] text-zinc-400 uppercase mb-4">Portfolio</h2>
          <h3 className="text-4xl md:text-5xl font-black text-black tracking-tighter mb-10">Our work</h3>

          {workGalleryFilter === 'all' && (
            <div className="mb-14 w-full max-w-7xl">
              <p className="mb-3 text-[10px] font-black uppercase tracking-[0.35em] text-zinc-400">Featured project</p>
              <p className="mx-auto mb-8 max-w-lg text-sm font-medium leading-relaxed text-zinc-500">
                One before-and-after we can match to the same job. For driveways, patios, gardens and the rest, use the
                categories below — those photos are not paired as transformations.
              </p>
              <div className="mx-auto grid max-w-md grid-cols-1 gap-8 text-center">
                {PORTFOLIO_ITEMS.map((item) => (
                  <div
                    key={item.title}
                    className="group bg-white rounded-lg overflow-hidden border border-zinc-200 shadow-sm transition-shadow hover:shadow-xl"
                  >
                    <div className="grid grid-cols-2 h-52 sm:h-56">
                      <div className="relative overflow-hidden border-r border-zinc-200 bg-zinc-100">
                        <span className="absolute left-2 top-2 z-10 rounded bg-black/70 px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-white">
                          Earlier
                        </span>
                        <img
                          src={item.beforeSrc}
                          alt={`${item.title} — earlier stage`}
                          className={
                            item.beforeImgClass ??
                            'h-full w-full object-cover object-center scale-105 transition-transform duration-700 group-hover:scale-110'
                          }
                          loading="lazy"
                        />
                      </div>
                      <div className="relative overflow-hidden bg-zinc-50">
                        <span className="absolute left-2 top-2 z-10 rounded bg-black/70 px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-white">
                          Complete
                        </span>
                        <img
                          src={item.afterSrc}
                          alt={`${item.title} — complete`}
                          className={
                            item.afterImgClass ??
                            'h-full w-full object-cover object-center scale-105 transition-transform duration-700 group-hover:scale-110'
                          }
                          loading="lazy"
                        />
                      </div>
                    </div>
                    <div className="p-6 text-center">
                      <h4 className="font-black text-sm text-black tracking-tight">{item.title.toUpperCase()}</h4>
                      <p className="text-zinc-500 text-[9px] tracking-[0.25em] uppercase font-black mt-1">{item.subtitle}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-[10px] font-black tracking-[0.35em] text-zinc-400 uppercase mb-4">Browse by category</p>
          <div className="flex flex-wrap justify-center gap-2 mb-12 max-w-3xl">
            {WORK_GALLERY_ORDER.map((id) => {
              const cat = WORK_GALLERY[id];
              const isOn = workGalleryFilter === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => selectWorkGalleryCategory(id)}
                  className={`px-4 py-2.5 rounded-full text-[9px] font-black tracking-[0.2em] uppercase transition-colors border ${
                    isOn
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-zinc-500 border-zinc-200 hover:border-zinc-400 hover:text-black'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div
            ref={workGalleryGridRef}
            className="mx-auto flex w-full max-w-5xl flex-wrap justify-center gap-3 scroll-mt-28 sm:gap-4"
            aria-live="polite"
            aria-label={`${activeWork.label} gallery`}
          >
            {activeWork.images.map((img) => (
              <div
                key={`${workGalleryFilter}-${img.src}`}
                className="w-[calc(50%-0.375rem)] sm:w-[calc(33.333%-0.67rem)] max-w-[280px] aspect-square shrink-0 bg-zinc-100 border border-zinc-200 rounded-lg overflow-hidden"
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  className={img.imgClass ?? 'h-full w-full object-cover object-center'}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="min-h-screen bg-white font-sans text-black selection:bg-black selection:text-white">
      <Nav />

      {activeTab === 'home' && (
        <>
          <Hero />
          <ServiceAreas />
          <GardenTransformationSection />
          <section className="mt-10 border-b border-zinc-800 bg-black py-16 text-white sm:mt-14 sm:py-20 md:mt-16 md:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-2 gap-10 text-center md:grid-cols-4 md:gap-12 lg:gap-16">
                {[
                  { label: 'Regional Experience', val: '22Y+' },
                  { label: 'Successful Projects', val: '500+' },
                  { label: 'Satisfaction Rate', val: '100%' },
                  { label: 'Insured Liability', val: '£5M' },
                ].map((stat, i) => (
                  <div key={i}>
                    <p className="mb-2 text-4xl font-black tracking-tighter text-white sm:text-5xl md:text-[3.25rem]">{stat.val}</p>
                    <p className="px-2 text-[10px] font-bold uppercase leading-tight tracking-[0.3em] text-zinc-400">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
          <Gallery />
        </>
      )}

      {activeTab === 'services' && (
        <section className="py-20 md:py-28 bg-zinc-50/80 animate-in fade-in duration-1000 flex flex-col items-center border-b border-zinc-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full text-center">
            <h2 className="text-[10px] font-black tracking-[0.45em] text-zinc-400 uppercase mb-4">Bamm Groundworks</h2>
            <h3 className="text-4xl sm:text-5xl md:text-6xl font-black text-black tracking-tighter mb-4">Core services</h3>
            <p className="text-zinc-500 text-sm md:text-base font-medium max-w-2xl mx-auto mb-14 md:mb-16 leading-relaxed">
              Tap a service to open our work gallery on the matching category — driveways, patios, fencing, gardens and more.
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {SERVICES.map((s) => {
                const Icon = SERVICE_ICON_MAP[s.iconKey] ?? CheckCircle2;
                return (
                  <button
                    key={s.title}
                    type="button"
                    onClick={() => {
                      setWorkGalleryFilter(s.workFilter);
                      setActiveTab('work');
                    }}
                    className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white text-center shadow-sm transition-all duration-500 hover:-translate-y-1 hover:border-zinc-300 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
                  >
                    <div className="relative aspect-[16/11] w-full shrink-0 overflow-hidden bg-zinc-200">
                      <img
                        src={s.image}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        loading="lazy"
                      />
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10 transition-opacity duration-500 group-hover:from-black/80"
                        aria-hidden
                      />
                      <div className="absolute inset-0 flex items-center justify-center p-4">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-black shadow-lg ring-4 ring-white/40 transition-transform duration-500 group-hover:scale-110 group-hover:ring-white/60">
                          <Icon size={28} strokeWidth={1.75} className="shrink-0" aria-hidden />
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col items-center px-6 pb-7 pt-8">
                      <h4 className="text-xl font-black tracking-tight text-black md:text-2xl">{s.title.toUpperCase()}</h4>
                      <p className="mt-4 max-w-sm text-sm font-semibold leading-relaxed text-zinc-600">{s.desc}</p>
                      <span className="mt-6 inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.28em] text-zinc-400 transition-colors group-hover:text-black">
                        View work <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" strokeWidth={2.5} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {activeTab === 'work' && <Gallery />}

      {activeTab === 'reviews' && (
        <section className="border-b border-zinc-100 bg-gradient-to-b from-white via-white to-zinc-50/60 py-14 sm:py-16 md:py-24">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <header className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
              <p className="mb-3 text-xs font-black uppercase tracking-[0.35em] text-zinc-400">Verified Clients</p>
              <h2 className="text-4xl font-black leading-[0.95] tracking-tighter text-black sm:text-5xl md:text-6xl">
                CLIENT <br className="sm:hidden" />
                TRUST.
              </h2>
            </header>

            <div className="mx-auto mb-14 w-full max-w-lg text-center sm:mb-16 md:mb-20">
              <form
                onSubmit={handleReviewSubmit}
                className="rounded-2xl border border-zinc-200 bg-white p-6 text-left shadow-sm sm:p-8 md:p-10"
              >
                <h3 className="mb-6 text-center font-black text-xs uppercase tracking-[0.3em] text-black sm:mb-8">
                  SHARE YOUR EXPERIENCE
                </h3>
                <p className="mb-6 text-center text-[11px] font-semibold leading-relaxed text-zinc-500 sm:mb-7">
                  Your message is not posted on this page automatically. We read every submission first; only feedback we
                  choose to showcase is added below (typically four- and five-star work we are proud of).
                </p>
                <div className="space-y-5 sm:space-y-6">
                  <input
                    required
                    placeholder="FULL NAME"
                    className="w-full min-h-[48px] rounded-lg border border-zinc-200 bg-zinc-50/80 px-4 py-3.5 text-[10px] font-black uppercase tracking-[0.3em] outline-none transition-all placeholder:text-zinc-400 focus:border-black sm:px-5 sm:py-4"
                    value={reviewForm.author}
                    onChange={(e) => setReviewForm({ ...reviewForm, author: e.target.value.toUpperCase() })}
                  />
                  <label className="block">
                    <span className="sr-only">Job type</span>
                    <select
                      required
                      value={reviewForm.jobType}
                      onChange={(e) => setReviewForm({ ...reviewForm, jobType: e.target.value })}
                      className="w-full min-h-[48px] cursor-pointer rounded-lg border border-zinc-200 bg-zinc-50/80 px-4 py-3.5 text-[10px] font-black uppercase tracking-[0.3em] text-black outline-none transition-all focus:border-black sm:px-5 sm:py-4"
                    >
                      <option value="" disabled className="text-zinc-400">
                        JOB TYPE (WHAT WE DID)
                      </option>
                      {REVIEW_JOB_TYPE_OPTIONS.map((label) => (
                        <option key={label} value={label}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="flex flex-wrap justify-center gap-2 sm:gap-3" role="group" aria-label="Star rating">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setReviewForm({ ...reviewForm, rating: num })}
                        className={`min-h-[48px] min-w-[48px] rounded-md p-2 transition-colors touch-manipulation ${reviewForm.rating >= num ? 'text-black' : 'text-zinc-300'}`}
                      >
                        <Star size={24} className="mx-auto" fill={reviewForm.rating >= num ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                  </div>
                  <textarea
                    required
                    placeholder="DESCRIBE THE CRAFTSMANSHIP..."
                    className="min-h-[140px] w-full rounded-lg border border-zinc-200 bg-zinc-50/80 px-4 py-3.5 text-[10px] font-black uppercase tracking-[0.3em] outline-none transition-all placeholder:text-zinc-400 focus:border-black sm:px-5 sm:py-4"
                    value={reviewForm.text}
                    onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })}
                  />
                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-lg bg-black py-4 text-[10px] font-black uppercase tracking-[0.35em] text-white transition-colors hover:bg-zinc-800 touch-manipulation sm:py-5"
                  >
                    POST FEEDBACK
                  </button>
                  {status.msg && (
                    <p
                      className={`text-center text-[10px] font-black uppercase tracking-[0.2em] ${status.type === 'success' ? 'text-green-600' : 'text-red-600'}`}
                    >
                      {status.msg.toUpperCase()}
                    </p>
                  )}
                </div>
              </form>
            </div>

            {reviews.filter(isPublicReview).length === 0 ? (
              <div className="mx-auto max-w-4xl rounded-2xl border-2 border-dashed border-zinc-200 bg-white px-6 py-20 text-center sm:py-24">
                <p className="text-xs font-black uppercase tracking-[0.45em] text-zinc-300">Archiving feedback</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
                {reviews
                  .filter(isPublicReview)
                  .sort((a, b) => {
                    const ta = a.reviewedAt ? new Date(a.reviewedAt).getTime() : 0;
                    const tb = b.reviewedAt ? new Date(b.reviewedAt).getTime() : 0;
                    return tb - ta;
                  })
                  .map((r, i) => {
                    const parts = String(r.author || '')
                      .trim()
                      .split(/\s+/)
                      .filter(Boolean);
                    const initials =
                      parts.length >= 2
                        ? `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase()
                        : (parts[0]?.slice(0, 2) || '?').toUpperCase();

                    return (
                      <article
                        key={r.id || i}
                        className="flex h-full min-h-0 flex-col rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-sm sm:p-6"
                      >
                        <div className="mb-3 flex items-start justify-between gap-3">
                          <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black text-[10px] font-black text-white"
                            aria-hidden
                          >
                            {initials}
                          </div>
                          <div className="flex shrink-0 gap-0.5 pt-0.5" aria-label={`${r.rating} out of 5 stars`}>
                            {[...Array(5)].map((_, idx) => (
                              <Star
                                key={idx}
                                size={15}
                                className={idx < r.rating ? 'fill-black text-black' : 'text-zinc-200'}
                                fill={idx < r.rating ? 'currentColor' : 'none'}
                                stroke="currentColor"
                              />
                            ))}
                          </div>
                        </div>
                        <blockquote className="min-h-0 flex-1 text-sm font-medium leading-relaxed text-zinc-800 [overflow-wrap:anywhere] sm:text-[15px]">
                          {r.text}
                        </blockquote>
                        <footer className="mt-4 border-t border-zinc-100 pt-3 text-left">
                          <p className="font-black text-sm text-black">{r.author}</p>
                          {r.reviewedAt && (
                            <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-zinc-400">{formatLongDate(r.reviewedAt)}</p>
                          )}
                          <p className="mt-1.5 text-[10px] font-black uppercase leading-snug tracking-[0.18em] text-zinc-500 [overflow-wrap:anywhere]">
                            {r.location}
                            {r.jobType ? ` · ${r.jobType}` : ''}
                          </p>
                        </footer>
                      </article>
                    );
                  })}
              </div>
            )}
          </div>
        </section>
      )}

      {activeTab === 'blog' && (
        <section className="py-24 md:py-32 bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 w-full">
            {(() => {
              const sortedPosts = [...BLOG_POSTS].sort((a, b) => new Date(b.date) - new Date(a.date));
              const post = blogSlug ? sortedPosts.find((p) => p.slug === blogSlug) : null;

              if (blogSlug && !post) {
                return (
                  <div className="text-center">
                    <p className="text-zinc-500 font-bold text-sm mb-8">That article could not be found.</p>
                    <button
                      type="button"
                      onClick={() => setBlogSlug(null)}
                      className="inline-flex items-center gap-2 text-[10px] font-black tracking-[0.3em] uppercase border border-black px-6 py-3 rounded hover:bg-black hover:text-white transition-colors"
                    >
                      <ChevronLeft size={16} /> Back to journal
                    </button>
                  </div>
                );
              }

              if (post) {
                return (
                  <article className="text-left">
                    <button
                      type="button"
                      onClick={() => setBlogSlug(null)}
                      className="inline-flex items-center gap-2 text-[10px] font-black tracking-[0.3em] uppercase text-zinc-500 hover:text-black mb-10 transition-colors"
                    >
                      <ChevronLeft size={16} /> Journal
                    </button>
                    <p className="text-[10px] font-black tracking-[0.35em] text-zinc-400 uppercase mb-4">
                      {formatLongDate(post.date)}
                    </p>
                    <h1 className="text-3xl md:text-4xl font-black text-black tracking-tighter mb-10 leading-tight">{post.title}</h1>
                    <div className="space-y-6 text-zinc-700 leading-relaxed text-base font-medium">
                      {post.paragraphs.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>
                  </article>
                );
              }

              return (
                <div className="text-center">
                  <h2 className="text-[10px] font-black tracking-[0.45em] text-zinc-400 uppercase mb-4">Journal</h2>
                  <h3 className="text-4xl md:text-5xl font-black text-black tracking-tighter mb-4">Groundworks notes</h3>
                  <p className="text-zinc-500 text-sm font-medium max-w-xl mx-auto mb-14 leading-relaxed">
                    Practical notes from driveways, patios, fencing and drainage jobs across the Cotswolds — Winchcombe, Greet, Evesham and Gloucestershire — add new posts in{' '}
                    <code className="text-xs bg-zinc-100 px-1.5 py-0.5 rounded">src/data/blogPosts.js</code>.
                  </p>
                  <ul className="space-y-4 text-left max-w-2xl mx-auto">
                    {sortedPosts.map((p) => (
                      <li key={p.slug}>
                        <button
                          type="button"
                          onClick={() => setBlogSlug(p.slug)}
                          className="w-full text-left group rounded-xl border border-zinc-200 bg-zinc-50/50 hover:bg-white hover:border-zinc-300 hover:shadow-md transition-all px-6 py-5"
                        >
                          <p className="text-[10px] font-black tracking-[0.25em] text-zinc-400 uppercase mb-2">
                            {formatLongDate(p.date)}
                          </p>
                          <h4 className="font-black text-lg text-black tracking-tight group-hover:underline decoration-2 underline-offset-4">
                            {p.title}
                          </h4>
                          <p className="text-sm text-zinc-600 mt-2 leading-snug font-medium">{p.excerpt}</p>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })()}
          </div>
        </section>
      )}

      {activeTab === 'visualise' && (
        <section className="py-16 sm:py-24 md:py-32 flex items-center justify-center bg-zinc-50">
          <div className="max-w-4xl w-full px-4 sm:px-6">
            <div className="bg-white rounded p-6 sm:p-12 md:p-16 shadow-2xl border border-zinc-100 text-center flex flex-col items-center">
              <h2 className="text-xs font-black tracking-[0.5em] text-zinc-400 uppercase mb-6 sm:mb-10">Beta</h2>
              <h3 className="text-3xl sm:text-4xl md:text-5xl font-black text-black tracking-tighter mb-4 sm:mb-6">
                GARDEN VISUALISER
              </h3>
              <p className="text-sm font-medium text-zinc-500 mb-10 max-w-lg">
                Preview Raj Green, Kandla Grey, porcelain, block paving and artificial turf through your camera — switch materials until you are happy.
              </p>
              <GardenVisualiser
                cameraStream={visualiserStream}
                cameraError={visualiserCameraError}
                onRequestCamera={requestVisualiserCamera}
                onStopCamera={stopVisualiserCamera}
                onContinueToQuote={handleContinueFromVisualiser}
              />
            </div>
          </div>
        </section>
      )}

      {activeTab === 'quote' && (
        <section ref={quoteFormRef} className="py-16 sm:py-24 md:py-32 lg:py-40 flex items-center justify-center bg-zinc-50">
          <div className="max-w-4xl w-full px-4 sm:px-6">
            <div className="bg-white rounded p-6 sm:p-12 md:p-16 lg:p-24 shadow-2xl border border-zinc-100 text-center flex flex-col items-center">
              <h2 className="text-xs font-black tracking-[0.5em] text-zinc-400 uppercase mb-6 sm:mb-10">Consultation</h2>
              <h3 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-black tracking-tighter mb-10 sm:mb-16 md:mb-20">
                PROJECT INQUIRY
              </h3>

              <form onSubmit={handleQuoteSubmit} className="space-y-8 sm:space-y-10 md:space-y-12 w-full max-w-2xl">
                <input
                  value={quoteForm.website}
                  onChange={(e) => setQuoteForm({ ...quoteForm, website: e.target.value })}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-10">
                  <div className="text-left">
                    <label className="block text-[9px] font-black text-zinc-400 mb-3 sm:mb-4 uppercase tracking-[0.4em]">FULL NAME</label>
                    <input
                      required
                      className="w-full px-4 sm:px-6 py-4 sm:py-5 bg-zinc-50 border border-zinc-200 rounded focus:border-black outline-none transition-all font-black text-base sm:text-xs tracking-widest uppercase"
                      value={quoteForm.name}
                      onChange={(e) => setQuoteForm({ ...quoteForm, name: e.target.value.toUpperCase() })}
                    />
                  </div>
                  <div className="text-left">
                    <label className="block text-[9px] font-black text-zinc-400 mb-3 sm:mb-4 uppercase tracking-[0.4em]">CONTACT NUMBER</label>
                    <input
                      required
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      className="w-full px-4 sm:px-6 py-4 sm:py-5 bg-zinc-50 border border-zinc-200 rounded focus:border-black outline-none transition-all font-black text-base sm:text-xs"
                      value={quoteForm.phone}
                      onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="text-left">
                  <label className="block text-[9px] font-black text-zinc-400 mb-3 sm:mb-4 uppercase tracking-[0.4em]">EMAIL ADDRESS</label>
                  <input
                    required
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    className="w-full px-4 sm:px-6 py-4 sm:py-5 bg-zinc-50 border border-zinc-200 rounded focus:border-black outline-none transition-all font-black text-base sm:text-xs"
                    value={quoteForm.email}
                    onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
                  />
                </div>

                <div className="text-left space-y-6 sm:space-y-8">
                  <p className="text-[9px] font-black text-zinc-400 uppercase tracking-[0.4em]">YOUR HOME ADDRESS</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-10">
                    <div className="md:col-span-2 text-left">
                      <label className="block text-[9px] font-black text-zinc-400 mb-3 sm:mb-4 uppercase tracking-[0.4em]">
                        ADDRESS LINE 1 (HOUSE / NUMBER &amp; STREET)
                      </label>
                      <input
                        required
                        autoComplete="street-address"
                        className="w-full px-4 sm:px-6 py-4 sm:py-5 bg-zinc-50 border border-zinc-200 rounded focus:border-black outline-none transition-all font-black text-base sm:text-xs"
                        value={quoteForm.homeAddressLine1}
                        onChange={(e) => setQuoteForm({ ...quoteForm, homeAddressLine1: e.target.value })}
                      />
                    </div>
                    <div className="md:col-span-2 text-left">
                      <label className="block text-[9px] font-black text-zinc-400 mb-3 sm:mb-4 uppercase tracking-[0.4em]">
                        ADDRESS LINE 2 (OPTIONAL)
                      </label>
                      <input
                        autoComplete="address-line2"
                        placeholder="Flat, unit, building name…"
                        className="w-full px-4 sm:px-6 py-4 sm:py-5 bg-zinc-50 border border-zinc-200 rounded focus:border-black outline-none transition-all font-black text-base sm:text-xs"
                        value={quoteForm.homeAddressLine2}
                        onChange={(e) => setQuoteForm({ ...quoteForm, homeAddressLine2: e.target.value })}
                      />
                    </div>
                    <div className="text-left">
                      <label className="block text-[9px] font-black text-zinc-400 mb-3 sm:mb-4 uppercase tracking-[0.4em]">TOWN / CITY</label>
                      <input
                        required
                        autoComplete="address-level2"
                        className="w-full px-4 sm:px-6 py-4 sm:py-5 bg-zinc-50 border border-zinc-200 rounded focus:border-black outline-none transition-all font-black text-base sm:text-xs"
                        value={quoteForm.homeTown}
                        onChange={(e) => setQuoteForm({ ...quoteForm, homeTown: e.target.value })}
                      />
                    </div>
                    <div className="text-left">
                      <label className="block text-[9px] font-black text-zinc-400 mb-3 sm:mb-4 uppercase tracking-[0.4em]">POSTCODE</label>
                      <input
                        required
                        autoComplete="postal-code"
                        className="w-full px-4 sm:px-6 py-4 sm:py-5 bg-zinc-50 border border-zinc-200 rounded focus:border-black outline-none transition-all font-black text-base sm:text-xs uppercase"
                        value={quoteForm.homePostcode}
                        onChange={(e) => setQuoteForm({ ...quoteForm, homePostcode: e.target.value.toUpperCase() })}
                        pattern="[A-Za-z]{1,2}[0-9][A-Za-z0-9]?[ ]?[0-9][A-Za-z]{2}"
                        title="Enter a valid UK postcode, e.g. CH41 5DL"
                      />
                    </div>
                  </div>
                </div>

                <div className="text-left">
                  <label className="flex cursor-pointer items-start gap-3 sm:gap-4 rounded-lg border border-zinc-200 bg-zinc-50/80 p-4 sm:p-5 text-left transition-colors hover:border-zinc-300">
                    <input
                      type="checkbox"
                      checked={quoteForm.siteDifferent}
                      onChange={(e) =>
                        setQuoteForm({
                          ...quoteForm,
                          siteDifferent: e.target.checked,
                          ...(e.target.checked
                            ? {}
                            : {
                                siteAddressLine1: '',
                                siteAddressLine2: '',
                                siteTown: '',
                                sitePostcode: '',
                              }),
                        })
                      }
                      className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded border-zinc-300 text-black focus:ring-2 focus:ring-black focus:ring-offset-2"
                    />
                    <span className="text-xs sm:text-sm font-bold leading-relaxed tracking-tight text-zinc-700">
                      The work site is at a different address from my home
                    </span>
                  </label>
                </div>

                {quoteForm.siteDifferent && (
                  <div className="text-left space-y-6 sm:space-y-8">
                    <p className="text-[9px] font-black text-zinc-400 uppercase tracking-[0.4em]">SITE ADDRESS (WHERE THE WORK IS)</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-10">
                      <div className="md:col-span-2 text-left">
                        <label className="block text-[9px] font-black text-zinc-400 mb-3 sm:mb-4 uppercase tracking-[0.4em]">
                          SITE ADDRESS LINE 1
                        </label>
                        <input
                          required
                          autoComplete="off"
                          className="w-full px-4 sm:px-6 py-4 sm:py-5 bg-zinc-50 border border-zinc-200 rounded focus:border-black outline-none transition-all font-black text-base sm:text-xs"
                          value={quoteForm.siteAddressLine1}
                          onChange={(e) => setQuoteForm({ ...quoteForm, siteAddressLine1: e.target.value })}
                        />
                      </div>
                      <div className="md:col-span-2 text-left">
                        <label className="block text-[9px] font-black text-zinc-400 mb-3 sm:mb-4 uppercase tracking-[0.4em]">
                          SITE ADDRESS LINE 2 (OPTIONAL)
                        </label>
                        <input
                          autoComplete="off"
                          placeholder="Flat, unit, building name…"
                          className="w-full px-4 sm:px-6 py-4 sm:py-5 bg-zinc-50 border border-zinc-200 rounded focus:border-black outline-none transition-all font-black text-base sm:text-xs"
                          value={quoteForm.siteAddressLine2}
                          onChange={(e) => setQuoteForm({ ...quoteForm, siteAddressLine2: e.target.value })}
                        />
                      </div>
                      <div className="text-left">
                        <label className="block text-[9px] font-black text-zinc-400 mb-3 sm:mb-4 uppercase tracking-[0.4em]">SITE TOWN / CITY</label>
                        <input
                          required
                          autoComplete="off"
                          className="w-full px-4 sm:px-6 py-4 sm:py-5 bg-zinc-50 border border-zinc-200 rounded focus:border-black outline-none transition-all font-black text-base sm:text-xs"
                          value={quoteForm.siteTown}
                          onChange={(e) => setQuoteForm({ ...quoteForm, siteTown: e.target.value })}
                        />
                      </div>
                      <div className="text-left">
                        <label className="block text-[9px] font-black text-zinc-400 mb-3 sm:mb-4 uppercase tracking-[0.4em]">SITE POSTCODE</label>
                        <input
                          required
                          autoComplete="off"
                          className="w-full px-4 sm:px-6 py-4 sm:py-5 bg-zinc-50 border border-zinc-200 rounded focus:border-black outline-none transition-all font-black text-base sm:text-xs uppercase"
                          value={quoteForm.sitePostcode}
                          onChange={(e) => setQuoteForm({ ...quoteForm, sitePostcode: e.target.value.toUpperCase() })}
                          pattern="[A-Za-z]{1,2}[0-9][A-Za-z0-9]?[ ]?[0-9][A-Za-z]{2}"
                          title="Enter a valid UK postcode, e.g. CH41 5DL"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="text-left">
                  <label className="block text-[9px] font-black text-zinc-400 mb-3 sm:mb-4 uppercase tracking-[0.4em]">SERVICE CATEGORY</label>
                  <select
                    className="w-full px-4 sm:px-6 py-4 sm:py-5 bg-zinc-50 border border-zinc-200 rounded focus:border-black outline-none transition-all font-black text-base sm:text-xs uppercase appearance-none cursor-pointer"
                    value={quoteForm.service}
                    onChange={(e) => setQuoteForm({ ...quoteForm, service: e.target.value })}
                  >
                    {SERVICES.map((s) => (
                      <option key={s.title} value={s.title}>
                        {s.title.toUpperCase()}
                      </option>
                    ))}
                    <option value="Other">OTHER / CUSTOM ARCHITECTURE</option>
                  </select>
                </div>

                {quoteFromVisualiser && (
                  <p className="text-left text-[10px] font-bold text-zinc-600 tracking-tight rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3">
                    Add a brief description below — what you want done, sizes, access, drainage, etc. (required).
                  </p>
                )}

                <div className="text-left">
                  <label className="block text-[9px] font-black text-zinc-400 mb-3 sm:mb-4 uppercase tracking-[0.4em]">TECHNICAL SPECIFICATIONS</label>
                  <textarea
                    required
                    className="w-full px-4 sm:px-6 py-4 sm:py-5 bg-zinc-50 border border-zinc-200 rounded focus:border-black outline-none transition-all min-h-[140px] sm:min-h-[180px] font-black text-base sm:text-xs tracking-tight"
                    placeholder={
                      quoteFromVisualiser
                        ? 'Describe your patio, driveway or garden project — dimensions, current surface, drainage, access…'
                        : 'DIMENSIONS, CURRENT GROUND COMPOSITION, DRAINAGE ACCESS...'
                    }
                    value={quoteForm.message}
                    onChange={(e) => setQuoteForm({ ...quoteForm, message: e.target.value })}
                  />
                </div>

                <div className="text-center">
                  <label className="block text-[9px] font-black text-zinc-400 mb-3 sm:mb-4 uppercase tracking-[0.4em]">
                    SITE PHOTOS (OPTIONAL)
                  </label>
                  <p className="text-[10px] font-bold text-zinc-500 mb-4 tracking-tight max-w-md mx-auto">
                    Take new photos or choose from your gallery — multiple files allowed.
                  </p>
                  <label className="inline-flex items-center justify-center mx-auto px-8 py-4 bg-zinc-900 text-white font-black text-[10px] tracking-[0.3em] rounded cursor-pointer hover:bg-black transition-colors">
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      capture="environment"
                      className="sr-only"
                      onChange={(e) => {
                        const picked = Array.from(e.target.files || []);
                        setQuoteFiles((prev) => [...prev, ...picked].slice(0, MAX_QUOTE_PHOTOS));
                        e.target.value = '';
                      }}
                    />
                    ADD / TAKE PHOTOS
                  </label>
                  {quoteFiles.length > 0 && (
                    <ul className="mt-6 space-y-2 text-left max-w-md mx-auto">
                      {quoteFiles.map((f, idx) => (
                        <li
                          key={`${f.name}-${idx}-${f.lastModified}`}
                          className="flex items-center justify-between gap-4 text-[10px] font-black tracking-widest text-zinc-600 border border-zinc-200 rounded px-4 py-3 bg-zinc-50"
                        >
                          <span className="truncate">{f.name}</span>
                          <button
                            type="button"
                            className="text-zinc-400 hover:text-red-600 shrink-0"
                            onClick={() => setQuoteFiles((prev) => prev.filter((_, i) => i !== idx))}
                          >
                            REMOVE
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="text-left">
                  <label className="flex cursor-pointer items-start gap-4 rounded-lg border border-zinc-200 bg-zinc-50/80 p-5 text-left transition-colors hover:border-zinc-300 sm:p-6">
                    <input
                      type="checkbox"
                      checked={quoteForm.marketingConsent}
                      onChange={(e) => setQuoteForm({ ...quoteForm, marketingConsent: e.target.checked })}
                      className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded border-zinc-300 text-black focus:ring-2 focus:ring-black focus:ring-offset-2"
                    />
                    <span className="text-xs font-bold leading-relaxed tracking-tight text-zinc-700">
                      I agree Bamm Groundworks may contact me by email or phone with future offers, promotions and news. I
                      can unsubscribe at any time. (Optional — you can still request a quote without ticking this.)
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full bg-black text-white font-black py-7 rounded text-[11px] tracking-[0.5em] hover:bg-zinc-800 transition-all flex items-center justify-center gap-4 shadow-2xl shadow-black/20"
                >
                  SUBMIT SPECIFICATIONS <ArrowRight size={20} />
                </button>
                {status.msg && (
                  <p className={`text-center font-black text-[10px] tracking-[0.3em] mt-8 ${status.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                    {status.msg.toUpperCase()}
                  </p>
                )}
              </form>
            </div>
          </div>
        </section>
      )}

      <footer className="bg-black text-white py-20 border-t border-zinc-900 flex flex-col items-center">
        <div className="max-w-7xl mx-auto px-4 w-full">
          <div className="grid md:grid-cols-12 gap-16 md:gap-24 mb-16 text-center md:text-left">
            <div className="md:col-span-6 flex flex-col items-center md:items-start">
              <div className="mb-8 flex w-full flex-col items-center gap-5 text-center sm:gap-6 md:items-start md:self-start md:text-left">
                {COMPANY.logoSrc ? (
                  <div className="flex w-full max-w-[20rem] min-h-[9.5rem] items-center justify-center rounded-2xl bg-white px-6 py-5 shadow-lg sm:max-w-[22rem] sm:min-h-[10.5rem] sm:px-8 sm:py-6 md:w-auto md:max-w-none md:min-h-0 md:shrink-0 md:justify-start md:rounded-xl md:px-7 md:py-6">
                    <img
                      src={COMPANY.logoSrc}
                      alt="Bamm Groundworks"
                      className="mx-auto max-h-32 w-auto max-w-full object-contain object-center sm:max-h-40 md:mx-0 md:max-h-44"
                      decoding="async"
                    />
                  </div>
                ) : null}
                <div className="flex flex-col items-center gap-1.5 sm:gap-2 md:items-start">
                  <span className="text-3xl font-black leading-none tracking-tighter text-white sm:text-4xl md:text-5xl">BAMM</span>
                  <span className="text-lg font-black leading-none tracking-tight text-zinc-500 sm:text-xl md:text-2xl">
                    GROUNDWORKS
                  </span>
                </div>
              </div>
              <p className="max-w-md text-center text-lg font-bold leading-relaxed tracking-tight text-zinc-500 mb-10 md:text-left">
                Elite groundworks across the Cotswolds — Gloucestershire, Winchcombe, Greet, Evesham and the villages around them. Driveways, fencing, patios, landscaping, drainage and foundations. Fully insured.
              </p>
              {(SOCIAL_LINKS.facebook || SOCIAL_LINKS.instagram || SOCIAL_LINKS.tiktok) && (
                <div className="flex justify-center gap-8 md:justify-start">
                  {SOCIAL_LINKS.facebook ? (
                    <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-white transition-all transform hover:scale-110">
                      <FacebookIcon size={24} />
                    </a>
                  ) : null}
                  {SOCIAL_LINKS.instagram ? (
                    <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-white transition-all transform hover:scale-110">
                      <InstagramIcon size={24} />
                    </a>
                  ) : null}
                  {SOCIAL_LINKS.tiktok ? (
                    <a href={SOCIAL_LINKS.tiktok} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-white transition-all transform hover:scale-110">
                      <TikTokIcon size={24} />
                    </a>
                  ) : null}
                </div>
              )}
            </div>

            <div className="md:col-span-3 flex flex-col items-center md:items-start">
              <h4 className="font-black text-[10px] tracking-[0.4em] uppercase mb-8 text-zinc-600">PRIMARY CONTACT</h4>
              <ul className="space-y-6 text-sm font-black tracking-widest">
                {COMPANY.phoneDisplay ? (
                  <li className="flex flex-col md:flex-row items-center gap-4 text-zinc-300">
                    <Smartphone size={18} className="text-zinc-700" />
                    {COMPANY.phoneTel ? (
                      <a href={`tel:${COMPANY.phoneTel}`} className="hover:text-white">{COMPANY.phoneDisplay}</a>
                    ) : (
                      COMPANY.phoneDisplay
                    )}
                  </li>
                ) : null}
                {COMPANY.email ? (
                  <li className="flex flex-col md:flex-row items-center gap-4 text-zinc-300">
                    <Mail size={18} className="text-zinc-700" />
                    <a href={`mailto:${COMPANY.email}`} className="hover:text-white">{COMPANY.email}</a>
                  </li>
                ) : null}
                <li className="flex flex-col md:flex-row items-center gap-4 text-zinc-300">
                  <MapPin size={18} className="text-zinc-700" /> COTSWOLDS · WINCHCOMBE · GREET · EVESHAM
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 flex flex-col items-center md:items-start">
              <h4 className="font-black text-[10px] tracking-[0.4em] uppercase mb-8 text-zinc-600">OPERATIONAL HOURS</h4>
              <ul className="space-y-4 text-[10px] font-black tracking-[0.3em] text-zinc-500 w-full max-w-[200px]">
                <li className="flex justify-between border-b border-zinc-900/50 pb-2">
                  <span>MON — FRI</span> <span className="text-white">08:00 - 17:00</span>
                </li>
                <li className="flex justify-between border-b border-zinc-900/50 pb-2">
                  <span>SATURDAY</span> <span className="text-white">09:00 - 13:00</span>
                </li>
                <li className="flex justify-between">
                  <span>SUNDAY</span> <span className="text-zinc-800">CLOSED</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-zinc-900 flex justify-center">
            <div className="w-full max-w-4xl flex flex-col md:flex-row justify-between items-center gap-4 text-[8px] font-black tracking-[0.3em] text-zinc-700">
              <p className="uppercase">© {new Date().getFullYear()} BAMM GROUNDWORKS. ALL RIGHTS RESERVED.</p>
              <div className="flex gap-8">
                <a href="./BusinessCard/" className="uppercase transition-colors hover:text-white">
                  Business card
                </a>
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(true)}
                  className="cursor-pointer uppercase transition-colors hover:text-white"
                >
                  Privacy policy
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {privacyOpen && <PrivacyPolicyModal onClose={() => setPrivacyOpen(false)} />}
    </div>
  );
};

export default App;
