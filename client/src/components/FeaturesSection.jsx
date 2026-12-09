import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getFeatures } from '../api';
import useFetch from '../hooks/useFetch';
import FeatureCard from './FeatureCard';
import './FeaturesSection.css';

const DEFAULT_FEATURES = [
  {
    title: 'Tax Optimization & Structuring',
    description: 'Proactive direct tax and GST structuring tailored for Indian businesses, startups, and enterprises to legally minimize statutory outflows.',
    icon: 'fas fa-chart-line',
  },
  {
    title: 'Transparent Flat-Rate Billing',
    description: 'Upfront, milestone-based packages with zero hourly creep, predictable statutory deliverables, and 100% claimable 18% GST invoices.',
    icon: 'fas fa-gem',
  },
  {
    title: 'Senior Partner Advisory Desk',
    description: 'Direct 1-on-1 access to senior corporate practitioners for urgent notice defense, statutory filings, and strategic boardroom review.',
    icon: 'fas fa-headset',
  },
];

// Direct Comparison Matrix Data
const COMPARISON_ROWS = [
  {
    category: 'Account Ownership & Oversight',
    traditional: 'Delegated to junior trainees and interns; high staff turnover',
    big4: 'Multi-tiered bureaucracy; communication lost across junior analyst layers',
    chamunda: 'Direct Senior Partner assigned with personal WhatsApp & direct hotline',
    highlight: true,
  },
  {
    category: 'Tax Planning Approach',
    traditional: 'Reactive year-end rush; errors discovered after department notices',
    big4: 'Methodical but encumbered by weeks of corporate protocol and red tape',
    chamunda: 'Proactive advance planning; algorithmic AIS, 26AS & GSTR-2B pre-reconciliation',
    highlight: true,
  },
  {
    category: 'Scrutiny & Notice Resolution',
    traditional: 'Panic reaction; emergency hourly surcharges billed for every reply notice',
    big4: 'Exorbitant hourly billing for legal research and appellate tribunal drafting',
    chamunda: 'Routine scrutiny defense, ASMT-10 & Sec 143(1) replies included in retainer scope',
    highlight: true,
  },
  {
    category: 'Fee Transparency & Retainers',
    traditional: 'Unpredictable billing creep, ambiguous add-ons, sudden year-end charges',
    big4: 'High minimum corporate retainers unaffordable for growing enterprises and MSMEs',
    chamunda: '100% Scope-locked fixed retainers; zero billable hour inflation; 18% ITC claimable',
    highlight: true,
  },
  {
    category: 'Communication SLA',
    traditional: 'Days of silence; unanswered phone calls during peak statutory filing weeks',
    big4: 'Formal ticket queues with 48–72h turnaround delays and impersonal emails',
    chamunda: 'Guaranteed < 24h partner SLA; instant WhatsApp escalation for urgent notices',
    highlight: true,
  },
  {
    category: 'Document Custody & Archival',
    traditional: 'Vulnerable physical paper ledgers and misplaced purchase vouchers in storage',
    big4: 'Restricted corporate ERPs requiring complex permissions and IT assistance',
    chamunda: 'Permanent encrypted cloud vault with 1-click retrieval for bank loans and tenders',
    highlight: true,
  },
];

