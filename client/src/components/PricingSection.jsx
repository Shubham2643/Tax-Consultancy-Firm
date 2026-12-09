import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getPricing } from '../api';
import useFetch from '../hooks/useFetch';
import './PricingSection.css';

const STATUTORY_RETAINERS = {
  'starter': {
    id: 'starter',
    code: 'TIER 01',
    roman: 'I',
    name: 'Foundational Practice Retainer',
    target: 'Sole Proprietors, Professionals & Emerging MSMEs',
    price: 2999,
    annualPrice: 2499,
    period: 'month',
    isPopular: false,
    badge: 'FOUNDATIONAL COMPLIANCE',
    roiIcon: 'fas fa-clock',
    roiBadge: 'Eliminates 15+ Hours of Monthly Bookkeeping',
    shortRoi: '15+ Hrs/Mo Saved',
    icon: 'fas fa-scale-unbalanced',
    tierClass: 'tier-card-emerald',
    categoryTag: 'FOUNDATIONAL',
    tierIcon: 'fas fa-feather-pointed',
    volumeChip: 'Up to 50 Vouchers / Mo',
    volumeIcon: 'fas fa-receipt',
    highlights: [
      'Up to 50 vouchers / month reconciled',
      'Monthly GSTR-1, 3B & Advance Tax',
      'Annual ITR-3/4 & 24-hour portal SLA',
    ],
    summary:
      'Essential statutory accounting, monthly GST compliance, and advance tax forecasting engineered for proprietorships and independent practitioners.',
    scopeCategories: [
      {
        discipline: 'Bookkeeping & Banking',
        items: [
          'Bookkeeping up to 50 vouchers/mo',
          'Automated bank ledger reconciliation',
          'Balance Sheet & Profit & Loss drafting',
        ],
      },
      {
        discipline: 'GST & Indirect Taxes',
        items: [
          'Monthly GSTR-1 & GSTR-3B return filing',
          'GSTR-2B input tax credit verification',
          'On-time 11th & 20th portal due dates',
        ],
      },
      {
        discipline: 'Direct Taxes & Advance Tax',
        items: [
          'Quarterly Advance Tax (Sec 208/211)',
          'Form 26AS & AIS credit verification',
          'Annual ITR-3 / ITR-4 return filing',
        ],
      },
      {
        discipline: 'Statutory Safeguards',
        items: [
          'Encrypted client cloud vault access',
          '24-Hour query portal response SLA',
          'Statutory late-fee protection promise',
        ],
      },
    ],
    ctaText: 'Retain Foundational Desk',
  },
  'growth': {
    id: 'growth',
    code: 'TIER 02',
    roman: 'II',
    name: 'Corporate & MSME Statutory Retainer',
    target: 'Private Limited Companies, Active LLPs & Trading MSMEs',
    price: 5999,
    annualPrice: 4999,
    period: 'month',
    isPopular: true,
    badge: 'THE FIRM BENCHMARK • MOST RETAINED',
    roiIcon: 'fas fa-coins',
    roiBadge: 'Recovers ~₹1.2L+ Blocked Input Tax Credit',
    shortRoi: '~₹1.2L+ ITC Recovery',
    icon: 'fas fa-building-columns',
    tierClass: 'tier-card-gold',
    categoryTag: 'FIRM BENCHMARK',
    tierIcon: 'fas fa-building-columns',
    volumeChip: 'Up to 150 Vouchers / Mo',
    volumeIcon: 'fas fa-box-archive',
    highlights: [
      'Up to 150 vouchers / month curated',
      'Algorithmic GSTR-2B ITC recovery',
      'Quarterly TDS & MCA AOC-4 / MGT-7',
    ],
    summary:
      'Complete accounting outsourcing, deep algorithmic GSTR-2B input tax reconciliation, quarterly TDS returns, annual ROC secretarial filings, and direct Senior Partner oversight.',
    scopeCategories: [
      {
        discipline: 'Full Ledger Outsourcing',
        items: [
          'Ledger curation up to 150 vouchers/mo',
          'Multi-bank & gateway reconciliation',
          'Monthly MIS & Cashflow Snapshot',
        ],
      },
      {
        discipline: 'Forensic GST & ITC Recovery',
        items: [
          'Algorithmic GSTR-2B ITC reconciliation',
          'Recovery of blocked Input Tax Credit',
          'Monthly GSTR-1, 3B & Quarterly IFF',
        ],
      },
      {
        discipline: 'Direct Taxes & Quarterly TDS',
        items: [
          'Quarterly Form 24Q & 26Q TDS returns',
          'TDS challan & Form 16/16A issuance',
          'Sec 143(1) defect notice defense',
        ],
      },
      {
        discipline: 'Secretarial & Partner Advisory',
        items: [
          'Annual MCA Form AOC-4 & MGT-7 filing',
          'Director DIR-3 KYC annual execution',
          'Priority Senior Partner WhatsApp line',
        ],
      },
    ],
    ctaText: 'Retain Corporate Mandate',
  },
  'enterprise': {
    id: 'enterprise',
    code: 'TIER 03',
    roman: 'III',
    name: 'Enterprise & Multi-State Retainer',
    target: 'Multi-Branch Corporates, Factories & Turnover > ₹5 Cr',
    price: 24999,
    annualPrice: 20999,
    period: 'month',
    isPopular: false,
    badge: 'ENTERPRISE AUDIT & CFO',
    roiIcon: 'fas fa-shield-halved',
    roiBadge: '100% Tax Audit Defense Coverage',
    shortRoi: '100% Audit Defense',
    icon: 'fas fa-shield-halved',
    tierClass: 'tier-card-sapphire',
    categoryTag: 'VIRTUAL CFO',
    tierIcon: 'fas fa-shield-halved',
    volumeChip: 'Uncapped Multi-Branch',
    volumeIcon: 'fas fa-network-wired',
    highlights: [
      'Uncapped multi-branch ledger curation',
      'Multi-GSTIN & Sec 44AB statutory audit',
      'Direct Senior Partner chamber triage',
    ],
    summary:
      'Turnkey financial leadership, Section 44AB statutory tax audit defense, multi-GSTIN cross-state consolidations, transfer pricing documentation, and appellate notice representation.',
    scopeCategories: [
      {
        discipline: 'Virtual CFO Leadership',
        items: [
          'Uncapped multi-branch ledger curation',
          'Executive MIS & working capital review',
          'Monthly Senior Partner strategy review',
        ],
      },
      {
        discipline: 'Multi-State GST & Consolidations',
        items: [
          'Multi-GSTIN state-wise return filings',
          'Inter-branch cross-charge advisory',
          'Annual GST Audit (GSTR-9 & 9C docket)',
        ],
      },
      {
        discipline: 'Direct Tax Audit & Corporate Filings',
        items: [
          'Corporate ITR-6 / ITR-5 direct filing',
          'Sec 44AB Tax Audit Form 3CA/3CB-3CD',
          'Advance tax & withholding modeling',
        ],
      },
      {
        discipline: 'Notice Defense & Regulatory SLA',
        items: [
          'Sec 143(3), 148 & ASMT-10 notice defense',
          'Transfer pricing & cross-border dossier',
          'Dedicated Senior Partner chamber triage',
        ],
      },
    ],
    ctaText: 'Engage Enterprise Retainer',
  },
  'incorporation': {
    id: 'incorporation',
    code: 'TIER 04',
    roman: 'IV',
    name: 'Turnkey Corporate Incorporation Retainer',
    target: 'New Startups, Foreign Subsidiaries & Expanding Ventures',
    price: 49999,
    annualPrice: 49999,
    period: 'one-time',
    isPopular: false,
    badge: 'ONE-TIME STATUTORY SETUP',
    roiIcon: 'fas fa-bolt',
    roiBadge: '5–7 Day Guaranteed Entity Incorporation',
    shortRoi: '5–7 Day Setup',
    icon: 'fas fa-stamp',
    tierClass: 'tier-card-amethyst',
    categoryTag: 'TURNKEY SETUP',
    tierIcon: 'fas fa-stamp',
    volumeChip: '5–7 Day SPICe+ Setup',
    volumeIcon: 'fas fa-bolt',
    highlights: [
      '5–7 day MCA SPICe+ entity formation',
      '2 Class-3 DSCs, DINs, PAN & TAN',
      'DPIIT Sec 80-IAC + 60-day desk',
    ],
    summary:
      'Complete legal entity formation under MCA SPICe+, 2 Class-3 hardware cryptographic DSCs, DINs, PAN/TAN, DPIIT 80-IAC tax exemption, and complimentary 60-day post-incorporation compliance desk.',
    scopeCategories: [
      {
        discipline: 'Corporate Legal Charter',
        items: [
          'MCA SPICe+ name approval & filing',
          'Tailored MoA & AoA charter drafting',
          'Stamp duty & incorporation certificate',
        ],
      },
      {
        discipline: 'Cryptographic Credentials',
        items: [
          '2 Class-3 USB hardware DSC tokens',
          '2 Director Identification Numbers (DIN)',
          'Corporate PAN, TAN, EPFO & ESIC setup',
        ],
      },
      {
        discipline: 'Tax Exemptions & Clearances',
        items: [
          'DPIIT Startup 80-IAC tax exemption',
          'GSTIN registration within 3 days',
          'State Professional Tax registration',
        ],
      },
      {
        discipline: 'Post-Formation Governance',
        items: [
          'Zero-balance corporate bank setup',
          'Board minutes & statutory registers',
          '60-day complimentary compliance desk',
        ],
      },
    ],
    ctaText: 'Execute Turnkey Incorporation',
  },
};

