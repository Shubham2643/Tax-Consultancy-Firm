import { useState } from 'react';
import { Link } from 'react-router-dom';
import ServicesSection from '../components/ServicesSection';
import DeliveryProtocol from '../components/DeliveryProtocol';
import useSEO from '../hooks/useSEO';
import './Services.css';

const Services = () => {
  useSEO({
    title: 'Tax, GST & Corporate Advisory Services | Shree Chamunda Associates',
    description: 'Explore comprehensive tax, GST return, incorporation, payroll, and Section 44AB audit services delivered by Shree Chamunda Associates.',
  });
  const [openFaq, setOpenFaq] = useState(0);

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const slaPillars = [
    {
      icon: 'fas fa-shield-halved',
      title: 'Zero Notice Penalties',
      desc: '100% statutory precision across every GST, ITR, and MCA submission.',
    },
    {
      icon: 'fas fa-bolt',
      title: '24-Hour Advisory SLA',
      desc: 'Prompt partner responses with dedicated compliance desk access.',
    },
    {
      icon: 'fas fa-user-tie',
      title: 'Senior Partner Oversight',
      desc: 'Direct partner representation with zero junior delegation handover.',
    },
    {
      icon: 'fas fa-vault',
      title: 'ISO 27001 Client Vault',
      desc: 'Bank-grade document encryption protecting sensitive corporate data.',
    },
  ];



  const comparisonRows = [
    {
      metric: 'Professional Accountability',
      generic: 'Automated software scripts managed by call-center operators without professional liability',
      firm: 'Direct Senior Partner representation governed by statutory practice standards',
      isAdvantage: true,
    },
    {
      metric: 'Department Scrutiny Defense',
      generic: 'Clients left unassisted or charged exorbitant emergency fees when department notices arrive',
      firm: 'Comprehensive legal defense included; rejoinder drafting & representation before tax officers',
      isAdvantage: true,
    },
    {
      metric: 'Pre-Filing Forensic Audit',
      generic: 'Blind auto-population of raw numbers leading to ITC mismatches and scrutiny triggers',
      firm: 'Systematic 3-way reconciliation (Books vs 26AS vs GSTR-2B) before single rupee submission',
      isAdvantage: true,
    },
    {
      metric: 'Strategic Forward Tax Advisory',
      generic: 'Static transaction filing with zero guidance on entity restructuring or asset shielding',
      firm: 'Proactive year-round tax forecasting, advance tax computation & wealth preservation guidance',
      isAdvantage: true,
    },
  ];

  const faqs = [
    {
      q: 'What happens if the Income Tax or GST Department issues a notice after filing?',
      a: 'Our clients receive full statutory notice defense. Because every return undergoes dual-tier senior advisor examination prior to submission, notices are exceptionally rare. If an automated scrutiny inquiry is issued under Section 143(1), 148, or GST Section 61, our senior partners prepare and submit the forensic rejoinder on your behalf.',
    },
    {
      q: 'How quickly can a new Private Limited Company or LLP be incorporated?',
      a: 'Our standard incorporation turnaround is 3 to 7 business days via MCA SPICe+ and RUN forms, subject to central registrar processing. We handle name reservation, DSC generation, DIN allotment, PAN/TAN issuance, and current bank account opening simultaneously.',
    },
    {
      q: 'Can you reconcile multi-year mismatched GST returns (GSTR-2B vs. Books)?',
      a: 'Yes. Our forensic audit desk regularly performs historical multi-financial-year GST reconciliations. We systematically match purchase registers against supplier GSTR-1 filings, recover blocked input tax credit (ITC), and file formal statutory rectification applications.',
    },
    {
      q: 'Are your professional retainers fixed or do unexpected statutory charges occur?',
      a: 'We operate on 100% billing transparency. Every mandate is governed by a transparent upfront engagement letter clearly separating government statutory fees from our professional retainer. No hidden or unapproved surcharges are ever billed.',
    },
    {
      q: 'Is our corporate and personal financial data confidential?',
      a: 'Strictly. All client records and financial ledgers are housed within secure, ISO 27001-compliant client archives accessible only by your designated advisor under strict statutory professional secrecy regulations.',
    },
  ];

  return (
    <div className="services-page fade-in">
      {/* Prestige Hero — Unified Chambers Master Architecture */}
      <section className="services-hero" aria-labelledby="services-heading">
        {/* Top Gold Glowing Accent Divider & Architectural Blueprint Matrix */}
        <div className="services-top-accent-line" aria-hidden="true"></div>
        <div className="services-ambient-grid" aria-hidden="true"></div>
        <div className="services-ambient-orb orb-gold" aria-hidden="true"></div>

        <div className="container">
          <div className="section-header text-center">
            <span className="header-watermark" aria-hidden="true">EXPERTISE</span>
            <div className="luxury-header-halo" aria-hidden="true"></div>
            <div className="services-badge">
              <span className="badge-index-chip">01</span>
              <span className="badge-pulse-dot" aria-hidden="true"></span>
              <i className="fas fa-landmark" aria-hidden="true"></i>
              <span>STATUTORY COMPLIANT PRACTICE &bull; EST. 2023</span>
            </div>

            <h1 id="services-heading" className="retainers-main-title">
              Statutory Advisory &amp; <br />
              <span className="title-gradient-gold">Practice Areas</span>
            </h1>

            <p className="section-subtitle">
              Direct partner-led corporate structuring, forensic audits, and appellate scrutiny defense for ambitious enterprises.
            </p>
          </div>

          {/* 4-Pillar Live Assurance Deck — Single Unified Fiduciary Covenant Ledger */}
          <div className="services-covenant-ledger" role="region" aria-label="Statutory Practice Guarantees">
            {slaPillars.map((pillar, idx) => (
              <div key={idx} className="covenant-ledger-col">
                <div className={`covenant-icon-wrap ${idx === 0 ? 'amber' : idx === 1 ? 'gold' : idx === 2 ? 'blue' : 'emerald'}`}>
                  <i className={pillar.icon}></i>
                </div>
                <div className="covenant-content-wrap">
                  <strong className="covenant-title">{pillar.title}</strong>
                  <span className="covenant-desc">{pillar.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Practice Directory (Embedded without duplicate header) */}
      <ServicesSection hideHeader={true} />

      {/* The 4-Stage Practice Delivery Protocol & Forensic Methodology */}
      <DeliveryProtocol />

      {/* Institutional Comparison Matrix */}
      <section className="practice-comparison-section">
        <div className="section-top-accent-line" aria-hidden="true"></div>
        <div className="container">
          <div className="section-header text-center">
            <span className="header-watermark" aria-hidden="true">BENCHMARK</span>
            <div className="luxury-header-halo" aria-hidden="true"></div>
            <div className="services-badge">
              <span className="badge-index-chip">02</span>
              <span className="badge-pulse-dot" aria-hidden="true"></span>
              <i className="fas fa-scale-balanced" aria-hidden="true"></i>
              <span>CREDIBILITY BENCHMARK &bull; PRACTICE ETHICS</span>
            </div>
            <h2 className="retainers-main-title">
              Why Ambitious Enterprises Retain <br />
              <span className="title-gradient-gold">Shree Chamunda Associates</span>
            </h2>
            <p className="section-subtitle">
              Understand the critical difference between algorithm-only online filing platforms and certified practice counsel.
            </p>
          </div>

          <div className="comparison-table-wrapper">
            <div className="comparison-table-header">
              <div className="col-metric">Statutory Benchmark</div>
              <div className="col-generic">Generic Online Filing Portals</div>
              <div className="col-firm">
                <div className="firm-header-title">Shree Chamunda Associates</div>
                <div className="firm-header-badge">
                  <i className="fas fa-award"></i>
                  <span>STATUTORY PRACTICE BENCHMARK</span>
                </div>
              </div>
            </div>
            <div className="comparison-table-body">
              {comparisonRows.map((row, idx) => (
                <div key={idx} className="comparison-table-row">
                  <div className="col-metric">
                    <strong>{row.metric}</strong>
                  </div>
                  <div className="col-generic">
                    <div className="comparison-mobile-label">
                      <span className="generic-mobile-tag">
                        <i className="fas fa-times"></i> Online Portals
                      </span>
                    </div>
                    <div className="comparison-cell-content">
                      <i className="fas fa-times-circle row-icon-cross"></i>
                      <span>{row.generic}</span>
                    </div>
                  </div>
                  <div className="col-firm">
                    <div className="comparison-mobile-label">
                      <span className="firm-mobile-tag">
                        <i className="fas fa-award"></i> Practice Standard
                      </span>
                    </div>
                    <div className="comparison-cell-content">
                      <i className="fas fa-check-circle row-icon-check"></i>
                      <span>{row.firm}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Statutory Advisory FAQ Accordion */}
      <section className="practice-faq-section">
        <div className="section-top-accent-line" aria-hidden="true"></div>
        <div className="container">
          <div className="section-header text-center">
            <span className="header-watermark" aria-hidden="true">CLARITY</span>
            <div className="luxury-header-halo" aria-hidden="true"></div>
            <div className="services-badge">
              <span className="badge-index-chip">03</span>
              <span className="badge-pulse-dot" aria-hidden="true"></span>
              <i className="fas fa-circle-question" aria-hidden="true"></i>
              <span>STATUTORY CLARITY &bull; PRACTICE FAQS</span>
            </div>
            <h2 className="retainers-main-title">
              Frequently Asked <br />
              <span className="title-gradient-gold">Practice Questions</span>
            </h2>
            <p className="section-subtitle">
              Direct, transparent answers regarding statutory timelines, notice defense, and retainer protocols.
            </p>
          </div>

          <div className="practice-faq-list">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className={`faq-accordion-item ${isOpen ? 'open' : ''}`}>
                  <button
                    type="button"
                    className="faq-accordion-btn"
                    onClick={() => toggleFaq(idx)}
                    aria-expanded={isOpen}
                  >
                    <span className="faq-question-text">{faq.q}</span>
                    <i className={`fas fa-chevron-${isOpen ? 'up' : 'down'} faq-arrow`}></i>
                  </button>
                  {isOpen && (
                    <div className="faq-accordion-content fade-in">
                      <p>{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pre-Footer Senior Counsel Retainer CTA */}
      <section className="practice-cta-section">
        <div className="section-top-accent-line" aria-hidden="true"></div>
        <div className="container">
          <div className="practice-cta-card">
            <div className="practice-cta-glow"></div>
            <div className="practice-cta-content">
              <div className="cta-badge">
                <span className="live-dot"></span>
                <span>PARTNER-LEVEL DIRECT LINE</span>
              </div>
              <h2>
                Need Tailored Tax Counsel or <br />
                <span className="title-gradient-gold">Corporate Entity Structuring?</span>
              </h2>
              <p>
                Connect directly with our senior advisory team for an upfront review of your corporate structure, pending notices, or filing requirements.
              </p>

              <div className="practice-cta-meta">
                <div className="cta-meta-item">
                  <i className="fas fa-phone-volume"></i>
                  <a href="tel:+919510984735">+91 95109 84735</a>
                </div>
                <div className="cta-meta-item">
                  <i className="fas fa-envelope"></i>
                  <a href="mailto:shreechamundaassociates0905@gmail.com">shreechamundaassociates0905@gmail.com</a>
                </div>
                <div className="cta-meta-item">
                  <i className="fas fa-location-dot"></i>
                  <span>612, Hill Town Square, Nikol, Ahmedabad - 380049</span>
                </div>
              </div>

              <div className="practice-cta-actions">
                <Link to="/contact" className="btn-cta-primary">
                  <span>Schedule Retainer Consultation</span>
                  <i className="fas fa-arrow-right"></i>
                </Link>
                <a
                  href="https://wa.me/919510984735?text=Hello%2C%20I%20would%20like%20to%20consult%20regarding%20Tax%20and%20Advisory%20services."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-cta-whatsapp"
                >
                  <i className="fab fa-whatsapp"></i>
                  <span>WhatsApp Senior Partner</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Services;