// Interactive Estimator Data
  const TURNOVER_SLABS = [
  {
    id: 'tier1',
    range: '₹10L – ₹25L',
    savings: '₹65,000 – ₹1,20,000',
    penaltiesSaved: '₹25,000+',
    recommended: 'Professional Tax & GST Retainer',
    strategy: 'Presumptive taxation under Sec 44ADA + legitimate business deductions optimization.',
  },
  {
    id: 'tier2',
    range: '₹25L – ₹50L',
    savings: '₹1,40,000 – ₹2,60,000',
    penaltiesSaved: '₹50,000+',
    recommended: 'Corporate & MSME Statutory Retainer',
    strategy: 'Advance tax quarterly cashflow modeling + monthly GSTR-2B inward ITC cross-reconciliation.',
  },
  {
    id: 'tier3',
    range: '₹50L – ₹1.5 Cr',
    savings: '₹3,20,000 – ₹5,80,000',
    penaltiesSaved: '₹1,50,000+',
    recommended: 'Growth Enterprise Full-Stack Retainer',
    strategy: 'Entity tax restructuring + Director compensation & dividend distribution optimization.',
  },
  {
    id: 'tier4',
    range: '₹1.5 Cr – ₹5 Cr+',
    savings: '₹7,50,000 – ₹14,00,000+',
    penaltiesSaved: '₹3,50,000+',
    recommended: 'Virtual CFO & Forensic Defense Desk',
    strategy: 'Section 44AB tax audit readiness + full-scale scrutiny defense & transfer pricing insulation.',
  },
];

