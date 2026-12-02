import { Link } from 'react-router-dom';

const CARDS_CONFIG = [
  {
    pillarNum: '01',
    theme: 'card-theme-gold',
    eyebrow: 'TAX OPTIMIZATION',
    statusBadge: '28.4% ALPHA',
    iconDefault: 'fa-solid fa-chart-line',
    actionIcon: 'fa-solid fa-compass',
    actionText: 'Explore Tax Strategy',
    actionUrl: '/services',
    renderContent: () => (
      <div className="pillar-body-content">
        <div className="pillar-telemetry-pod">
          <span className="stage-kicker">
            <i className="fa-solid fa-bolt pillar-accent-icon" aria-hidden="true"></i>
            <span>NET STATUTORY ALPHA</span>
          </span>

          <div className="metric-headline-row">
            <span className="metric-large">
              <span className="metric-prefix">₹</span>
              <span className="metric-digits">4,70,000</span>
            </span>
          </div>
          <span className="metric-subtext">Average Net Outflow Preserved per Enterprise</span>

          <div className="stage-divider" aria-hidden="true"></div>

          <div className="pillar-spec-trio">
            <div className="spec-trio-cell">
              <span className="chip-label">STANDARD TAX</span>
              <s className="chip-val chip-strike">₹14,50,000</s>
            </div>
            <div className="spec-trio-cell">
              <span className="chip-label">UNDER SCA</span>
              <strong className="chip-val">₹9,80,000</strong>
            </div>
            <div className="spec-trio-cell">
              <span className="chip-label">NET SAVED</span>
              <strong className="chip-val accent-emerald">+₹4.70L</strong>
            </div>
          </div>
        </div>

        <ul className="pillar-trust-checklist">
          <li>
            <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
            <span>100% Legitimate Exemptions &bull; Zero Scrutiny Risk</span>
          </li>
          <li>
            <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
            <span>Sec 44ADA Optimization &bull; GSTR-2B Auto-Recon</span>
          </li>
        </ul>
      </div>
    ),
  },
  {
    pillarNum: '02',
    theme: 'card-theme-emerald',
    eyebrow: 'PRICING CHARTER',
    statusBadge: '100% PRICE LOCK',
    iconDefault: 'fa-solid fa-gem',
    actionIcon: 'fa-solid fa-file-contract',
    actionText: 'View Retainer Mandates',
    actionUrl: '/pricing',
    renderContent: () => (
      <div className="pillar-body-content">
        <div className="pillar-telemetry-pod">
          <span className="stage-kicker">
            <i className="fa-solid fa-lock pillar-accent-icon" aria-hidden="true"></i>
            <span>BILLING TRANSPARENCY</span>
          </span>

          <div className="metric-headline-row">
            <span className="metric-large">
              <span className="metric-prefix">₹</span>
              <span className="metric-digits">0.00</span>
            </span>
          </div>
          <span className="metric-subtext">Zero Hidden Surcharges &bull; Fixed Milestone Retainers</span>

          <div className="stage-divider" aria-hidden="true"></div>

          <div className="pillar-spec-trio">
            <div className="spec-trio-cell">
              <span className="chip-label">SCOPE LOCK</span>
              <strong className="chip-val">100% Milestone</strong>
            </div>
            <div className="spec-trio-cell">
              <span className="chip-label">GST INVOICE</span>
              <strong className="chip-val">18% ITC Claim</strong>
            </div>
            <div className="spec-trio-cell">
              <span className="chip-label">NOTICE REPLIES</span>
              <strong className="chip-val accent-val">Included Free</strong>
            </div>
          </div>
        </div>

        <ul className="pillar-trust-checklist">
          <li>
            <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
            <span>Fiduciary Retainer Agreement signed before mandate</span>
          </li>
          <li>
            <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
            <span>Pre-agreed deliverables with zero hourly surprises</span>
          </li>
        </ul>
      </div>
    ),
  },
  {
    pillarNum: '03',
    theme: 'card-theme-cyan',
    eyebrow: 'COUNSEL HOTLINE',
    statusBadge: '< 15M SLA',
    iconDefault: 'fa-solid fa-headset',
    actionIcon: 'fa-solid fa-user-tie',
    actionText: 'Consult Senior Partner',
    actionUrl: '/contact',
    renderContent: () => (
      <div className="pillar-body-content">
        <div className="pillar-telemetry-pod">
          <span className="stage-kicker">
            <i className="fa-solid fa-shield-halved pillar-accent-icon" aria-hidden="true"></i>
            <span>SENIOR PARTNER OVERSIGHT</span>
          </span>

          <div className="metric-headline-row">
            <span className="metric-large">
              <span className="metric-prefix">&lt;</span>
              <span className="metric-digits">15</span>
              <span className="metric-unit">Mins</span>
            </span>
          </div>
          <span className="metric-subtext">Direct Partner Escalation &bull; Nikol Chambers, Ahmedabad</span>

          <div className="stage-divider" aria-hidden="true"></div>

          <div className="pillar-spec-trio">
            <div className="spec-trio-cell">
              <span className="chip-label">ACCOUNT LEAD</span>
              <strong className="chip-val">Senior Partner</strong>
            </div>
            <div className="spec-trio-cell">
              <span className="chip-label">JUNIOR LAYERS</span>
              <strong className="chip-val accent-emerald">Strict Zero</strong>
            </div>
            <div className="spec-trio-cell">
              <span className="chip-label">NOTICE TRIAGE</span>
              <strong className="chip-val accent-val">Same-Day SLA</strong>
            </div>
          </div>
        </div>

        <ul className="pillar-trust-checklist">
          <li>
            <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
            <span>Strict Zero-Junior Policy: Partner review before filing</span>
          </li>
          <li>
            <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
            <span>Direct WhatsApp line &amp; priority chambers call provided</span>
          </li>
        </ul>
      </div>
    ),
  },
];