const PricingSection = () => {
  const { data: response } = useFetch(getPricing);
  const navigate = useNavigate();

  // Billing Cycle Toggle: 'monthly' | 'annual'
  const [billingCycle, setBillingCycle] = useState('annual');

  // Interactive Scope Estimator State
  const [estimatorVolume, setEstimatorVolume] = useState('medium'); // low | medium | high | enterprise
  const [estimatorType, setEstimatorType] = useState('pvt_ltd'); // prop | pvt_ltd | enterprise

  // Dynamic Plans mapping with database fallback
  const dynamicPlans = useMemo(() => {
    if (!response?.data || !Array.isArray(response.data) || response.data.length === 0) {
      return STATUTORY_RETAINERS;
    }
    const merged = { ...STATUTORY_RETAINERS };
    response.data.forEach((p) => {
      const lower = (p.name || '').toLowerCase();
      let key = null;
      if (lower.includes('incorporat') || lower.includes('turnkey')) {
        key = 'incorporation';
      } else if (lower.includes('enterprise') || lower.includes('cfo') || lower.includes('premium')) {
        key = 'enterprise';
      } else if (lower.includes('corporate') || lower.includes('msme') || lower.includes('growth') || lower.includes('standard')) {
        key = 'growth';
      } else if (lower.includes('foundational') || lower.includes('basic') || lower.includes('starter')) {
        key = 'starter';
      }

      if (key && merged[key] && typeof p.price === 'number') {
        const defaultPlan = STATUTORY_RETAINERS[key];
        const annual =
          merged[key].period !== 'month'
            ? p.price
            : p.price === defaultPlan.price
              ? defaultPlan.annualPrice
              : Math.round(p.price * 0.82);

        merged[key] = {
          ...merged[key],
          price: p.price,
          annualPrice: annual,
        };
      }
    });
    return merged;
  }, [response]);

  const planKeys = useMemo(() => Object.keys(dynamicPlans), [dynamicPlans]);

  // Active selected plan key
  const [selectedPlanKey, setSelectedPlanKey] = useState('growth');

  const activePlan = dynamicPlans[selectedPlanKey] || dynamicPlans['growth'];

  const isMonthlyPlan = activePlan.period === 'month';
  const isAnnualMode = billingCycle === 'annual' && isMonthlyPlan;
  const currentPrice = isAnnualMode ? activePlan.annualPrice : activePlan.price;
  const originalPrice = activePlan.price;
  const annualSavings = isMonthlyPlan ? (originalPrice - currentPrice) * 12 : 0;

  const handleSelectPlan = (planName) => {
    const cycleSuffix = isAnnualMode ? ' (Annual Retainer Mandate)' : isMonthlyPlan ? ' (Monthly Retainer Mandate)' : ' (One-Time Formation Mandate)';
    navigate('/contact', { state: { planName: `${planName}${cycleSuffix}` } });
  };

  const handleWhatsAppQuote = () => {
    const periodLabel = isAnnualMode ? 'mo (billed annually)' : activePlan.period === 'month' ? 'mo' : 'one-time';
    const text = `Hello Shree Chamunda Associates, I would like to consult regarding the ${activePlan.name} (₹${currentPrice.toLocaleString('en-IN')}/${periodLabel}) for our statutory compliance mandate.`;
    window.open(`https://wa.me/919510984735?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  // Scope Estimator recommendation
  const getRecommendedPlanKey = (entityType, volumeLevel) => {
    if (entityType === 'prop' && volumeLevel === 'low') return 'starter';
    if (entityType === 'enterprise' || volumeLevel === 'enterprise' || volumeLevel === 'high') return 'enterprise';
    return 'growth';
  };

  const recommendedKey = useMemo(
    () => getRecommendedPlanKey(estimatorType, estimatorVolume),
    [estimatorType, estimatorVolume]
  );

  const handleEstimatorTypeClick = (type) => {
    setEstimatorType(type);
    setSelectedPlanKey(getRecommendedPlanKey(type, estimatorVolume));
  };

  const handleEstimatorVolumeClick = (volume) => {
    setEstimatorVolume(volume);
    setSelectedPlanKey(getRecommendedPlanKey(estimatorType, volume));
  };

  return (
    <section className="statutory-retainers-section" id="pricing-section">
      {/* Top Accent Line */}
      <div className="retainers-top-accent-line" aria-hidden="true"></div>

      {/* Subtle Architectural Pinstripe Background */}
      <div className="retainers-pinstripe-bg" aria-hidden="true"></div>

      <div className="container retainers-container">
        {/* Chambers Editorial Header */}
        <div className="retainers-header text-center">
          <span className="header-watermark" aria-hidden="true">RETAINERS</span>
          <div className="luxury-header-halo" aria-hidden="true"></div>
          <div className="retainers-eyebrow-badge">
            <span className="badge-index-chip">04</span>
            <span className="retainers-live-dot" aria-hidden="true"></span>
            <i className="fas fa-landmark" aria-hidden="true"></i>
            <span>PRACTICE GOVERNANCE &bull; STATUTORY RETAINERS</span>
          </div>

          <h2 className="retainers-main-title">
            Predictable Retainers, <br />
            <span className="title-gradient-gold">Absolute Precision.</span>
          </h2>

          <p className="retainers-lead-text">
            Scope-locked statutory tax retainers governing direct tax, GST audit, ROC secretarial compliance,
            and scrutiny representation under strict regulatory practice ethics. Zero billing surprises.
          </p>

          <div className="header-assurance-strip">
            <span className="assurance-pill">
              <i className="fa-solid fa-lock"></i> 100% Scope-Locked Mandates
            </span>
            <span className="assurance-pill">
              <i className="fa-solid fa-shield-halved" aria-hidden="true"></i> Zero Surprise Surcharges
            </span>
            <span className="assurance-pill">
              <i className="fa-solid fa-receipt"></i> 18% ITC Claimable Invoices
            </span>
          </div>

          {/* Institutional Fiscal Commitment Toggle */}
          <div className="retainers-billing-selector-wrap">
            <div className="retainers-billing-pill" role="radiogroup" aria-label="Retainer Commitment Frequency">
              <button
                type="button"
                role="radio"
                className={`billing-btn ${billingCycle === 'monthly' ? 'active' : ''}`}
                onClick={() => setBillingCycle('monthly')}
                aria-checked={billingCycle === 'monthly'}
              >
                <span>Monthly Retainer</span>
              </button>

              <button
                type="button"
                role="radio"
                className={`billing-btn ${billingCycle === 'annual' ? 'active' : ''}`}
                onClick={() => setBillingCycle('annual')}
                aria-checked={billingCycle === 'annual'}
              >
                <span>Annual Statutory Mandate</span>
                <span className="billing-save-chip">Save 18% &bull; 2 Months Complimentary</span>
              </button>
            </div>
            <span className="billing-tax-footnote">
              <i className="fas fa-receipt"></i> 100% Tax Invoiced &bull; Corporate clients claim 18% GST Input Tax Credit back
            </span>
          </div>
        </div>

        {/* 4 Retainer Mandates Architectural Selector Grid */}
        <div className="retainers-tier-selector-grid" role="tablist" aria-label="Statutory Retainer Tiers">
          {planKeys.map((key, keyIdx) => {
            const plan = dynamicPlans[key];
            const isSelected = selectedPlanKey === key;
            const tabIsMonthly = plan.period === 'month';
            const tabPrice = (billingCycle === 'annual' && tabIsMonthly) ? plan.annualPrice : plan.price;
            const showDiscount = billingCycle === 'annual' && tabIsMonthly;

            return (
              <div
                key={key}
                role="tab"
                tabIndex={isSelected ? 0 : -1}
                aria-selected={isSelected}
                className={`tier-selector-card ${plan.isPopular ? 'is-popular' : ''} ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedPlanKey(key)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedPlanKey(key);
                  } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    const next = planKeys[(keyIdx + 1) % planKeys.length];
                    setSelectedPlanKey(next);
                  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    const prev = planKeys[(keyIdx - 1 + planKeys.length) % planKeys.length];
                    setSelectedPlanKey(prev);
                  } else if (e.key === 'Home') {
                    e.preventDefault();
                    setSelectedPlanKey(planKeys[0]);
                  } else if (e.key === 'End') {
                    e.preventDefault();
                    setSelectedPlanKey(planKeys[planKeys.length - 1]);
                  }
                }}
              >
                {/* Row 1: Cohesive Icon Anchor + Stacked Code/Label + Benchmark Tag */}
                <div className="tier-header-row">
                  <div className="tier-header-identity">
                    <div className="tier-icon-badge" aria-hidden="true">
                      <i className={plan.tierIcon}></i>
                    </div>
                    <div className="tier-header-meta">
                      <span className="tier-code-chip">{plan.code}</span>
                      <span className="tier-category-label">
                        {plan.id === 'growth' ? 'BENCHMARK' : plan.categoryTag}
                      </span>
                    </div>
                  </div>

                  {plan.isPopular ? (
                    <span className="tier-benchmark-pill">
                      <span className="benchmark-dot" aria-hidden="true"></span>
                      <span>Popular</span>
                    </span>
                  ) : (
                    <div
                      className={`tier-radio-btn ${isSelected ? 'active' : 'idle'}`}
                      aria-hidden="true"
                    >
                      {isSelected ? <i className="fas fa-check"></i> : null}
                    </div>
                  )}
                </div>

                {/* Row 2: Mandate Headline & Audience */}
                <div className="tier-identity-block">
                  <h3 className="tier-mandate-title">{plan.name}</h3>
                  <p className="tier-target-copy">{plan.target}</p>
                </div>

                {/* Row 3: Recessed Commercial Price Stage */}
                <div className="tier-price-pod">
                  <div className="tier-price-row">
                    <span className="tier-currency-glyph">₹</span>
                    <span className="tier-amount-digits">{tabPrice.toLocaleString('en-IN')}</span>
                    <span className="tier-cadence-inline">/{tabIsMonthly ? 'mo' : 'one-time'}</span>
                  </div>

                  <div className="tier-billing-meta">
                    {showDiscount ? (
                      <>
                        <s className="tier-struck-rate">₹{plan.price.toLocaleString('en-IN')}/mo</s>
                        <span className="tier-save-chip">Save 18% &bull; Annual</span>
                      </>
                    ) : tabIsMonthly ? (
                      <span className="tier-cadence-note">Fixed monthly retainer</span>
                    ) : (
                      <span className="tier-cadence-note">Turnkey formation &bull; All-inclusive</span>
                    )}
                  </div>
                </div>

                {/* Row 4: Scannable Core Highlights */}
                <ul className="tier-highlights-list">
                  {(plan.highlights || []).map((hl, idx) => (
                    <li key={idx}>
                      <i className="fas fa-circle-check" aria-hidden="true"></i>
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>

                {/* Row 5: Action Footer */}
                <div className="tier-footer-action">
                  {isSelected ? (
                    <div className="tier-action-btn active-btn">
                      <i className="fas fa-circle-check" aria-hidden="true"></i>
                      <span>Selected Plan</span>
                      <i className="fas fa-arrow-down tier-btn-dir" aria-hidden="true"></i>
                    </div>
                  ) : (
                    <div className="tier-action-btn idle-btn">
                      <span>Inspect Scope</span>
                      <i className="fas fa-arrow-right tier-btn-dir" aria-hidden="true"></i>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Sovereign Mandate Specification Folio */}
        <div
          id="retainers-specification-docket"
          className="retainers-specification-docket"
        >
          {/* Engraved Top Architectural Masthead */}
          <div className="folio-masthead">
            <div className="folio-masthead-left">
              <span className="folio-diamond" aria-hidden="true"></span>
              <span className="folio-masthead-label">MANDATE SPECIFICATION DOSSIER</span>
              <span className="folio-masthead-sep" aria-hidden="true">&middot;</span>
              <span className="folio-code-chip">{activePlan.code}</span>
              <span className="folio-masthead-badge">{activePlan.badge}</span>
            </div>

            <div className="folio-masthead-right">
              <i className="fas fa-shield-halved" aria-hidden="true"></i>
              <span>Senior Partner Governance &bull; {activePlan.scopeCategories.length} Core Disciplines</span>
            </div>
          </div>

          {/* Asymmetric Architectural Split: 2x2 Discipline Stage + Sculpted Investment Plinth */}
          <div className="folio-main-grid">
            {/* Left Stage: Identity Lead + 2x2 Tactile Scope Pillars + Assurance Bar */}
            <div className="folio-scope-stage">
              <div className="folio-identity-lead">
                <h3 className="folio-mandate-title">{activePlan.name}</h3>
                <p className="folio-target-line">
                  <i className="fas fa-building" aria-hidden="true"></i>
                  <span>Structured for <strong>{activePlan.target}</strong></span>
                </p>
                <p className="folio-summary-statement">{activePlan.summary}</p>
              </div>

              <div className="folio-disciplines-grid">
                {activePlan.scopeCategories.map((cat, idx) => {
                  const pillarIcons = ['fa-book-open', 'fa-scale-balanced', 'fa-landmark', 'fa-user-tie'];
                  const iconClass = pillarIcons[idx % pillarIcons.length];
                  return (
                    <div key={idx} className="folio-pillar-card">
                      <div className="folio-pillar-head">
                        <div className="folio-pillar-title-group">
                          <span className="folio-pillar-index">0{idx + 1}</span>
                          <h4 className="folio-pillar-name">{cat.discipline}</h4>
                        </div>
                        <span className="folio-pillar-icon" aria-hidden="true">
                          <i className={`fas ${iconClass}`}></i>
                        </span>
                      </div>

                      <ul className="folio-pillar-list">
                        {cat.items.map((item, iIdx) => (
                          <li key={iIdx} className="folio-pillar-item">
                            <i className="fas fa-check" aria-hidden="true"></i>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              <div className="folio-assurance-ribbon">
                <span>
                  <i className="fas fa-user-tie" aria-hidden="true"></i>
                  <span>Senior Tax Partner Oversight</span>
                </span>
                <span className="folio-ribbon-dot" aria-hidden="true">&bull;</span>
                <span>
                  <i className="fas fa-vault" aria-hidden="true"></i>
                  <span>ISO 27001 Encrypted Vault</span>
                </span>
                <span className="folio-ribbon-dot" aria-hidden="true">&bull;</span>
                <span>
                  <i className="fas fa-scale-balanced" aria-hidden="true"></i>
                  <span>Sec 143(1) Defense Included</span>
                </span>
              </div>
            </div>

            {/* Right Pedestal: Private Client Investment Plinth */}
            <div className="folio-investment-plinth">
              <div className="folio-plinth-top">
                <div className="folio-plinth-eyebrow">
                  <span className="plinth-label">
                    {isAnnualMode ? 'ANNUAL INVESTMENT' : isMonthlyPlan ? 'MONTHLY RETAINER' : 'TURNKEY ENGAGEMENT'}
                  </span>
                  {isAnnualMode ? (
                    <span className="plinth-save-pill">Save 18%</span>
                  ) : (
                    <span className="plinth-save-pill neutral">
                      {isMonthlyPlan ? 'Fixed Fee' : 'All-Inclusive'}
                    </span>
                  )}
                </div>

                <div className="folio-plinth-price">
                  <span className="plinth-currency">₹</span>
                  <span className="plinth-digits">{currentPrice.toLocaleString('en-IN')}</span>
                  <span className="plinth-cadence">/{isMonthlyPlan ? 'mo' : 'one-time'}</span>
                </div>

                <div className="folio-plinth-subline">
                  {isAnnualMode && annualSavings > 0 ? (
                    <>
                      <s className="plinth-struck">₹{originalPrice.toLocaleString('en-IN')}/mo</s>
                      <span aria-hidden="true">&bull;</span>
                      <span className="plinth-savings-note">
                        Preserves <strong>₹{annualSavings.toLocaleString('en-IN')}/yr</strong>
                      </span>
                    </>
                  ) : isMonthlyPlan ? (
                    <span>Zero hidden advisory surcharges</span>
                  ) : (
                    <span>Complete end-to-end corporate incorporation</span>
                  )}
                </div>
              </div>

              <div className="folio-plinth-ledger">
                <div className="plinth-spec-row">
                  <span className="plinth-spec-key">
                    {isMonthlyPlan ? 'Volume Capacity' : 'Execution Horizon'}
                  </span>
                  <strong className="plinth-spec-val">{activePlan.volumeChip}</strong>
                </div>
                <div className="plinth-spec-row">
                  <span className="plinth-spec-key">
                    {isMonthlyPlan ? 'Estimated Yield' : 'Completion SLA'}
                  </span>
                  <strong className="plinth-spec-val emerald">{activePlan.shortRoi || activePlan.roiBadge}</strong>
                </div>
                <div className="plinth-spec-row">
                  <span className="plinth-spec-key">Quality Standard</span>
                  <strong className="plinth-spec-val gold">
                    <i className="fas fa-award" aria-hidden="true"></i>
                    <span>Statutory Review</span>
                  </strong>
                </div>
                <div className="plinth-spec-row">
                  <span className="plinth-spec-key">Billing Credit</span>
                  <strong className="plinth-spec-val">100% GST &middot; 18% ITC</strong>
                </div>
              </div>

              <div className="folio-plinth-actions">
                <button
                  type="button"
                  className="btn-folio-retain"
                  onClick={() => handleSelectPlan(activePlan.name)}
                >
                  <i className="fas fa-file-signature" aria-hidden="true"></i>
                  <span>{activePlan.ctaText}</span>
                  <i className="fas fa-arrow-right btn-folio-arrow" aria-hidden="true"></i>
                </button>

                <button
                  type="button"
                  className="btn-folio-whatsapp"
                  onClick={handleWhatsAppQuote}
                  title="Consult Senior Advisor on WhatsApp"
                >
                  <i className="fab fa-whatsapp" aria-hidden="true"></i>
                  <span>Consult Advisor on WhatsApp</span>
                </button>

                <div className="folio-plinth-seal">
                  <i className="fas fa-lock" aria-hidden="true"></i>
                  <span>Strict NDA &bull; Immediate Conflict Check</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bespoke Statutory Fit Configurator */}
        <section className="retainers-scope-estimator-box" aria-label="Statutory Fit Configurator">
          {/* Open Architectural Masthead Strip */}
          <div className="calibrator-masthead">
            <div className="calibrator-masthead-copy">
              <div className="calibrator-eyebrow-row">
                <span className="calibrator-eyebrow-dot" aria-hidden="true"></span>
                <span className="calibrator-code-tag">STATUTORY FIT CONFIGURATOR</span>
                <span className="calibrator-eyebrow-sep" aria-hidden="true">&bull;</span>
                <span className="calibrator-eyebrow-note">MANDATE BENCHMARK ENGINE</span>
              </div>
              <h3 className="calibrator-heading">Configure Your Compliance Mandate Profile</h3>
              <p className="calibrator-sub">
                Specify your legal entity charter and monthly invoice velocity to calibrate the optimal statutory retainer tier.
              </p>
            </div>

            <div className="calibrator-live-pill">
              <span className="calibrator-live-dot" aria-hidden="true"></span>
              <span>Live Tier Calibration</span>
            </div>
          </div>

          {/* Asymmetric 2-Column Interactive Bento Studio */}
          {(() => {
            const recPlan = dynamicPlans[recommendedKey];
            const recMonthly = recPlan.period === 'month';
            const recAnnualMode = billingCycle === 'annual' && recMonthly;
            const recPrice = recAnnualMode ? recPlan.annualPrice : recPlan.price;
            const isSynced = selectedPlanKey === recommendedKey;
            const entityNames = {
              prop: 'Proprietorship / HUF',
              pvt_ltd: 'Pvt Ltd / LLP / MSME',
              enterprise: 'Multi-State > ₹5 Cr',
            };
            const focusDocket = () => {
              setSelectedPlanKey(recommendedKey);
              document.getElementById('retainers-specification-docket')?.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
              });
            };
            const engageRecommended = () => {
              const suffix = recAnnualMode
                ? ' (Annual Retainer Mandate)'
                : recMonthly
                  ? ' (Monthly Retainer Mandate)'
                  : ' (One-Time Formation Mandate)';
              navigate('/contact', { state: { planName: `${recPlan.name}${suffix}` } });
            };

            return (
              <div className="calibrator-studio-grid">
                {/* Left Bento Panel: Interactive Entity & Velocity Controls */}
                <div className="calibrator-controls-panel">
                  {/* Stage I: Legal Entity Charter */}
                  <div className="calibrator-stage">
                    <div className="calibrator-stage-header">
                      <span className="stage-num">01</span>
                      <span className="stage-title">Legal Entity Charter</span>
                      <span className="stage-hint">Select organization structure</span>
                    </div>

                    <div className="calibrator-plaques cols-3" role="group" aria-label="Legal Entity Charter">
                      <button
                        type="button"
                        className={`calibrator-plaque ${estimatorType === 'prop' ? 'active' : ''}`}
                        onClick={() => handleEstimatorTypeClick('prop')}
                        aria-pressed={estimatorType === 'prop'}
                      >
                        <div className="plaque-top">
                          <span className="plaque-icon" aria-hidden="true">
                            <i className="fas fa-user-tie"></i>
                          </span>
                          <div className="plaque-code-group">
                            <span className="plaque-code">IND / HUF</span>
                            {estimatorType === 'prop' && (
                              <i className="fas fa-circle-check plaque-check-icon" aria-hidden="true"></i>
                            )}
                          </div>
                        </div>
                        <div className="plaque-title">Proprietorship</div>
                        <div className="plaque-desc">Founders, professionals &amp; emerging practices</div>
                      </button>

                      <button
                        type="button"
                        className={`calibrator-plaque ${estimatorType === 'pvt_ltd' ? 'active' : ''}`}
                        onClick={() => handleEstimatorTypeClick('pvt_ltd')}
                        aria-pressed={estimatorType === 'pvt_ltd'}
                      >
                        <div className="plaque-top">
                          <span className="plaque-icon" aria-hidden="true">
                            <i className="fas fa-building"></i>
                          </span>
                          <div className="plaque-code-group">
                            <span className="plaque-code">CORP / LLP</span>
                            {estimatorType === 'pvt_ltd' && (
                              <i className="fas fa-circle-check plaque-check-icon" aria-hidden="true"></i>
                            )}
                          </div>
                        </div>
                        <div className="plaque-title">Pvt Ltd / LLP / MSME</div>
                        <div className="plaque-desc">Private companies, active LLPs &amp; trading firms</div>
                      </button>

                      <button
                        type="button"
                        className={`calibrator-plaque ${estimatorType === 'enterprise' ? 'active' : ''}`}
                        onClick={() => handleEstimatorTypeClick('enterprise')}
                        aria-pressed={estimatorType === 'enterprise'}
                      >
                        <div className="plaque-top">
                          <span className="plaque-icon" aria-hidden="true">
                            <i className="fas fa-network-wired"></i>
                          </span>
                          <div className="plaque-code-group">
                            <span className="plaque-code">ENTERPRISE</span>
                            {estimatorType === 'enterprise' && (
                              <i className="fas fa-circle-check plaque-check-icon" aria-hidden="true"></i>
                            )}
                          </div>
                        </div>
                        <div className="plaque-title">Multi-State &gt; ₹5 Cr</div>
                        <div className="plaque-desc">Multi-GSTIN plants &amp; Sec 44AB statutory audits</div>
                      </button>
                    </div>
                  </div>

                  <div className="calibrator-stage-divider" aria-hidden="true"></div>

                  {/* Stage II: Precision 2x2 Volume Scale Nodes */}
                  <div className="calibrator-stage">
                    <div className="calibrator-stage-header">
                      <span className="stage-num">02</span>
                      <span className="stage-title">Monthly Invoice &amp; Voucher Velocity</span>
                      <span className="stage-hint">Monthly sales, purchase &amp; bank entries</span>
                    </div>

                    <div className="calibrator-scales cols-2" role="group" aria-label="Monthly Invoice and Voucher Volume">
                      <button
                        type="button"
                        className={`calibrator-scale-node ${estimatorVolume === 'low' ? 'active' : ''}`}
                        onClick={() => handleEstimatorVolumeClick('low')}
                        aria-pressed={estimatorVolume === 'low'}
                      >
                        <div className="scale-top-row">
                          <div className="scale-metric-row">
                            <span className="scale-value">&le; 50</span>
                            <span className="scale-unit">Vouchers / Mo</span>
                          </div>
                          {estimatorVolume === 'low' ? (
                            <i className="fas fa-circle-check scale-check-icon" aria-hidden="true"></i>
                          ) : (
                            <span className="scale-tier-hint">Tier 01</span>
                          )}
                        </div>
                        <span className="scale-caption">Lean Operational Ledger</span>
                      </button>

                      <button
                        type="button"
                        className={`calibrator-scale-node ${estimatorVolume === 'medium' ? 'active' : ''}`}
                        onClick={() => handleEstimatorVolumeClick('medium')}
                        aria-pressed={estimatorVolume === 'medium'}
                      >
                        <div className="scale-top-row">
                          <div className="scale-metric-row">
                            <span className="scale-value">50 &ndash; 150</span>
                            <span className="scale-unit">Vouchers / Mo</span>
                          </div>
                          {estimatorVolume === 'medium' ? (
                            <i className="fas fa-circle-check scale-check-icon" aria-hidden="true"></i>
                          ) : (
                            <span className="scale-tier-hint">Tier 02</span>
                          )}
                        </div>
                        <span className="scale-caption">Standard Growth Cycle</span>
                      </button>

                      <button
                        type="button"
                        className={`calibrator-scale-node ${estimatorVolume === 'high' ? 'active' : ''}`}
                        onClick={() => handleEstimatorVolumeClick('high')}
                        aria-pressed={estimatorVolume === 'high'}
                      >
                        <div className="scale-top-row">
                          <div className="scale-metric-row">
                            <span className="scale-value">150 &ndash; 500</span>
                            <span className="scale-unit">Vouchers / Mo</span>
                          </div>
                          {estimatorVolume === 'high' ? (
                            <i className="fas fa-circle-check scale-check-icon" aria-hidden="true"></i>
                          ) : (
                            <span className="scale-tier-hint">Tier 03</span>
                          )}
                        </div>
                        <span className="scale-caption">High-Volume Commerce</span>
                      </button>

                      <button
                        type="button"
                        className={`calibrator-scale-node ${estimatorVolume === 'enterprise' ? 'active' : ''}`}
                        onClick={() => handleEstimatorVolumeClick('enterprise')}
                        aria-pressed={estimatorVolume === 'enterprise'}
                      >
                        <div className="scale-top-row">
                          <div className="scale-metric-row">
                            <span className="scale-value">500+</span>
                            <span className="scale-unit">Multi-Branch</span>
                          </div>
                          {estimatorVolume === 'enterprise' ? (
                            <i className="fas fa-circle-check scale-check-icon" aria-hidden="true"></i>
                          ) : (
                            <span className="scale-tier-hint">Tier 03</span>
                          )}
                        </div>
                        <span className="scale-caption">Consolidated Enterprise Desk</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Bento Panel: Calibrated Retainer Output Plinth */}
                <aside className="calibrator-verdict-panel" aria-live="polite">
                  <div className="verdict-card-head">
                    <div className={`verdict-eyebrow ${isSynced ? '' : 'pending'}`}>
                      <span className="verdict-dot" aria-hidden="true"></span>
                      <span>{isSynced ? 'SYNCED TO DOSSIER ABOVE' : 'CALIBRATED FIT READY'}</span>
                    </div>
                    <span className="verdict-tier-code">{recPlan.code}</span>
                  </div>

                  <div className="verdict-identity-stage">
                    <span className="verdict-category-kicker">{recPlan.categoryTag} MANDATE</span>
                    <h4 className="verdict-plan-name">{recPlan.name}</h4>
                    <p className="verdict-target-desc">{recPlan.target}</p>
                  </div>

                  <div className="verdict-price-pod">
                    <div className="verdict-price-line">
                      <span className="verdict-currency">₹</span>
                      <span className="verdict-digits">{recPrice.toLocaleString('en-IN')}</span>
                      <span className="verdict-cadence">/{recMonthly ? 'mo' : 'one-time'}</span>
                    </div>
                    <span className={`verdict-billing-pill ${recAnnualMode ? 'annual' : ''}`}>
                      {recMonthly
                        ? recAnnualMode
                          ? 'Billed annually · Save 18%'
                          : 'Standard monthly cycle'
                        : 'Single turnkey setup'}
                    </span>
                  </div>

                  <div className="verdict-spec-ledger">
                    <div className="verdict-spec-row">
                      <span className="verdict-spec-key">Entity Charter</span>
                      <strong className="verdict-spec-val">{entityNames[estimatorType]}</strong>
                    </div>
                    <div className="verdict-spec-row">
                      <span className="verdict-spec-key">Monthly Scope</span>
                      <strong className="verdict-spec-val">{recPlan.volumeChip}</strong>
                    </div>
                    <div className="verdict-spec-row">
                      <span className="verdict-spec-key">Benchmark ROI</span>
                      <strong className="verdict-spec-val is-roi">{recPlan.shortRoi}</strong>
                    </div>
                  </div>

                  <div className="verdict-actions-stack">
                    <button
                      type="button"
                      className="btn-calibrator-apply"
                      onClick={focusDocket}
                      title={isSynced ? `Inspect ${recPlan.code} dossier above` : `Switch dossier above to ${recPlan.code}`}
                    >
                      <span>{isSynced ? `Inspect ${recPlan.code} Dossier` : `Apply ${recPlan.code} to Dossier`}</span>
                      <i className="fas fa-arrow-up" aria-hidden="true"></i>
                    </button>

                    <button
                      type="button"
                      className="btn-calibrator-engage"
                      onClick={engageRecommended}
                    >
                      <span>Engage {recPlan.code} Retainer</span>
                      <i className="fas fa-arrow-right" aria-hidden="true"></i>
                    </button>
                  </div>
                </aside>
              </div>
            );
          })()}
        </section>

        {/* Universal Statutory Retainer Safeguards Strip */}
        <div className="retainers-safeguards-strip">
          <div className="safeguard-strip-card safeguard-emerald">
            <div className="safeguard-card-header">
              <div className="safeguard-strip-icon" aria-hidden="true">
                <i className="fas fa-shield-halved"></i>
              </div>
              <span className="safeguard-badge">SLA 100%</span>
            </div>
            <div className="safeguard-card-body">
              <h4 className="safeguard-heading">Zero-Penalty Guarantee</h4>
              <p className="safeguard-description">
                100% on-time statutory filing promise across GST and Direct Taxes under legal firm indemnity.
              </p>
            </div>
            <div className="safeguard-card-footer">
              <i className="fas fa-circle-check" aria-hidden="true"></i>
              <span>100% Audit Indemnity</span>
            </div>
          </div>

          <div className="safeguard-strip-card safeguard-gold">
            <div className="safeguard-card-header">
              <div className="safeguard-strip-icon" aria-hidden="true">
                <i className="fas fa-user-check"></i>
              </div>
              <span className="safeguard-badge">PARTNER REVIEW</span>
            </div>
            <div className="safeguard-card-body">
              <h4 className="safeguard-heading">Dual Partner Oversight</h4>
              <p className="safeguard-description">
                Every calculation and return undergoes strict two-tier verification by a senior Practice Partner.
              </p>
            </div>
            <div className="safeguard-card-footer">
              <i className="fas fa-circle-check" aria-hidden="true"></i>
              <span>Four-Eye Audit Protocol</span>
            </div>
          </div>

          <div className="safeguard-strip-card safeguard-cyan">
            <div className="safeguard-card-header">
              <div className="safeguard-strip-icon" aria-hidden="true">
                <i className="fas fa-lock"></i>
              </div>
              <span className="safeguard-badge">SEC 128</span>
            </div>
            <div className="safeguard-card-body">
              <h4 className="safeguard-heading">Bank-Grade Vault Custody</h4>
              <p className="safeguard-description">
                Section 128 mandatory 8-year statutory archive with secure cryptographic retention.
              </p>
            </div>
            <div className="safeguard-card-footer">
              <i className="fas fa-circle-check" aria-hidden="true"></i>
              <span>8-Year MCA Retention</span>
            </div>
          </div>

          <div className="safeguard-strip-card safeguard-violet">
            <div className="safeguard-card-header">
              <div className="safeguard-strip-icon" aria-hidden="true">
                <i className="fas fa-file-invoice"></i>
              </div>
              <span className="safeguard-badge">FULL ITC</span>
            </div>
            <div className="safeguard-card-body">
              <h4 className="safeguard-heading">18% GST Input Credit</h4>
              <p className="safeguard-description">
                Full tax-compliant B2B invoices allowing 100% seamless ITC recovery on your monthly portal.
              </p>
            </div>
            <div className="safeguard-card-footer">
              <i className="fas fa-circle-check" aria-hidden="true"></i>
              <span>GSTR-2B Auto-Reconciled</span>
            </div>
          </div>
        </div>

        {/* Bespoke Enterprise Multi-State RFP Console */}
        <div className="retainers-custom-rfp-banner">
          <div className="rfp-banner-content">
            <div className="rfp-banner-text">
              <div className="rfp-text-main">
                <div className="rfp-prestige-badge">
                  <span className="rfp-prestige-dot" aria-hidden="true"></span>
                  <span>EXECUTIVE DESK &bull; CONFIDENTIAL PARTNER CONSULTATION</span>
                </div>

                <h3 className="rfp-title">
                  Require a <span className="rfp-gold-gradient">Multi-State GST Retainer</span> <br className="rfp-title-break" />
                  or Section 44AB Tax Audit?
                </h3>

                <p className="rfp-description">
                  We engineer tailor-made statutory retainers for manufacturing plants, export units, hospitality chains &amp; multi-entity groups across Gujarat and Maharashtra.
                </p>
              </div>

              <div className="rfp-pillars-strip">
                <div className="rfp-pillar-item">
                  <span className="rfp-pillar-icon" aria-hidden="true">
                    <i className="fas fa-network-wired"></i>
                  </span>
                  <span>Multi-GSTIN &amp; Branch Audits</span>
                </div>
                <div className="rfp-pillar-item">
                  <span className="rfp-pillar-icon" aria-hidden="true">
                    <i className="fas fa-user-shield"></i>
                  </span>
                  <span>Direct Senior Partner Line</span>
                </div>
                <div className="rfp-pillar-item">
                  <span className="rfp-pillar-icon" aria-hidden="true">
                    <i className="fas fa-file-contract"></i>
                  </span>
                  <span>Mutual NDA &amp; Conflict Check</span>
                </div>
              </div>
            </div>

            <div className="rfp-banner-actions">
              <div className="rfp-pod-header">
                <span className="rfp-pod-label">BESPOKE MANDATE DESK</span>
                <span className="rfp-pod-sla">
                  <span className="rfp-sla-dot" aria-hidden="true"></span>
                  <span>24h Turnaround</span>
                </span>
              </div>

              <div className="rfp-pod-buttons">
                <Link to="/contact" className="btn-rfp-primary" aria-label="Request Custom Retainer RFP">
                  <span className="btn-rfp-icon-wrap" aria-hidden="true">
                    <i className="fas fa-file-signature"></i>
                  </span>
                  <span className="btn-rfp-label">Request Custom Retainer RFP</span>
                  <span className="btn-rfp-arrow-wrap" aria-hidden="true">
                    <i className="fas fa-arrow-right btn-rfp-arrow"></i>
                  </span>
                </Link>

                <button type="button" className="btn-rfp-secondary" onClick={handleWhatsAppQuote} aria-label="Consult Senior Partner on WhatsApp">
                  <i className="fab fa-whatsapp btn-rfp-wa-icon" aria-hidden="true"></i>
                  <span className="btn-rfp-label">Consult Senior Partner</span>
                  <span className="btn-rfp-wa-dot" aria-hidden="true"></span>
                </button>
              </div>

              <div className="rfp-action-note">
                <i className="fas fa-clock" aria-hidden="true"></i>
                <span>Formal proposal delivered within 24 business hours</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
