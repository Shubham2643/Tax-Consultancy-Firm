import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSiteContext } from '../context/SiteContext';
import ThemeToggle from './ThemeToggle';
import './Footer.css';

const PRACTICE_AREAS = [
  {
    label: 'Direct Tax & Scrutiny Assessment',
    desc: 'Section 143(3), 148 Reassessment & CIT Appeals',
    badge: 'Direct Tax',
    icon: 'fa-scale-balanced',
    color: 'gold',
    url: '/services',
  },
  {
    label: 'GST Returns & ASMT-10 Notice Defense',
    desc: 'GSTR-9/9C Audit, DRC-01 Defense & ITC Reconciliation',
    badge: 'GST Law',
    icon: 'fa-file-invoice-dollar',
    color: 'emerald',
    url: '/services',
  },
  {
    label: 'Corporate Statutory Audits & Bookkeeping',
    desc: 'Section 44AB Tax Audits & Ind-AS Compliance',
    badge: 'Audits',
    icon: 'fa-calculator',
    color: 'blue',
    url: '/services',
  },
  {
    label: 'Company & Startup SPICe+ Registration',
    desc: 'Pvt Ltd, LLP, DPIIT 80-IAC Tax Exemption & 2 DINs',
    badge: 'SPICe+',
    icon: 'fa-building',
    color: 'purple',
    url: '/services',
  },
  {
    label: 'Virtual CFO & MIS Financial Advisory',
    desc: 'Board Reporting, Cash Runway & Tax Optimization',
    badge: 'CFO Desk',
    icon: 'fa-chart-pie',
    color: 'amber',
    url: '/services',
  },
  {
    label: 'ROC & MCA Secretarial Compliance',
    desc: 'AOC-4, MGT-7, DIR-3 KYC & Share Governance',
    badge: 'Secretarial',
    icon: 'fa-file-contract',
    color: 'rose',
    url: '/services',
  },
];

const INTERNAL_PORTALS = [
  { label: 'Client Portal & Secure Vault', url: '/login', badge: 'Client', icon: 'fa-shield-halved' },
  { label: 'Tax Calculators (FY 2025-26)', url: '/calculators', badge: 'New', icon: 'fa-calculator' },
  { label: 'Statutory Compliance Calendar', url: '/compliance-calendar', icon: 'fa-calendar-check' },
  { label: 'Statutory Retainer Mandates', url: '/pricing', icon: 'fa-handshake' },
  { label: 'Firm Profile & Practice Ethics', url: '/about', icon: 'fa-landmark' },
  { label: 'Tax Careers & Internships', url: '/careers', icon: 'fa-user-graduate' },
];

const OFFICIAL_PORTALS = [
  {
    title: 'Income Tax e-Filing',
    domain: 'incometax.gov.in',
    url: 'https://www.incometax.gov.in',
    icon: 'fa-landmark',
  },
  {
    title: 'GSTN Taxpayer Portal',
    domain: 'gst.gov.in',
    url: 'https://www.gst.gov.in',
    icon: 'fa-file-invoice',
  },
];

