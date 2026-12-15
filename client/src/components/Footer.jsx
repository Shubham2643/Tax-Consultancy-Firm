import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSiteContext } from '../context/SiteContext';
import ThemeToggle from './ThemeToggle';
import './Footer.css';

const PRACTICE_AREAS = [
  { num: '01', title: 'Direct Tax & Scrutiny', code: '§143 / 148', path: '/services' },
  { num: '02', title: 'GST & ASMT-10 Defense', code: 'GSTR-9 / DRC', path: '/services' },
  { num: '03', title: 'Statutory & 44AB Audits', code: 'Sec. 44AB', path: '/services' },
  { num: '04', title: 'SPICe+ Incorporation', code: 'MCA / DPIIT', path: '/services' },
  { num: '05', title: 'Virtual CFO & MIS Desk', code: 'Board MIS', path: '/services' },
  { num: '06', title: 'ROC & MCA Secretarial', code: 'AOC-4 / MGT-7', path: '/services' },
];

const INTERNAL_PORTALS = [
  { label: 'Client Portal & Vault', path: '/login', icon: 'shield', live: true },
  { label: 'Tax Calculators (FY 25–26)', path: '/calculators', icon: 'calc' },
  { label: 'Compliance Calendar', path: '/compliance-calendar', icon: 'calendar' },
  { label: 'Retainer Mandates', path: '/pricing', icon: 'file' },
  { label: 'Firm Profile & Ethics', path: '/about', icon: 'landmark' },
  { label: 'Careers & Articleship', path: '/careers', icon: 'briefcase' },
];

const OFFICIAL_PORTALS = [
  { label: 'Income Tax e-Filing', domain: 'incometax.gov.in', url: 'https://www.incometax.gov.in', icon: 'landmark' },
  { label: 'GSTN Taxpayer Portal', domain: 'gst.gov.in', url: 'https://www.gst.gov.in', icon: 'shield' },
];

const FIDUCIARY_STAMPS = [
  { icon: 'shield', label: 'Mutual NDA Bound' },
  { icon: 'file', label: 'Sec. 128 Audit-Ready' },
  { icon: 'clock', label: '<15m Partner Triage' },
];

const FooterIcon = ({ name, className = 'sca-icon' }) => {
  const common = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  };

  switch (name) {
    case 'calendar':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="18" rx="2.5" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      );
    case 'phone':
      return (
        <svg {...common}>
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      );
    case 'mail':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2.2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3.2 1.8" />
        </svg>
      );
    case 'mappin':
      return (
        <svg {...common}>
          <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...common}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'calc':
      return (
        <svg {...common}>
          <rect x="4" y="2" width="16" height="20" rx="2.5" />
          <path d="M8 6h8M8 10h2M14 10h2M8 14h2M14 14h2M8 18h2M14 18h2" />
        </svg>
      );
    case 'file':
      return (
        <svg {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6M8 13h8M8 17h5" />
        </svg>
      );
    case 'landmark':
      return (
        <svg {...common}>
          <path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2 2 7h20z" />
        </svg>
      );
    case 'briefcase':
      return (
        <svg {...common}>
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      );
    case 'copy':
      return (
        <svg {...common}>
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      );
    case 'check':
      return (
        <svg {...common}>
          <path d="M20 6 9 17l-5-5" />
        </svg>
      );
    case 'arrowRight':
      return (
        <svg {...common}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );
    case 'arrowUpRight':
      return (
        <svg {...common}>
          <path d="M7 17 17 7M9 7h8v8" />
        </svg>
      );
    case 'arrowUp':
      return (
        <svg {...common}>
          <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.79 14.07c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.14-.96-.32-1.65-.62-2.9-1.26-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3s.75-2.12 1.01-2.41c.27-.29.59-.36.79-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.31.38-.44.51-.14.14-.3.3-.13.59.17.29.76 1.26 1.64 2.04 1.13 1.01 2.08 1.32 2.37 1.46.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.7.8 1.99.95.29.14.48.22.55.34.07.12.07.7-.17 1.38z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'facebook':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
        </svg>
      );
    default:
      return null;
  }
};

