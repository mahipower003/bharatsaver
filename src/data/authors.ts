/**
 * authors.ts — Canonical Author & Editorial Reviewer Registry for BharatSaver
 *
 * Strictly truthful, verifiable E-E-A-T credentials. Never claim unverified third-party
 * certifications (e.g., CFP / SEBI RIA) unless registration numbers are publicly documented.
 */

export interface EditorialPerson {
  id: string;
  name: string;
  role: string;
  profilePath: string;
  linkedInUrl?: string;
  twitterUrl?: string;
  avatarUrl?: string;
  shortBio: string;
  verificationScope: string;
}

export const LEAD_AUTHOR: EditorialPerson = {
  id: 'mahesh-chaube',
  name: 'Mahesh Chaube',
  role: 'Founder & Lead Financial Researcher, BharatSaver',
  profilePath: '/author/mahesh-chaube',
  linkedInUrl: 'https://www.linkedin.com/in/mahi003/',
  twitterUrl: 'https://x.com/mahesh_chaube33',
  avatarUrl: '/images/Mahesh_Chaube.png',
  shortBio:
    'Mahesh Chaube is the founder and lead financial researcher at BharatSaver. He builds transparent, primary-source-verified Indian insurance, retirement, post office, and income-tax calculators grounded directly in official LIC sales brochures, IRDAI circulars, CBDT notifications, and EPFO gazettes.',
  verificationScope:
    'Designs calculator formulas, cross-checks UINs and tabular policy parameters against official LIC/IRDAI product filings, and audits worked financial examples.',
};

export const EDITORIAL_REVIEWER: EditorialPerson = {
  id: 'laveena-vijayi',
  name: 'Laveena Vijayi',
  role: 'Senior Financial Research Analyst — BharatSaver Editorial Team',
  profilePath: '/editorial-policy',
  shortBio:
    'Laveena Vijayi leads secondary statutory and mathematical verification across BharatSaver’s YMYL calculators and guides.',
  verificationScope:
    'Independently audits calculator outputs against manual spreadsheet models, verifies Income-tax Act 2025 / CBIC GST / EPFO / IRDAI statutory effective dates, and checks worked examples for mathematical consistency.',
};