const FeatureCard = ({ feature, index = 0 }) => {
  const { title, description } = feature;
  const config = CARDS_CONFIG[index % 3] || CARDS_CONFIG[0];

  // Strictly sanitize any legacy compliance references that may arrive from MongoDB seed
  const cleanTitle = (title || '')
    .replace(/Direct CA Advisory Desk/gi, 'Senior Partner Advisory Desk')
    .replace(/Direct Senior Partner Advisory Desk/gi, 'Senior Partner Advisory Desk')
    .replace(/\bCA\b/g, 'Senior Partner')
    .replace(/Chartered Accountants?/gi, 'Senior Tax Advisors');

  const cleanDescription = (description || '')
    .replace(/certified Chartered Accountants/gi, 'Senior Tax Practitioners & Advisors')
    .replace(/strict ICAI professional standards/gi, 'strict statutory professional standards')
    .replace(/\bICAI\b/gi, 'Statutory')
    .replace(/Chartered Accountants?/gi, 'Senior Tax Advisors');

  return (
    <article className={`sovereign-pillar-card ${config.theme}`}>
      {/* ZONE 1: SOVEREIGN HEADER & METADATA */}
      <div className="pillar-card-header">
        <div className="pillar-header-left">
          <div className="pillar-icon-box" aria-hidden="true">
            <i className={config.iconDefault}></i>
          </div>
          <div className="pillar-header-meta">
            <span className="pillar-kicker-tag">PILLAR {config.pillarNum}</span>
            <span className="pillar-eyebrow">{config.eyebrow}</span>
          </div>
        </div>

        <div className="pillar-status-chip">
          <span className="status-chip-dot" aria-hidden="true"></span>
          <span>{config.statusBadge}</span>
        </div>
      </div>

      {/* Card Headline & Narrative */}
      <h3 className="pillar-headline">{cleanTitle}</h3>
      <p className="pillar-body-text">{cleanDescription}</p>

      {/* ZONE 2: RECESSED TELEMETRY POD & CHECKLIST */}
      {config.renderContent()}

      {/* ZONE 3: FLAGSHIP EXECUTIVE ACTION DOCK */}
      <div className="pillar-card-footer">
        <Link to={config.actionUrl} className="pillar-cta-button">
          <span className="btn-shine" aria-hidden="true"></span>
          <span className="btn-cta-icon-wrap" aria-hidden="true">
            <i className={config.actionIcon}></i>
          </span>
          <span className="btn-label">{config.actionText}</span>
          <span className="btn-arrow-squircle" aria-hidden="true">
            <i className="fa-solid fa-arrow-right"></i>
          </span>
        </Link>
      </div>
    </article>
  );
};

export default FeatureCard;