const Footer = () => {
  const location = useLocation();
  const suppressPreBanner = location.pathname === '/about' || location.pathname === '/services';
  const hasFloatingWidget =
    location.pathname !== '/contact' &&
    location.pathname !== '/calculators' &&
    location.pathname !== '/compliance-calendar';

  const { settings, loading } = useSiteContext();
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const phone = settings?.phone || '+91 95109 84735';
  const rawPhone = '+919510984735';
  const email = settings?.email || 'shreechamundaassociates0905@gmail.com';
  const address =
    settings?.address &&
    !settings.address.includes('Zaveri') &&
    !settings.address.includes('Kathwada') &&
    !settings.address.includes('Singarva')
      ? settings.address.includes('612')
        ? settings.address
        : `612, ${settings.address}`
      : '612, Hill Town Square, MG Road, near Ganesh Opera, Nikol, Ahmedabad, Gujarat - 380049';
  const workingHours = settings?.workingHours || 'Mon - Sat: 10:00 AM - 7:00 PM';
  const socialLinks = settings?.socialLinks || {};
  const currentYear = new Date().getFullYear();

  const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;

  const allSocials = [
    { key: 'whatsapp', label: 'Direct WhatsApp Desk', href: 'https://wa.me/919510984735' },
    { key: 'instagram', label: 'Official Instagram', href: socialLinks?.instagram || '#' },
    { key: 'facebook', label: 'Official Facebook', href: socialLinks?.facebook || '#' },
  ];

  const handleCopy = async (text, setFlag) => {
    try {
      await navigator.clipboard.writeText(text);
      setFlag(true);
      setTimeout(() => setFlag(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setFlag(true);
      setTimeout(() => setFlag(false), 2200);
    }
  };

  const handleWhatsAppConsult = () => {
    const text =
      'Hello Advisory Team, I would like to consult regarding statutory compliance, scrutiny defense & corporate advisory services.';
    window.open(`https://wa.me/919510984735?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <footer className="sca-lux-footer" id="footer-section">
        <div className="sca-lux-container">
          <div className="sca-lux-skeleton" aria-label="Loading footer information" />
        </div>
      </footer>
    );
  }

  return (
    <footer className={`sca-lux-footer ${hasFloatingWidget ? 'has-widget-dock' : ''}`} id="footer-section">
      {/* 1. Full-Bleed Sovereign Obsidian Advisory Canopy (Hidden on About & Services) */}
      {!suppressPreBanner && (
        <div className="sca-lux-canopy">
          <div className="sca-lux-canopy-grid" aria-hidden="true" />
          <div className="sca-lux-canopy-glow" aria-hidden="true" />
          <div className="sca-lux-container">
            <div className="sca-lux-canopy-inner">
              <div className="sca-lux-canopy-copy">
                <span className="sca-lux-eyebrow">
                  <span className="sca-live-dot" aria-hidden="true" />
                  STATUTORY ADVISORY DESK &bull; PARTNER DISPATCH
                </span>
                <h2 className="sca-lux-canopy-title">
                  Facing a Scrutiny Notice or Year-End Filings?
                </h2>
                <p className="sca-lux-canopy-desc">
                  Direct, confidential consultation with Senior Tax Advisors for penalty protection, audit defense, and statutory deadlines.
                </p>
              </div>

              <div className="sca-lux-canopy-actions">
                <Link to="/contact" className="sca-lux-btn-gold">
                  <FooterIcon name="calendar" className="sca-icon-sm" />
                  <span>Book Consultation</span>
                  <FooterIcon name="arrowRight" className="sca-icon-xs" />
                </Link>
                <button type="button" onClick={handleWhatsAppConsult} className="sca-lux-btn-glass">
                  <FooterIcon name="whatsapp" className="sca-icon-sm" />
                  <span>WhatsApp Desk</span>
                </button>
                <a href={`tel:${rawPhone}`} className="sca-lux-btn-outline">
                  <FooterIcon name="phone" className="sca-icon-sm" />
                  <span>{phone}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Illuminated Hairline-Framed Architectural Stage */}
      <div className="sca-lux-stage">
        <div className="sca-lux-stage-mesh" aria-hidden="true" />
        <div className="sca-lux-container">
          <div className="sca-lux-monolith">
            <div className="sca-monolith-rim" aria-hidden="true" />

            {/* Upper Split Header: Brand Monograph + Direct Partner Concierge */}
            <div className="sca-monolith-head">
              <div className="sca-head-brand">
                <Link to="/" className="sca-lux-brand" aria-label="Shree Chamunda Associates Home">
                  <div className="sca-lux-emblem-ring">
                    <div className="sca-lux-emblem">
                      <img
                        src="/assets/logo_circle_full.png?v=8"
                        alt="Shree Chamunda Associates Logo"
                        className="sca-lux-logo"
                      />
                    </div>
                  </div>
                  <div className="sca-lux-brand-meta">
                    <span className="sca-lux-brand-name">SHREE CHAMUNDA ASSOCIATES</span>
                    <span className="sca-lux-brand-sub">TAX &bull; AUDIT &bull; ADVISORY</span>
                  </div>
                </Link>
                <p className="sca-lux-lead">
                  Precision corporate tax representation, GST litigation defense, ROC governance, and statutory assurance under senior partner fiduciary privilege.
                </p>
                <div className="sca-fiduciary-stamps">
                  {FIDUCIARY_STAMPS.map((stamp) => (
                    <span key={stamp.label} className="sca-stamp-chip">
                      <FooterIcon name={stamp.icon} className="sca-icon-xs" />
                      <span>{stamp.label}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="sca-head-concierge">
                <div className="sca-concierge-spotlight" aria-hidden="true" />
                <div className="sca-concierge-top">
                  <span className="sca-micro-kicker">DIRECT PARTNER CONCIERGE</span>
                  <div className="sca-concierge-status-group">
                    <span className="sca-status-pill">
                      <span className="sca-live-dot" aria-hidden="true" />
                      Active &bull; {workingHours}
                    </span>
                    <button
                      type="button"
                      onClick={handleWhatsAppConsult}
                      className="sca-chip-wa"
                      aria-label="Express WhatsApp Consultation"
                    >
                      <FooterIcon name="whatsapp" className="sca-icon-xs" />
                      <span>WhatsApp</span>
                    </button>
                  </div>
                </div>

                <div className="sca-concierge-metrics">
                  <div className="sca-concierge-block">
                    <span className="sca-field-label">PARTNER HELPLINE</span>
                    <a href={`tel:${rawPhone}`} className="sca-concierge-phone">
                      {phone}
                    </a>
                  </div>

                  <div className="sca-concierge-block sca-concierge-inbox">
                    <div className="sca-field-row">
                      <span className="sca-field-label">OFFICIAL INBOX</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(email, setCopiedEmail)}
                        className={`sca-chip-copy ${copiedEmail ? 'copied' : ''}`}
                        aria-label="Copy Email Address"
                      >
                        <FooterIcon name={copiedEmail ? 'check' : 'copy'} className="sca-icon-xs" />
                        <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <a href={`mailto:${email}`} className="sca-concierge-email" title={email}>
                      {email}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Lower Hairline-Divided 4-Cell Grid */}
            <div className="sca-monolith-cells">
              {/* Cell 1: Practice Disciplines (Numbered + Right Statutory Codes) */}
              <div className="sca-cell">
                <div className="sca-cell-head">
                  <h3 className="sca-cell-title">Practice Disciplines</h3>
                  <Link to="/services" className="sca-cell-more">
                    <span>24+ Areas</span>
                    <FooterIcon name="arrowRight" className="sca-icon-xs" />
                  </Link>
                </div>
                <ul className="sca-num-list">
                  {PRACTICE_AREAS.map((area) => (
                    <li key={area.num}>
                      <Link to={area.path} className="sca-num-link">
                        <span className="sca-link-num">{area.num}</span>
                        <span className="sca-link-text">{area.title}</span>
                        <span className="sca-link-code">{area.code}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Cell 2: Client Portals & Resources (Icon-Guided Nav) */}
              <div className="sca-cell">
                <div className="sca-cell-head">
                  <h3 className="sca-cell-title">Portals &amp; Resources</h3>
                </div>
                <ul className="sca-clean-list">
                  {INTERNAL_PORTALS.map((portal) => (
                    <li key={portal.path}>
                      <Link to={portal.path} className="sca-clean-link">
                        <span className="sca-portal-ico">
                          <FooterIcon name={portal.icon} className="sca-icon-xs" />
                        </span>
                        <span className="sca-clean-label">{portal.label}</span>
                        {portal.live ? (
                          <span className="sca-live-tag">
                            <span className="sca-inline-dot" aria-hidden="true" />
                            LIVE
                          </span>
                        ) : (
                          <FooterIcon name="arrowRight" className="sca-link-arrow" />
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Cell 3: Official e-Filing & Practice Credentials */}
              <div className="sca-cell">
                <div className="sca-cell-head">
                  <h3 className="sca-cell-title">Statutory Gateways</h3>
                </div>
                <div className="sca-gov-stack">
                  {OFFICIAL_PORTALS.map((gov) => (
                    <a
                      key={gov.domain}
                      href={gov.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sca-gov-row"
                    >
                      <span className="sca-gov-crest">
                        <FooterIcon name={gov.icon} className="sca-icon-sm" />
                      </span>
                      <div className="sca-gov-info">
                        <span className="sca-gov-title">{gov.label}</span>
                        <span className="sca-gov-host">{gov.domain}</span>
                      </div>
                      <FooterIcon name="arrowUpRight" className="sca-gov-arrow" />
                    </a>
                  ))}
                </div>

                <div className="sca-spec-plaque">
                  <div className="sca-spec-item">
                    <span className="sca-field-label">BENCH &amp; JURISDICTION</span>
                    <span className="sca-spec-text">Direct Tax, GST &amp; ITAT</span>
                  </div>
                  <div className="sca-spec-item">
                    <span className="sca-field-label">ETHICS STANDARD</span>
                    <span className="sca-spec-text">Sec. 128 Audit-Ready</span>
                  </div>
                </div>
              </div>

              {/* Cell 4: Architectural Registered Chambers & Dispatch Channels */}
              <div className="sca-cell sca-cell-chambers">
                <div className="sca-cell-head">
                  <h3 className="sca-cell-title">Ahmedabad Chambers</h3>
                  <span className="sca-coord-tag">23.0469&deg; N &bull; 72.6621&deg; E</span>
                </div>

                <div className="sca-chambers-plate">
                  <div className="sca-chambers-pin-row">
                    <span className="sca-chambers-pin">
                      <FooterIcon name="mappin" className="sca-icon-xs" />
                      <span>Nikol HQ &bull; Ahmedabad</span>
                    </span>
                    <span className="sca-verified-hub">Verified</span>
                  </div>
                  <p className="sca-chambers-addr">{address}</p>
                  <div className="sca-chambers-cta">
                    <a
                      href={mapsDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sca-chambers-dir"
                    >
                      <span>Get Directions</span>
                      <FooterIcon name="arrowUpRight" className="sca-icon-xs" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(address, setCopiedAddress)}
                      className={`sca-chambers-copy ${copiedAddress ? 'copied' : ''}`}
                    >
                      <FooterIcon name={copiedAddress ? 'check' : 'copy'} className="sca-icon-xs" />
                      <span>{copiedAddress ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                <div className="sca-social-footer-row">
                  <span className="sca-field-label">OFFICIAL CHANNELS</span>
                  <div className="sca-social-pills">
                    {allSocials.map((item) => (
                      <a
                        key={item.key}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`sca-social-btn social-${item.key}`}
                        aria-label={item.label}
                        title={item.label}
                      >
                        <FooterIcon name={item.key} className="sca-icon-sm" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Sculptural Metallic Wordmark Horizon */}
          <div className="sca-wordmark-band" aria-hidden="true">
            <span className="sca-wordmark-display">SHREE CHAMUNDA ASSOCIATES</span>
          </div>
        </div>
      </div>

      {/* 4. Symmetrical Governance, Legal & Utility Floor */}
      <div className="sca-lux-floor">
        <div className="sca-lux-container">
          <div className="sca-floor-primary">
            <div className="sca-floor-copy">
              <span className="sca-floor-seal" aria-hidden="true">
                <FooterIcon name="shield" className="sca-icon-xs" />
              </span>
              <span>&copy; {currentYear}</span>
              <strong>Shree Chamunda Associates.</strong>
              <span>All rights reserved.</span>
            </div>

            <nav className="sca-floor-legal" aria-label="Legal & Compliance Links">
              <Link to="/privacy-policy">Privacy Policy</Link>
              <span className="sca-floor-sep" aria-hidden="true" />
              <Link to="/terms-conditions">Terms &amp; Conditions</Link>
              <span className="sca-floor-sep" aria-hidden="true" />
              <Link to="/refund-policy">Refund Policy</Link>
            </nav>

            <div className="sca-floor-dock">
              <div className="sca-theme-wrap">
                <span className="sca-theme-caption">THEME</span>
                <ThemeToggle />
              </div>
              <button
                type="button"
                onClick={scrollToTop}
                className="sca-top-btn"
                aria-label="Scroll back to top of page"
              >
                <FooterIcon name="arrowUp" className="sca-icon-xs" />
                <span>TOP</span>
              </button>
            </div>
          </div>

          <div className="sca-floor-statutory">
            <p className="sca-floor-note">
              Statutory Tax &amp; Corporate Regulatory Compliance &bull; Sec. 128 Companies Act Compliant Books
            </p>
            <p className="sca-floor-juris">
              <span className="sca-live-dot" aria-hidden="true" />
              <span>Jurisdiction: Ahmedabad &bull; High Court of Gujarat &amp; ITAT Bench</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