const FeaturesSection = () => {
  const { data: response, loading, error } = useFetch(getFeatures);
  const rawFeatures = response?.data || [];
  const features = (rawFeatures.length > 0 ? rawFeatures : DEFAULT_FEATURES).map((f, i) => {
    const conciseDescs = [
      'Proactive direct tax and GST structuring tailored for Indian businesses, startups, and enterprises to legally minimize statutory outflows.',
      'Upfront, milestone-based packages with zero hourly creep, predictable statutory deliverables, and 100% claimable 18% GST invoices.',
      'Direct 1-on-1 access to senior corporate practitioners for urgent notice defense, statutory filings, and strategic boardroom review.'
    ];

    return {
      ...f,
      title: (f.title || '')
        .replace(/Direct CA Advisory Desk/gi, 'Senior Partner Advisory Desk')
        .replace(/Direct Senior Partner Advisory Desk/gi, 'Senior Partner Advisory Desk')
        .replace(/\bCA\b/g, 'Partner')
        .replace(/Chartered Accountants?/gi, 'Senior Tax Advisors'),
      description: (f.description || conciseDescs[i % 3])
        .replace(/\bCA\b/g, 'Partner')
        .replace(/Chartered Accountants?/gi, 'Senior Tax Advisors'),
    };
  });

  // Active Tab View: 'pillars' | 'comparison' | 'calculator'
  const [activeTab, setActiveTab] = useState('pillars');

  // Interactive Estimator State
  const [selectedTurnover, setSelectedTurnover] = useState('tier2');
  const [entityType, setEntityType] = useState('corporate');

  const activeSlab = TURNOVER_SLABS.find((s) => s.id === selectedTurnover) || TURNOVER_SLABS[1];

  const handleWhatsAppChat = () => {
    const text = 'Hello Shree Chamunda Associates, I would like to consult with a senior partner regarding strategic tax planning and corporate compliance retainers.';
    window.open(`https://wa.me/919510984735?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="features-section" id="why-choose-us">
      {/* Top Gold Gradient Glow Divider */}
      <div className="features-top-accent-line" aria-hidden="true"></div>

      {/* Subtle Geometric Precision Grid */}
      <div className="features-grid-pattern" aria-hidden="true"></div>

      <div className="container features-inner-wrapper">
        {/* ============================================================
            1. SECTION MASTER HEADER
            ============================================================ */}
        <header className="features-header-wrap">
          <span className="header-watermark" aria-hidden="true">ADVANTAGE</span>
          <div className="luxury-header-halo" aria-hidden="true"></div>
          <div className="features-badge-pill">
            <span className="badge-index-chip">03</span>
            <span className="live-dot" aria-hidden="true"></span>
            <i className="fa-solid fa-shield-halved" aria-hidden="true"></i>
            <span>THE ADVISORY ADVANTAGE &bull; FIDUCIARY EXCELLENCE</span>
          </div>

          <h2 className="features-main-title">
            Strategic Tax Precision. <br />
            <span className="title-gradient-gold">Engineered for Uncompromising Growth.</span>
          </h2>

          <p className="features-subtitle">
            We combine institutional direct tax expertise, forensic pre-filing audit defense, and locked fixed-fee retainers to legally minimize liabilities, insulate your firm from notices, and guarantee 100% on-time statutory compliance.
          </p>

          <div className="header-assurance-strip">
            <span className="assurance-pill">
              <i className="fa-solid fa-glasses"></i> Four-Eye Dual Review
            </span>
            <span className="assurance-pill">
              <i className="fa-solid fa-magnifying-glass-chart"></i> Forensic Pre-Filing Audit
            </span>
            <span className="assurance-pill">
              <i className="fa-solid fa-headset"></i> Direct Senior Partner Line
            </span>
          </div>

          {/* ============================================================
              2. INTERACTIVE VIEW CONTROLLER (3 MODES)
              ============================================================ */}
          <div className="features-mode-switcher-wrap" role="tablist" aria-label="Advantage Views">
            <div className="features-mode-switcher">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'pillars'}
                className={`mode-btn ${activeTab === 'pillars' ? 'active' : ''}`}
                onClick={() => setActiveTab('pillars')}
              >
                <span className="mode-index">01</span>
                <i className="fa-solid fa-cubes" aria-hidden="true"></i>
                <span>3 Core Strategic Pillars</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'comparison'}
                className={`mode-btn ${activeTab === 'comparison' ? 'active' : ''}`}
                onClick={() => setActiveTab('comparison')}
              >
                <span className="mode-index">02</span>
                <i className="fa-solid fa-scale-balanced" aria-hidden="true"></i>
                <span>Why Switch to Us (Comparison Matrix)</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'calculator'}
                className={`mode-btn ${activeTab === 'calculator' ? 'active' : ''}`}
                onClick={() => setActiveTab('calculator')}
              >
                <span className="mode-index">03</span>
                <i className="fa-solid fa-calculator" aria-hidden="true"></i>
                <span>Tax Alpha Estimator</span>
              </button>
            </div>
          </div>
        </header>

        {/* ============================================================
            3. TAB 1: CORE STRATEGIC PILLARS (SOVEREIGN BENTO ARCHITECTURE)
            ============================================================ */}
        {activeTab === 'pillars' && (
          <div className="tab-pane-content fade-in" role="tabpanel">
            {loading && rawFeatures.length === 0 ? (
              <div className="features-bento-grid">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="skeleton skeleton-card" style={{ height: '420px', borderRadius: '18px' }}></div>
                ))}
              </div>
            ) : error && rawFeatures.length === 0 ? (
              <div className="features-error-card">
                <i className="fas fa-exclamation-circle" aria-hidden="true"></i>
                <p>Failed to load firm advantages. Please refresh the page.</p>
              </div>
            ) : (
              <div className="features-bento-grid">
                {features.map((feature, idx) => (
                  <FeatureCard key={feature._id || idx} feature={feature} index={idx} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            4. TAB 2: WHY SWITCH TO US (COMPARATIVE MATRIX VAULT)
            ============================================================ */}
        {activeTab === 'comparison' && (
          <div className="tab-pane-content comparison-pane fade-in" role="tabpanel">
            <div className="comparison-card-wrapper">
              <div className="comparison-header">
                <div className="comp-hdr-info">
                  <span className="comp-eyebrow">
                    <span className="comp-eyebrow-dot" aria-hidden="true"></span>
                    <span>HEAD-TO-HEAD INSTITUTIONAL AUDIT</span>
                  </span>
                  <h3 className="comp-title">Traditional Accounting vs. Shree Chamunda Associates</h3>
                  <p className="comp-desc">
                    See how our proactive fiduciary architecture delivers tangible tax savings, partner access, and complete audit immunity compared to legacy firms.
                  </p>
                </div>
                <div className="comp-badge-box">
                  <span className="badge-champ"><i className="fa-solid fa-award" aria-hidden="true"></i> The Chamunda Standard</span>
                </div>
              </div>

              {/* Recessed Comparison Table Floor */}
              <div className="comparison-table-scroll">
                <table className="comparison-table">
                  <thead>
                    <tr>
                      <th className="th-criterion">Fiduciary Standard</th>
                      <th className="th-traditional">Traditional Local Accountant</th>
                      <th className="th-big4">Typical Big 4 / Large Agency</th>
                      <th className="th-chamunda">
                        <div className="chamunda-th-brand">
                          <i className="fa-solid fa-shield-halved" aria-hidden="true"></i>
                          <span>Shree Chamunda Associates</span>
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON_ROWS.map((row, idx) => (
                      <tr key={idx} className={row.highlight ? 'row-highlighted' : ''}>
                        <td className="td-criterion">
                          <strong>{row.category}</strong>
                        </td>
                        <td className="td-traditional">
                          <div className="cell-flex">
                            <i className="fa-solid fa-circle-xmark text-rose" aria-hidden="true"></i>
                            <span>{row.traditional}</span>
                          </div>
                        </td>
                        <td className="td-big4">
                          <div className="cell-flex">
                            <i className="fa-solid fa-triangle-exclamation text-amber" aria-hidden="true"></i>
                            <span>{row.big4}</span>
                          </div>
                        </td>
                        <td className="td-chamunda">
                          <div className="cell-flex">
                            <i className="fa-solid fa-circle-check text-emerald" aria-hidden="true"></i>
                            <span>{row.chamunda}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Bottom Matrix Guarantee Console */}
              <div className="comparison-matrix-footer">
                <div className="matrix-assurance-left">
                  <span className="matrix-assurance-icon" aria-hidden="true">
                    <i className="fa-solid fa-handshake-simple"></i>
                  </span>
                  <span>
                    <strong>100% Scope-Locked Guarantee:</strong> All retainer agreements include written SLAs and zero unexpected billable hour inflation.
                  </span>
                </div>
                <Link to="/contact" className="btn-matrix-switch" aria-label="Switch Your Retainer Mandate">
                  <span className="btn-exec-icon-wrap" aria-hidden="true">
                    <i className="fa-solid fa-right-left"></i>
                  </span>
                  <span className="btn-exec-text">Switch Your Retainer Mandate</span>
                  <span className="btn-exec-arrow-wrap" aria-hidden="true">
                    <i className="fa-solid fa-arrow-right"></i>
                  </span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            5. TAB 3: TAX ALPHA ESTIMATOR (SOVEREIGN INTERACTIVE CALCULATOR)
            ============================================================ */}
        {activeTab === 'calculator' && (
          <div className="tab-pane-content calculator-pane fade-in" role="tabpanel">
            <div className="estimator-card-wrapper">
              <div className="estimator-grid">
                {/* Left Configurator Column */}
                <div className="estimator-controls-col">
                  <span className="estimator-eyebrow">
                    <span className="comp-eyebrow-dot" aria-hidden="true"></span>
                    <span>INTERACTIVE STATUTORY ROI ESTIMATOR</span>
                  </span>
                  <h3 className="estimator-title">Estimate Your Entity&apos;s Annual Tax Savings</h3>
                  <p className="estimator-desc">
                    Select your business profile and turnover tier to see estimated legitimate tax savings, penalty defense, and recommended advisory track.
                  </p>

                  {/* Turnover Selector Panel */}
                  <div className="control-group estimator-control-panel">
                    <div className="control-hdr-line">
                      <span className="control-step-num">01</span>
                      <label className="control-label">Annual Enterprise Turnover / Gross Receipts:</label>
                    </div>
                    <div className="slab-chips-row">
                      {TURNOVER_SLABS.map((slab) => (
                        <button
                          key={slab.id}
                          type="button"
                          className={`slab-chip-btn ${selectedTurnover === slab.id ? 'active' : ''}`}
                          onClick={() => setSelectedTurnover(slab.id)}
                        >
                          <span className="chip-indicator" aria-hidden="true"></span>
                          <span className="chip-text">{slab.range}</span>
                          {selectedTurnover === slab.id && (
                            <i className="fa-solid fa-circle-check slab-active-check" aria-hidden="true"></i>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Entity Type Selector Panel */}
                  <div className="control-group estimator-control-panel">
                    <div className="control-hdr-line">
                      <span className="control-step-num">02</span>
                      <label className="control-label">Entity Commercial Structure:</label>
                    </div>
                    <div className="entity-pills-row">
                      <button
                        type="button"
                        className={`entity-pill-btn ${entityType === 'corporate' ? 'active' : ''}`}
                        onClick={() => setEntityType('corporate')}
                      >
                        <i className="fa-solid fa-building" aria-hidden="true"></i>
                        <span>Private Limited / LLP</span>
                      </button>
                      <button
                        type="button"
                        className={`entity-pill-btn ${entityType === 'msme' ? 'active' : ''}`}
                        onClick={() => setEntityType('msme')}
                      >
                        <i className="fa-solid fa-industry" aria-hidden="true"></i>
                        <span>MSME / Manufacturer</span>
                      </button>
                      <button
                        type="button"
                        className={`entity-pill-btn ${entityType === 'individual' ? 'active' : ''}`}
                        onClick={() => setEntityType('individual')}
                      >
                        <i className="fa-solid fa-user-tie" aria-hidden="true"></i>
                        <span>Director / Professional</span>
                      </button>
                    </div>
                  </div>

                  <div className="estimator-strategy-note">
                    <span className="strategy-icon-badge" aria-hidden="true">
                      <i className="fa-solid fa-lightbulb"></i>
                    </span>
                    <div>
                      <strong>Recommended Statutory Strategy:</strong>
                      <p>{activeSlab.strategy}</p>
                    </div>
                  </div>
                </div>

                {/* Right Results Dashboard Column */}
                <div className="estimator-results-col">
                  <div className="results-display-card">
                    <div className="results-top-badge">
                      <span className="res-ping" aria-hidden="true"></span>
                      <span>POTENTIAL ANNUAL TAX ALPHA</span>
                    </div>

                    <div className="res-amount-block">
                      <div className="res-figure-row">
                        <span className="res-currency">₹</span>
                        <strong className="res-figure">{activeSlab.savings}</strong>
                      </div>
                      <span className="res-sub">Average Legitimate Tax Saved Annually</span>
                    </div>

                    <div className="res-metrics-grid">
                      <div className="res-metric-item">
                        <span className="metric-label">Penalties Defended</span>
                        <strong className="metric-val text-emerald">{activeSlab.penaltiesSaved}</strong>
                        <span className="metric-caption">Zero Sec 234 Interest</span>
                      </div>
                      <div className="res-metric-item">
                        <span className="metric-label">Notice Exposure</span>
                        <strong className="metric-val text-emerald">100% Insulated</strong>
                        <span className="metric-caption">Pre-reconciled vs GSTR-2B</span>
                      </div>
                    </div>

                    <div className="res-mandate-box">
                      <span className="mandate-lbl">Recommended Engagement Track</span>
                      <strong className="mandate-name">{activeSlab.recommended}</strong>
                    </div>

                    <div className="res-action-buttons">
                      <Link to="/contact" className="btn-res-primary" aria-label="Lock This Strategy With Partner">
                        <span className="btn-exec-icon-wrap" aria-hidden="true">
                          <i className="fa-solid fa-lock"></i>
                        </span>
                        <span className="btn-exec-text">Lock This Strategy With Partner</span>
                        <span className="btn-exec-arrow-wrap" aria-hidden="true">
                          <i className="fa-solid fa-arrow-right"></i>
                        </span>
                      </Link>
                      <button type="button" className="btn-res-wa" onClick={handleWhatsAppChat} aria-label="WhatsApp Partner Review">
                        <span className="btn-wa-icon-wrap" aria-hidden="true">
                          <i className="fa-brands fa-whatsapp"></i>
                        </span>
                        <span className="btn-wa-text">WhatsApp Partner Review</span>
                        <span className="btn-wa-dot-wrap" aria-hidden="true">
                          <span className="btn-wa-dot"></span>
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            6. BOTTOM QUANTITATIVE BENCHMARKS & PARTNER STRATEGY DECK
            ============================================================ */}
        <div className="features-trust-ribbon" aria-label="Practice Performance Benchmarks">
          {/* Open Section Telemetry Header (De-pilled) */}
          <div className="trust-deck-header">
            <span className="trust-deck-kicker">
              <span className="trust-deck-live-dot" aria-hidden="true"></span>
              <span>VERIFIED PRACTICE BENCHMARKS &bull; CUMULATIVE STATUTORY IMPACT</span>
            </span>
            <span className="trust-deck-meta">
              <i className="fa-solid fa-shield-halved" aria-hidden="true"></i>
              <span>FY 2025&ndash;26 Audited Statutory Ledger</span>
            </span>
          </div>

          {/* Asymmetric 1 + 4 Sovereign Bento Showcase */}
          <div className="trust-bento-layout">
            {/* Most Important Flagship Stat Card (Exclusive Sovereign Gold Spotlight) */}
            <article className="trust-stat-flagship">
              <div className="flagship-top-row">
                <div className="flagship-icon-tile" aria-hidden="true">
                  <i className="fa-solid fa-scale-balanced"></i>
                </div>
                <span className="flagship-status-pill">SCRUTINY DEFENSE</span>
              </div>

              <div className="flagship-metric-stage">
                <span className="trust-stat-number flagship-number">₹15 Cr+</span>
                <h4 className="flagship-title">Scrutiny Demands Defended</h4>
                <p className="flagship-desc">
                  Income Tax &amp; GST assessments defended with zero additions upheld.
                </p>
              </div>

              <div className="flagship-lower-dock">
                <div className="flagship-scope-split">
                  <div className="flagship-scope-cell">
                    <span className="scope-cell-lbl">DIRECT TAX</span>
                    <strong className="scope-cell-val">Sec 143(3) &amp; Sec 148</strong>
                  </div>
                  <div className="flagship-scope-cell">
                    <span className="scope-cell-lbl">GST LITIGATION</span>
                    <strong className="scope-cell-val">Sec 73/74 &amp; ASMT-10</strong>
                  </div>
                </div>

                <div className="flagship-proof-footer">
                  <span className="flagship-statute-text">100% Capital Protected</span>
                  <span className="flagship-proof-item">
                    <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                    <span>0 Adverse Orders</span>
                  </span>
                </div>
              </div>
            </article>

            {/* Right 2x2 Quantitative KPI Bento Cards (4 Distinct Jewel Hues) */}
            <div className="trust-stats-grid">
              {/* Stat 1: Years Practice (Cyan-Sky Accent — distinct from Gold Flagship) */}
              <article className="trust-stat-box stat-cyan">
                <div className="trust-stat-head">
                  <div className="stat-icon-wrapper" aria-hidden="true">
                    <i className="fa-solid fa-calendar-check"></i>
                  </div>
                  <span className="trust-stat-badge">EST. TENURE</span>
                </div>
                <div className="trust-stat-body">
                  <span className="trust-stat-number">
                    4+<span className="stat-num-unit">Years</span>
                  </span>
                  <span className="trust-stat-label">Practice &amp; Advisory Tenure</span>
                </div>
                <div className="trust-stat-meta-row">
                  <span className="trust-stat-context">Dedicated senior partner oversight</span>
                  <span className="trust-stat-verified">
                    <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                    <span>Partner-Led</span>
                  </span>
                </div>
              </article>

              {/* Stat 2: Active Retainers (Sapphire) */}
              <article className="trust-stat-box stat-sapphire">
                <div className="trust-stat-head">
                  <div className="stat-icon-wrapper" aria-hidden="true">
                    <i className="fa-solid fa-building-shield"></i>
                  </div>
                  <span className="trust-stat-badge">CLIENT BASE</span>
                </div>
                <div className="trust-stat-body">
                  <span className="trust-stat-number">250+</span>
                  <span className="trust-stat-label">Active Corporate Retainers</span>
                </div>
                <div className="trust-stat-meta-row">
                  <span className="trust-stat-context">SMEs, Startups &amp; Corporates</span>
                  <span className="trust-stat-verified">
                    <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                    <span>Multi-Sector</span>
                  </span>
                </div>
              </article>

              {/* Stat 3: Tax Legally Saved (Emerald) */}
              <article className="trust-stat-box stat-emerald">
                <div className="trust-stat-head">
                  <div className="stat-icon-wrapper" aria-hidden="true">
                    <i className="fa-solid fa-sack-dollar"></i>
                  </div>
                  <span className="trust-stat-badge">CAPITAL SAVED</span>
                </div>
                <div className="trust-stat-body">
                  <span className="trust-stat-number">₹4.2 Cr+</span>
                  <span className="trust-stat-label">Tax Legally Saved for Clients</span>
                </div>
                <div className="trust-stat-meta-row">
                  <span className="trust-stat-context">Sec 44ADA, 80JJAA &amp; ITC Lock</span>
                  <span className="trust-stat-verified">
                    <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                    <span>Audited</span>
                  </span>
                </div>
              </article>

              {/* Stat 4: Compliance Record (Violet) */}
              <article className="trust-stat-box stat-violet">
                <div className="trust-stat-head">
                  <div className="stat-icon-wrapper" aria-hidden="true">
                    <i className="fa-solid fa-shield-heart"></i>
                  </div>
                  <span className="trust-stat-badge">AUDIT SLA</span>
                </div>
                <div className="trust-stat-body">
                  <span className="trust-stat-number">99.8%</span>
                  <span className="trust-stat-label">Statutory Compliance Record</span>
                </div>
                <div className="trust-stat-meta-row">
                  <span className="trust-stat-context">On-time zero-defect filings</span>
                  <span className="trust-stat-verified">
                    <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                    <span>SLA Backed</span>
                  </span>
                </div>
              </article>
            </div>
          </div>

          {/* Standalone Recessed Executive Strategy Console */}
          <div className="trust-cta-row">
            <div className="trust-cta-text">
              <span className="trust-cta-eyebrow">
                <span className="trust-cta-dot" aria-hidden="true"></span>
                <span>PARTNER STRATEGY DESK &bull; CONFIDENTIAL REVIEW</span>
              </span>
              <h4>Ready to insulate your enterprise from notices &amp; overpaid taxes?</h4>
              <p>Schedule a confidential 1-on-1 strategy session with our senior corporate practitioners.</p>
            </div>

            <div className="trust-cta-buttons">
              <Link to="/contact" className="btn-stat-primary" aria-label="Schedule Partner Review">
                <span className="btn-stat-calendar-wrap" aria-hidden="true">
                  <i className="fa-solid fa-calendar-check btn-stat-calendar-icon"></i>
                </span>
                <span className="btn-stat-label">Schedule Partner Review</span>
                <span className="btn-stat-arrow-wrap" aria-hidden="true">
                  <i className="fa-solid fa-arrow-right btn-stat-arrow-icon"></i>
                </span>
              </Link>

              <button type="button" className="btn-stat-whatsapp" onClick={handleWhatsAppChat} aria-label="Direct Advisory Chat">
                <i className="fa-brands fa-whatsapp btn-stat-wa-icon" aria-hidden="true"></i>
                <span className="btn-stat-label">Direct Advisory Chat</span>
                <span className="btn-stat-wa-dot" aria-hidden="true"></span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;