const Footer = () => {
  const location = useLocation();
  const suppressPreBanner = location.pathname === '/about' || location.pathname === '/services';
  const { settings, loading } = useSiteContext();
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  if (loading) {
    return (
      <footer className="bento-footer">
        <div className="container" style={{ padding: '40px 24px' }}>
          <div className="skeleton skeleton-card" style={{ height: '380px', borderRadius: '24px' }} />
        </div>
      </footer>
    );
  }

  const phone = settings?.phone || '+91 95109 84735';
  const rawPhone = '+919510984735';
  const email = settings?.email || 'shreechamundaassociates0905@gmail.com';
  const address = (settings?.address && !settings.address.includes('Zaveri') && !settings.address.includes('Kathwada') && !settings.address.includes('Singarva'))
    ? (settings.address.includes('612') ? settings.address : `612, ${settings.address}`)
    : '612, Hill Town Square, MG Road, near Ganesh Opera, Nikol, Ahmedabad, Gujarat - 380049';
  const workingHours = settings?.workingHours || 'Mon - Sat: 10:00 AM - 7:00 PM';
  const socialLinks = settings?.socialLinks || {};
  const currentYear = new Date().getFullYear();

  const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;

  const handleCopyText = async (e, value, setCopied) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard?.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard write unavailable in non-secure context
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const allSocials = [
    { key: 'whatsapp', icon: 'fa-whatsapp', label: 'Direct WhatsApp Desk', href: 'https://wa.me/919510984735' },
    { key: 'instagram', icon: 'fa-instagram', label: 'Official Instagram', href: socialLinks?.instagram || '#' },
    { key: 'facebook', icon: 'fa-facebook-f', label: 'Official Facebook', href: socialLinks?.facebook || '#' },
  ];

  const handleWhatsAppConsult = () => {
    const text = 'Hello Advisory Team, I would like to consult regarding statutory compliance, scrutiny defense & corporate advisory services.';
    window.open(`https://wa.me/919510984735?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <footer className="bento-footer" id="footer-section">
      {/* Top Gold Gradient Trim */}
      <div className="bento-top-line" aria-hidden="true" />

      {/* 1. Pre-Footer Action Gateway */}
      {!suppressPreBanner && (
        <div className="bento-pre-banner-wrapper">
          <div className="container">
            <div className="bento-pre-banner">
              <div className="bento-pre-left">
                <div className="bento-pre-icon">
                  <i className="fas fa-shield-halved" aria-hidden="true" />
                </div>
                <div className="bento-pre-text">
                  <div className="bento-live-badge">
                    <span className="live-pulse-dot" aria-hidden="true" />
                    <span>STATUTORY ADVISORY DESK &bull; RAPID SCRUTINY DISPATCH</span>
                  </div>
                  <h3 className="bento-pre-heading">
                    Facing a Scrutiny Notice or Preparing for Year-End&nbsp;Filings?
                  </h3>
                  <p className="bento-pre-lead">
                    Direct, confidential consultation with Senior Tax Advisors. Immediate protection against penalties, interest, and statutory deadlines.
                  </p>
                </div>
              </div>

              <div className="bento-pre-actions">
                <Link to="/contact" className="btn-bento-consult">
                  <i className="fas fa-calendar-check" aria-hidden="true" />
                  <span>Book Review</span>
                  <i className="fas fa-arrow-right btn-bento-arrow" aria-hidden="true" />
                </Link>
                <button type="button" className="btn-bento-wa" onClick={handleWhatsAppConsult}>
                  <i className="fab fa-whatsapp" aria-hidden="true" />
                  <span>WhatsApp Desk</span>
                </button>
                <a href={`tel:${rawPhone}`} className="btn-bento-call">
                  <i className="fas fa-phone" aria-hidden="true" />
                  <span>{phone}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Main Swiss-FinTech Bento Grid */}
      <div className="bento-main-section">
        <div className="container">
          {/* Row 1: Brand Anchor + Direct Advisory Desk + Chambers & Vector Location Map */}
          <div className="bento-grid-row bento-row-top">
            {/* Card 1: Brand & Charter */}
            <div className="bento-card bento-card-brand">
              <div className="bento-card-header">
                <span className="bento-pill-tag">
                  <i className="fas fa-shield-halved" aria-hidden="true" />
                  <span>Corporate Tax &amp; Advisory Practice</span>
                </span>
                <span className="bento-accent-dot" aria-hidden="true" />
              </div>

              <div className="brand-split-body">
                <div className="brand-identity-pane">
                  <Link to="/" className="bento-brand-hero" aria-label="Shree Chamunda Associates Home">
                    <div className="bento-logo-badge">
                      <img
                        src="/assets/logo_circle_full.png?v=8"
                        alt="Shree Chamunda Associates Logo"
                        className="bento-logo-img"
                      />
                      <span className="bento-logo-halo" aria-hidden="true" />
                    </div>
                    <div className="bento-brand-typography">
                      <span className="bento-firm-title">SHREE CHAMUNDA ASSOCIATES</span>
                      <div className="bento-firm-tagline">
                        <span className="tag-part">TAX</span>
                        <span className="tag-sep" aria-hidden="true">&bull;</span>
                        <span className="tag-part">AUDIT</span>
                        <span className="tag-sep" aria-hidden="true">&bull;</span>
                        <span className="tag-part">ADVISORY</span>
                      </div>
                    </div>
                  </Link>

                  <p className="bento-brand-manifesto">
                    Premier Corporate Tax &amp; Regulatory Advisory practice delivering precision direct taxation, GST scrutiny defense, statutory ROC filings, and audit assurance under senior compliance ethics.
                  </p>
                </div>

                <div className="brand-trust-pane">
                  <div className="bento-credentials-cluster">
                    <div className="bento-credential-item item-statutory">
                      <i className="fas fa-circle-check" aria-hidden="true" />
                      <span>Statutory Compliance Practice</span>
                    </div>
                    <div className="bento-credential-item item-security">
                      <i className="fas fa-lock" aria-hidden="true" />
                      <span>Encrypted Vault Custody</span>
                    </div>
                  </div>

                  <div className="brand-charter-strip" aria-label="Practice Scope">
                    <div className="brand-charter-cell">
                      <span className="charter-kicker">Bench &amp; Practice</span>
                      <span className="charter-val">Direct Tax, GST &amp; ROC</span>
                    </div>
                    <div className="brand-charter-divider" aria-hidden="true" />
                    <div className="brand-charter-cell">
                      <span className="charter-kicker">Books Standard</span>
                      <span className="charter-val">Sec. 128 Audit-Ready</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bento-social-row">
                <span className="bento-social-label">Official Channels</span>
                <div className="bento-social-icons">
                  {allSocials.map(({ key, icon, label, href }) => (
                    <a
                      key={key}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className={`bento-social-btn social-${key}`}
                      title={label}
                    >
                      <i className={`fa-brands ${icon}`} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Card 2: Direct Advisory Desk */}
            <div className="bento-card bento-card-advisory">
              <div className="bento-card-header">
                <span className="bento-pill-tag">
                  <i className="fas fa-headset" aria-hidden="true" />
                  <span>Direct Advisory Desk</span>
                </span>
                <span className="bento-status-live">
                  <span className="status-ping" aria-hidden="true" />
                  <span>Active</span>
                </span>
              </div>

              <div className="bento-advisory-items">
                {/* Phone Hotline */}
                <a href={`tel:${rawPhone}`} className="bento-advisory-row bento-advisory-link" title="Call Direct Advisory Helpline">
                  <div className="bento-row-icon icon-phone">
                    <i className="fas fa-phone-volume" aria-hidden="true" />
                  </div>
                  <div className="bento-row-details">
                    <span className="bento-row-kicker">DIRECT ADVISORY HELPLINE</span>
                    <span className="bento-row-val">{phone}</span>
                    <span className="bento-row-sub">Tap to Call &bull; Partner Escalation</span>
                  </div>
                  <span className="bento-action-arrow">
                    <i className="fas fa-chevron-right" aria-hidden="true" />
                  </span>
                </a>

                {/* Email Inbox with Top-Right Copy Action (zero email truncation) */}
                <div className="bento-advisory-row bento-inbox-row">
                  <div className="bento-row-icon icon-email">
                    <i className="fas fa-envelope-open-text" aria-hidden="true" />
                  </div>
                  <div className="bento-row-details">
                    <div className="bento-inbox-top">
                      <span className="bento-row-kicker">ADVISORY INBOX</span>
                      <div className="bento-copy-wrap">
                        <button
                          type="button"
                          className={`btn-bento-copy-pill ${copiedEmail ? 'copied' : ''}`}
                          onClick={(e) => handleCopyText(e, email, setCopiedEmail)}
                          title="Copy Email Address"
                          aria-label="Copy Email Address"
                        >
                          <i className={copiedEmail ? 'fas fa-check' : 'fas fa-copy'} aria-hidden="true" />
                          <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                        </button>
                        {copiedEmail && <span className="bento-copy-tooltip">Email Copied!</span>}
                      </div>
                    </div>
                    <a href={`mailto:${email}`} className="bento-row-val bento-email-val" title={`Email ${email}`}>
                      {email.includes('@') ? (
                        <>
                          {email.split('@')[0]}
                          <wbr />@{email.split('@').slice(1).join('@')}
                        </>
                      ) : (
                        email
                      )}
                    </a>
                    <span className="bento-row-sub">Confidential Statutory Inquiries</span>
                  </div>
                </div>

                {/* Practice Hours */}
                <div className="bento-advisory-row bento-hours-row">
                  <div className="bento-row-icon icon-clock">
                    <i className="fas fa-clock" aria-hidden="true" />
                  </div>
                  <div className="bento-row-details">
                    <span className="bento-row-kicker">PRACTICE HOURS</span>
                    <span className="bento-row-val">{workingHours}</span>
                    <span className="bento-row-sub">Sun: Urgent Partner Review (Prior Appt.)</span>
                  </div>
                </div>
              </div>

              <button type="button" className="bento-wa-consult-btn" onClick={handleWhatsAppConsult}>
                <i className="fab fa-whatsapp" aria-hidden="true" />
                <span>Direct WhatsApp Consultation</span>
              </button>
            </div>

            {/* Card 3: Ahmedabad Chambers & Custom Vector Street Map */}
            <div className="bento-card bento-card-chambers">
              <div className="bento-card-header">
                <span className="bento-pill-tag">
                  <i className="fas fa-landmark" aria-hidden="true" />
                  <span>Registered Chambers</span>
                </span>
                <span className="bento-region-badge">Nikol &bull; Ahmedabad</span>
              </div>

              <div className="bento-chambers-address">
                <strong className="chambers-building">612, Hill Town Square</strong>
                <p className="chambers-street">
                  MG Road, Near Ganesh Opera, Nikol,<br />
                  Ahmedabad, Gujarat &ndash; 380049
                </p>
              </div>

              {/* Architectural Vector Location Map (zero third-party embed blanks) */}
              <a
                href={mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="chambers-vector-map"
                aria-label="Open Shree Chamunda Associates chambers on Google Maps"
              >
                <svg className="chambers-map-svg" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                  <defs>
                    <pattern id="footerGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.16" />
                    </pattern>
                    <radialGradient id="footerPinGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <rect width="320" height="120" fill="url(#footerGrid)" />
                  {/* Corridor Roads */}
                  <path d="M -10 86 Q 90 74, 165 56 T 335 32" fill="none" stroke="currentColor" strokeWidth="3.5" opacity="0.22" />
                  <path d="M -10 86 Q 90 74, 165 56 T 335 32" fill="none" stroke="#d4af37" strokeWidth="1" strokeDasharray="4 4" opacity="0.55" />
                  <path d="M 110 -5 L 188 125" fill="none" stroke="currentColor" strokeWidth="2.2" opacity="0.18" />
                  <path d="M 235 0 L 210 125" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.14" />
                  {/* Chambers Reticle */}
                  <circle cx="165" cy="56" r="28" fill="url(#footerPinGlow)" />
                  <circle cx="165" cy="56" r="14" fill="none" stroke="#d4af37" strokeWidth="1" opacity="0.5" />
                  <circle cx="165" cy="56" r="5" fill="#fbbf24" />
                </svg>

                <span className="map-coords-chip">23.0469&deg; N &bull; 72.6621&deg; E</span>
                <span className="bento-map-pill">
                  <span>Open Maps</span>
                  <i className="fas fa-arrow-up-right-from-square" aria-hidden="true" />
                </span>
                <span className="map-corridor-caption">
                  <span className="corridor-dot" aria-hidden="true" />
                  <span>MG Road Corridor &bull; Near Ganesh Opera</span>
                </span>
              </a>

              <div className="bento-chambers-buttons">
                <a
                  href={mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-bento-directions"
                >
                  <i className="fas fa-location-arrow" aria-hidden="true" />
                  <span>Get Directions</span>
                </a>
                <div className="bento-copy-wrap bento-copy-wrap-addr">
                  <button
                    type="button"
                    className={`btn-bento-address-copy ${copiedAddress ? 'copied' : ''}`}
                    onClick={(e) => handleCopyText(e, address, setCopiedAddress)}
                  >
                    <i className={copiedAddress ? 'fas fa-check' : 'fas fa-copy'} aria-hidden="true" />
                    <span>{copiedAddress ? 'Copied' : 'Copy'}</span>
                  </button>
                  {copiedAddress && <span className="bento-copy-tooltip">Address Copied!</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Practice Disciplines + Portals & Knowledge */}
          <div className="bento-grid-row bento-row-bottom">
            {/* Card 4: Practice Disciplines */}
            <div className="bento-card bento-card-disciplines">
              <div className="bento-card-header">
                <div className="bento-title-group">
                  <span className="bento-gold-indicator" aria-hidden="true" />
                  <h4 className="bento-section-title">Practice Disciplines</h4>
                </div>
                <span className="bento-card-sublabel">Statutory Advisory</span>
              </div>

              <div className="bento-disciplines-list">
                {PRACTICE_AREAS.map((item, idx) => (
                  <Link key={idx} to={item.url} className="bento-discipline-row">
                    <div className="discipline-row-left">
                      <div className={`discipline-icon-box icon-${item.color}`}>
                        <i className={`fas ${item.icon}`} aria-hidden="true" />
                      </div>
                      <div className="discipline-row-text">
                        <strong className="discipline-row-title">{item.label}</strong>
                        <span className="discipline-row-desc">{item.desc}</span>
                      </div>
                    </div>
                    <div className="discipline-row-right">
                      <span className={`discipline-spec-badge badge-${item.color}`}>{item.badge}</span>
                      <i className="fas fa-chevron-right discipline-row-arrow" aria-hidden="true" />
                    </div>
                  </Link>
                ))}
              </div>

              <div className="bento-disciplines-footer">
                <Link to="/services" className="btn-disciplines-more">
                  <div className="disciplines-more-left">
                    <i className="fas fa-layer-group" aria-hidden="true" />
                    <span>Explore All 24+ Practice Areas &amp; Retainer Mandates</span>
                  </div>
                  <i className="fas fa-arrow-right disciplines-more-arrow" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Card 5: Portals & Knowledge */}
            <div className="bento-card bento-card-portals">
              <div className="bento-card-header">
                <div className="bento-title-group">
                  <span className="bento-gold-indicator" aria-hidden="true" />
                  <h4 className="bento-section-title">Portals &amp; Knowledge</h4>
                </div>
                <span className="bento-card-sublabel">Client Vault &amp; Resources</span>
              </div>

              <div className="bento-portals-list">
                {INTERNAL_PORTALS.map((item, idx) => (
                  <Link key={idx} to={item.url} className="bento-portal-item">
                    <div className="portal-item-left">
                      <span className="portal-icon-chip">
                        <i className={`fas ${item.icon}`} aria-hidden="true" />
                      </span>
                      <span className="portal-item-label">{item.label}</span>
                    </div>
                    <div className="portal-item-right">
                      {item.badge && (
                        <span className={`bento-micro-badge badge-${item.badge.toLowerCase()}`}>
                          {item.badge}
                        </span>
                      )}
                      <i className="fas fa-chevron-right chevron-icon" aria-hidden="true" />
                    </div>
                  </Link>
                ))}
              </div>

              {/* Paired Official Government Gateways */}
              <div className="bento-gov-portals-footer">
                {OFFICIAL_PORTALS.map((portal, idx) => (
                  <a
                    key={idx}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bento-gov-portal-card"
                  >
                    <div className="gov-portal-top">
                      <span className="gov-portal-kicker">
                        <i className={`fas ${portal.icon}`} aria-hidden="true" />
                        <span>Official Portal</span>
                      </span>
                      <i className="fas fa-arrow-up-right-from-square gov-portal-ext" aria-hidden="true" />
                    </div>
                    <strong className="gov-portal-title">{portal.title}</strong>
                    <span className="gov-portal-domain">{portal.domain}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bottom Regulatory & Legal Clearance Bar */}
      <div className="bento-bottom-bar">
        <div className="container bento-bottom-inner">
          {/* Tier 1: Legal Ownership & Utility Dock */}
          <div className="bottom-meta-row">
            <div className="bottom-firm-attribution">
              <div className="firm-copyright-cluster">
                <span className="firm-c-mark">&copy;</span>
                <span className="firm-c-year">{currentYear}</span>
                <span className="firm-c-entity">Shree Chamunda Associates.</span>
                <span className="firm-c-rights">All Rights Reserved.</span>
              </div>
              <p className="firm-rights-caption">
                Professional tax consultancy, corporate compliance, and statutory financial advisory services.
              </p>
            </div>

            <div className="bottom-utility-dock">
              <nav className="bottom-legal-nav" aria-label="Legal and Regulatory Agreements">
                <Link to="/privacy-policy" className="legal-nav-anchor">Privacy Policy</Link>
                <span className="legal-nav-pipe" aria-hidden="true" />
                <Link to="/terms-conditions" className="legal-nav-anchor">Terms &amp; Conditions</Link>
                <span className="legal-nav-pipe" aria-hidden="true" />
                <Link to="/refund-policy" className="legal-nav-anchor">Refund Policy</Link>
              </nav>

              <div className="bottom-dock-sep" aria-hidden="true" />

              <div className="bottom-theme-capsule">
                <span className="capsule-label">Theme</span>
                <ThemeToggle />
              </div>

              <div className="bottom-dock-sep" aria-hidden="true" />

              <button
                type="button"
                className="bottom-back-to-top"
                onClick={scrollToTop}
                aria-label="Scroll back to top of page"
                title="Back to Top"
              >
                <i className="fa-solid fa-arrow-up" aria-hidden="true" />
                <span className="back-to-top-label">Top</span>
              </button>
            </div>
          </div>

          {/* Tier 2: Statutory Compliance & Judicial Jurisdiction Strip */}
          <div className="bottom-statutory-strip">
            <div className="statutory-badges-group">
              <div className="statutory-badge">
                <i className="fa-solid fa-scale-balanced" aria-hidden="true" />
                <span>Statutory Tax &amp; Corporate Regulatory Compliance</span>
              </div>
              <span className="statutory-dot" aria-hidden="true">&bull;</span>
              <div className="statutory-badge">
                <i className="fa-solid fa-shield-halved" aria-hidden="true" />
                <span>Sec. 128 Companies Act Compliant Books</span>
              </div>
            </div>

            <div
              className="statutory-bench-badge"
              title="Judicial Bench Active • In-Person & Digital Filings Maintained Across Gujarat High Court & ITAT"
            >
              <span className="statutory-bench-dot" aria-hidden="true">
                <span className="pulse-ring" aria-hidden="true" />
              </span>
              <span>Jurisdiction: Ahmedabad &bull; High Court of Gujarat &amp; ITAT&nbsp;Bench</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
