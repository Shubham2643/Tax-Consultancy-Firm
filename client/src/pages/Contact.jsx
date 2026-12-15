import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ContactForm from '../components/ContactForm';
import { useSiteContext } from '../context/SiteContext';
import useSEO from '../hooks/useSEO';
import './Contact.css';

const CONSULTATION_FAQS = [
  {
    _id: 'faq-1',
    tag: 'SLA Policy',
    question: 'How quickly will a Senior Tax Consultant review my inquiry or booking?',
    answer: 'Inquiries submitted during business hours (10:00 AM – 7:00 PM IST) are acknowledged within 30 minutes and triaged directly by our designated senior partners. For emergency statutory deadlines (< 48 hours), direct telephone priority is activated immediately.'
  },
  {
    _id: 'faq-2',
    tag: 'Privilege & NDA',
    question: 'Are our financial documents and discussions protected under client confidentiality?',
    answer: 'Every consultation is strictly governed by statutory client confidentiality standards, legal privilege, and institutional Non-Disclosure Agreements (NDAs). Your books of accounts, tax returns, and corporate disclosures remain 100% privileged.'
  },
  {
    _id: 'faq-3',
    tag: 'Session Format',
    question: 'Can advisory consultations be conducted virtually via Google Meet or Zoom?',
    answer: 'Yes. While we regularly host corporate clients at our Nikol, Ahmedabad chambers, founders and outstation taxpayers can select "Virtual Video" for end-to-end screen-share review of balance sheets, audit queries, and notice dossiers.'
  },
  {
    _id: 'faq-4',
    tag: 'Preparation',
    question: 'What documents should I prepare before our scheduled 1-on-1 consultation?',
    answer: 'For notice defense: keep the original DIN notice copy and prior 2–3 years filed ITR/GSTR ready. For new company incorporation: director KYC (PAN, Aadhaar) and registered office proof are sufficient. Our team provides an advance checklist upon booking.'
  },
  {
    _id: 'faq-5',
    tag: 'Urgent Triage',
    question: 'Do you handle emergency tax scrutiny notices with imminent statutory deadlines?',
    answer: 'Yes. If you are facing an assessment order deadline within 48 to 72 hours under Section 148, 144, or GST DRC-01, select "Urgent Notice < 48h" on the intake form or call our direct emergency desk hotline for immediate partner intervention.'
  }
];

const Contact = () => {
  useSEO({
    title: 'Contact & Partner Advisory Consultation | Shree Chamunda Associates',
    description: 'Schedule a 1-on-1 statutory tax, GST scrutiny, or corporate incorporation consultation with Shree Chamunda Associates in Nikol, Ahmedabad.',
  });
  const { settings, loading: settingsLoading } = useSiteContext();
  const faqs = CONSULTATION_FAQS;

  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'consultation' ? 'consultation' : 'inquiry';
  const [activeTab, setActiveTab] = useState(initialTab); // 'inquiry' | 'consultation'
  const [activeUrgency, setActiveUrgency] = useState('standard'); // 'standard' | 'priority' | 'urgent'

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'consultation' || tabParam === 'inquiry') {
      setActiveTab(tabParam);
    }
    if (window.location.hash === '#booking-console') {
      const timer = setTimeout(() => {
        const el = document.getElementById('booking-console');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  const [openFaqIds, setOpenFaqIds] = useState(() => new Set([0])); // First FAQ open by default
  const [copiedField, setCopiedField] = useState(null);
  const [activeDocChecklist, setActiveDocChecklist] = useState('notice'); // 'notice' | 'corporate' | 'retainer'

  const phone = settings?.phone || '+91 95109 84735';
  const cleanPhone = '+919510984735';
  const email = settings?.email || 'shreechamundaassociates0905@gmail.com';
  const address = (settings?.address && !settings.address.includes('Zaveri') && !settings.address.includes('Kathwada') && !settings.address.includes('Singarva'))
    ? (settings.address.includes('612') ? settings.address : '612, ' + settings.address)
    : '612, Hill Town Square, MG Road, near Ganesh Opera, Nikol, Ahmedabad, Gujarat - 380049';

  // Dynamic WhatsApp link tailored to the current active mode
  const dynamicWhatsappUrl = useMemo(() => {
    const text = activeTab === 'consultation'
      ? 'Hello Shree Chamunda Associates! I would like to schedule an Executive 1-on-1 Consultation with a Senior Tax Advisor.'
      : 'Hello Shree Chamunda Associates! I have a general tax inquiry and would like to speak with an advisor.';
    return `https://wa.me/919510984735?text=${encodeURIComponent(text)}`;
  }, [activeTab]);

  // Real-time IST Business Operating Hours Calculation
  const officeStatus = useMemo(() => {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const ist = new Date(utc + 3600000 * 5.5);
    const day = ist.getDay(); // 0 = Sunday, 1 = Mon ... 6 = Sat
    const hour = ist.getHours();
    const minute = ist.getMinutes();
    const timeNum = hour + minute / 60;

    const isOpen = day >= 1 && day <= 6 && timeNum >= 10 && timeNum < 19;
    return {
      isOpen,
      badgeText: isOpen ? 'Open Now (Closes 7:00 PM IST)' : 'After Hours (Reopens 10:00 AM)',
      subText: isOpen ? 'Live partner desk & in-person visits active' : 'Online inquiries prioritized & monitored 24/7',
    };
  }, []);

  const handleCopy = (text, fieldName, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => {
      setCopiedField(null);
    }, 2200);
  };

  const handleDownloadVCard = (e) => {
    e.preventDefault();
    const vCardData = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'FN:Shree Chamunda Associates',
      'ORG:Shree Chamunda Associates (Tax Advisory & Corporate Practice)',
      'TITLE:Senior Tax & Corporate Consultants',
      'TEL;TYPE=WORK,VOICE:+919510984735',
      'EMAIL;TYPE=WORK:shreechamundaassociates0905@gmail.com',
      'ADR;TYPE=WORK:;;612,Hill Town Square, MG Road, near Ganesh Opera;Nikol;Ahmedabad;Gujarat;380049;India',
      'URL:https://shreechamundaassociates.onrender.com',
      'NOTE:Direct Tax, GST Scrutiny Defense, Statutory Audits & Turnkey Incorporation',
      'END:VCARD',
    ].join('\n');

    const blob = new Blob([vCardData], { type: 'text/vcard;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Shree_Chamunda_Associates_Advisory.vcf');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const toggleFaq = (idx) => {
    setOpenFaqIds((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  const allFaqsOpen = openFaqIds.size === faqs.length;
  const handleToggleAllFaqs = () => {
    if (allFaqsOpen) {
      setOpenFaqIds(new Set());
    } else {
      setOpenFaqIds(new Set(faqs.map((_, idx) => idx)));
    }
  };

  const handleBookUrgentSlot = () => {
    setActiveTab('consultation');
    setActiveUrgency('urgent');
    const consoleEl = document.getElementById('booking-console');
    if (consoleEl) {
      consoleEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (settingsLoading) {
    return (
      <div className="contact-page container py-5">
        <div className="skeleton skeleton-title" style={{ width: '30%', margin: '0 auto 40px' }}></div>
        <div className="contact-equal-two-col-grid">
          <div className="skeleton-card" style={{ height: '400px' }}></div>
          <div className="skeleton-card" style={{ height: '400px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="contact-page fade-in">
      {/* ============================================================
          1. EDITORIAL SWISS FINTECH HERO SECTION (With Pinstripe Grid)
          ============================================================ */}
      <section className="contact-hero-section">
        {/* Top Gold Glowing Accent Divider & Ambient Orbs */}
        <div className="contact-top-accent-line" aria-hidden="true"></div>
        <div className="contact-grid-overlay" aria-hidden="true"></div>
        <div className="contact-ambient-orb orb-gold" aria-hidden="true"></div>

        <div className="contact-hero-container">
          <span className="header-watermark" aria-hidden="true">CHAMBERS</span>
          <div className="luxury-header-halo" aria-hidden="true"></div>
          <div className="contact-eyebrow-badge">
            <span className="badge-index-chip">01</span>
            <i className="fas fa-landmark" aria-hidden="true"></i>
            <span>EXECUTIVE CONSULTATION CHAMBERS &bull; NIKOL, AHMEDABAD</span>
          </div>

          <h1 className="contact-main-title">
            Direct Access to <br className="hidden-mobile" />
            <span className="title-burnished-gold">Senior Tax &amp; Corporate Advisors.</span>
          </h1>

          <p className="contact-subtitle">
            Schedule an executive 1-on-1 consultation for complex Income Tax notices, GST audits, corporate structuring, or accounting retainers under strict statutory fiduciary privilege.
          </p>

          {/* 3-Pillar Institutional Reassurance Strip */}
          <div className="header-assurance-strip">
            <span className="assurance-pill">
              <i className="fas fa-bolt text-gold" aria-hidden="true"></i>
              <span>Rapid Triage (&lt; 30 Mins)</span>
            </span>
            <span className="assurance-pill">
              <i className="fas fa-shield-halved text-emerald" aria-hidden="true"></i>
              <span>100% Client Privilege &amp; NDA Bound</span>
            </span>
            <span className="assurance-pill">
              <i className="fas fa-scale-balanced text-blue" aria-hidden="true"></i>
              <span>Fiduciary Practice Standards</span>
            </span>
          </div>
        </div>
      </section>

      {/* ============================================================
          2. 4-CHANNEL EXECUTIVE COMMUNICATIONS GRID (3-Zone Terminal Standard)
          ============================================================ */}
      <section className="contact-channels-strip-section container" aria-label="Official Practice Communication Channels">
        <div className="channels-master-grid">
          {/* Channel 1: Partner Direct Helpline */}
          <article className="chambers-contact-card card-amber">
            <div className="card-header-row">
              <div className="card-header-left">
                <div className="channel-icon-disc amber">
                  <i className="fa-solid fa-phone-volume" aria-hidden="true"></i>
                </div>
                <div className="channel-title-meta">
                  <span className="channel-kicker amber">CHANNEL 01 &bull; DIRECT LINE</span>
                  <h3 className="channel-heading">Senior Partner Hotline</h3>
                </div>
              </div>
              <div className="channel-status-pill amber">
                <span className="status-live-dot amber"></span>
                <span>&lt; 15M SLA</span>
              </div>
            </div>

            <p className="channel-summary-text">
              Direct telephonic triage with senior corporate tax counsel for time-critical statutory notices and appellate filing deadlines.
            </p>

            <div className="channel-value-display-box">
              <div className="value-label-group">
                <span className="value-kicker">DIRECT PRACTICE LINE</span>
                <strong className="value-primary-text">{phone}</strong>
              </div>
              <button
                type="button"
                onClick={(e) => handleCopy(phone, 'phone-strip', e)}
                className={`channel-copy-btn ${copiedField === 'phone-strip' ? 'copied' : ''}`}
                title="Copy Phone Number"
                aria-label="Copy Phone Number"
              >
                <i className={copiedField === 'phone-strip' ? 'fa-solid fa-check' : 'fa-regular fa-copy'}></i>
                <span>{copiedField === 'phone-strip' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="channel-footer-bar">
              <div className="footer-spec-item">
                <i className="fa-regular fa-clock" aria-hidden="true"></i>
                <span>Mon &ndash; Sat: 10 AM &ndash; 7 PM IST</span>
              </div>
              <a href={`tel:${cleanPhone}`} className="btn-chambers-action btn-amber">
                <span>Call Practice Desk</span>
                <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
              </a>
            </div>
          </article>

          {/* Channel 2: Official Statutory Inbox */}
          <article className="chambers-contact-card card-sapphire">
            <div className="card-header-row">
              <div className="card-header-left">
                <div className="channel-icon-disc sapphire">
                  <i className="fa-solid fa-envelope-open-text" aria-hidden="true"></i>
                </div>
                <div className="channel-title-meta">
                  <span className="channel-kicker sapphire">CHANNEL 02 &bull; OFFICIAL INBOX</span>
                  <h3 className="channel-heading">Official Statutory Inbox</h3>
                </div>
              </div>
              <div className="channel-status-pill sapphire">
                <i className="fa-regular fa-clock" aria-hidden="true"></i>
                <span>&lt; 2&ndash;4H SLA</span>
              </div>
            </div>

            <p className="channel-summary-text">
              Dedicated partner inbox for encrypted scrutiny dossiers, audited financial statements, and corporate tax structuring mandates.
            </p>

            <div className="channel-value-display-box">
              <div className="value-label-group">
                <span className="value-kicker">STATUTORY INGESTION EMAIL</span>
                <strong className="value-primary-text email-text" title={email}>{email}</strong>
              </div>
              <button
                type="button"
                onClick={(e) => handleCopy(email, 'email-strip', e)}
                className={`channel-copy-btn ${copiedField === 'email-strip' ? 'copied' : ''}`}
                title="Copy Official Email"
                aria-label="Copy Official Email"
              >
                <i className={copiedField === 'email-strip' ? 'fa-solid fa-check' : 'fa-regular fa-copy'}></i>
                <span>{copiedField === 'email-strip' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="channel-footer-bar">
              <div className="footer-spec-item">
                <i className="fa-solid fa-shield-halved" aria-hidden="true"></i>
                <span>NDA Privilege &amp; Dossier Review</span>
              </div>
              <a href={`mailto:${email}`} className="btn-chambers-action btn-sapphire">
                <span>Send Direct Email</span>
                <i className="fa-solid fa-paper-plane" aria-hidden="true"></i>
              </a>
            </div>
          </article>

          {/* Channel 3: Physical Practice Chambers */}
          <article className="chambers-contact-card card-emerald">
            <div className="card-header-row">
              <div className="card-header-left">
                <div className="channel-icon-disc emerald">
                  <i className="fa-solid fa-building-columns" aria-hidden="true"></i>
                </div>
                <div className="channel-title-meta">
                  <span className="channel-kicker emerald">CHANNEL 03 &bull; CHAMBERS</span>
                  <h3 className="channel-heading">Ahmedabad Chambers</h3>
                </div>
              </div>
              <div className="channel-status-pill emerald">
                <span className="status-live-dot emerald"></span>
                <span>Physical Hub</span>
              </div>
            </div>

            <p className="channel-summary-text">
              Scheduled in-person executive boardroom consultations, forensic ledger reviews, and formal statutory filings at our chambers.
            </p>

            <div className="channel-value-display-box">
              <div className="value-label-group">
                <span className="value-kicker">CHAMBERS HEADQUARTERS</span>
                <strong className="value-primary-text">612, Hill Town Square, Nikol</strong>
              </div>
              <button
                type="button"
                onClick={(e) => handleCopy(address, 'address-strip', e)}
                className={`channel-copy-btn ${copiedField === 'address-strip' ? 'copied' : ''}`}
                title="Copy Chambers Address"
                aria-label="Copy Chambers Address"
              >
                <i className={copiedField === 'address-strip' ? 'fa-solid fa-check' : 'fa-regular fa-copy'}></i>
                <span>{copiedField === 'address-strip' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="channel-footer-bar">
              <div className="footer-spec-item">
                <i className="fa-solid fa-location-dot" aria-hidden="true"></i>
                <span>Nikol Central &bull; Reserved Parking</span>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-chambers-action btn-emerald"
              >
                <span>Open Google Maps</span>
                <i className="fa-solid fa-location-arrow" aria-hidden="true"></i>
              </a>
            </div>
          </article>

          {/* Channel 4: Priority WhatsApp Desk */}
          <article className="chambers-contact-card card-wa">
            <div className="card-header-row">
              <div className="card-header-left">
                <div className="channel-icon-disc wa">
                  <i className="fa-brands fa-whatsapp" aria-hidden="true"></i>
                </div>
                <div className="channel-title-meta">
                  <span className="channel-kicker wa">CHANNEL 04 &bull; REAL-TIME DESK</span>
                  <h3 className="channel-heading">Priority WhatsApp Desk</h3>
                </div>
              </div>
              <div className="channel-status-pill wa">
                <span className="status-live-dot green"></span>
                <span>Online Now</span>
              </div>
            </div>

            <p className="channel-summary-text">
              Real-time encrypted WhatsApp dispatch with senior tax practitioners for rapid review of ITD and GSTN portal notices.
            </p>

            <div className="channel-value-display-box">
              <div className="value-label-group">
                <span className="value-kicker">WHATSAPP ADVISORY DESK</span>
                <strong className="value-primary-text">{phone}</strong>
              </div>
              <button
                type="button"
                onClick={(e) => handleCopy(phone, 'wa-strip', e)}
                className={`channel-copy-btn ${copiedField === 'wa-strip' ? 'copied' : ''}`}
                title="Copy WhatsApp Number"
                aria-label="Copy WhatsApp Number"
              >
                <i className={copiedField === 'wa-strip' ? 'fa-solid fa-check' : 'fa-regular fa-copy'}></i>
                <span>{copiedField === 'wa-strip' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="channel-footer-bar">
              <div className="footer-spec-item">
                <i className="fa-solid fa-lock" aria-hidden="true"></i>
                <span>Encrypted &bull; Direct PDF Intake</span>
              </div>
              <a href={dynamicWhatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-chambers-action btn-wa">
                <span>Open WhatsApp</span>
                <i className="fa-brands fa-whatsapp" aria-hidden="true"></i>
              </a>
            </div>
          </article>
        </div>
      </section>

      {/* ============================================================
          3. ARCHITECTURAL 2-COL ADVISORY CONSOLE
             (Obsidian Partner Dossier + Swiss-Paper Intake Terminal)
          ============================================================ */}
      <section className="contact-main-console-section container" id="booking-console">
        <div className="contact-equal-two-col-grid">
          {/* ========================================================
              COLUMN 1 (5fr): Obsidian Partner Brief & Charter
              ======================================================== */}
          <div className="contact-col-half contact-col-sticky">
            <div className="desk-dossier-card">
              {/* Status & Chambers Rail */}
              <div className="dossier-top-bar">
                <div className={`dossier-status-pill ${officeStatus.isOpen ? 'open' : 'after-hours'}`}>
                  <span className="dossier-pulse-dot" aria-hidden="true"></span>
                  <span>{activeTab === 'consultation' ? 'Senior Partner Active Desk' : officeStatus.badgeText}</span>
                </div>
                <div className="dossier-location-tag">
                  <i className="fas fa-location-dot" aria-hidden="true"></i>
                  <span>Nikol Chambers &bull; Ahmedabad</span>
                </div>
              </div>

              <div className="dossier-card-body">
                {activeTab === 'consultation' ? (
                  /* ============================================================
                     VIEW A: 1-ON-1 CONSULTATION PROTOCOL & PARTNER CHARTER
                     ============================================================ */
                  <div className="consultation-dossier-view fade-in">
                    <div className="dossier-header-block">
                      <div className="dossier-header-icon-wrap consultation-active-icon" aria-hidden="true">
                        <i className="fas fa-calendar-check"></i>
                      </div>
                      <div className="dossier-header-text">
                        <span className="dossier-kicker">CONFIDENTIAL CONSULTATION PROTOCOL</span>
                        <h2>Senior Partner Advisory Charter</h2>
                      </div>
                    </div>

                    <p className="dossier-intro-paragraph">
                      Every scheduled session is led directly by a designated Senior Practice Partner with pre-audit review of your notice DIN, balance sheets, and filing history.
                    </p>

                    {/* 3-Phase Advisory Lifecycle */}
                    <div className="advisory-phase-timeline">
                      <div className="phase-timeline-item">
                        <div className="phase-marker">01</div>
                        <div className="phase-content">
                          <strong>Pre-Session Forensic Audit</strong>
                          <span>Notice assessment, prior 2-year ITR/GSTR analysis, and exposure evaluation before we meet.</span>
                        </div>
                      </div>

                      <div className="phase-timeline-item">
                        <div className="phase-marker">02</div>
                        <div className="phase-content">
                          <strong>45-Minute Partner Strategy Briefing</strong>
                          <span>Direct 1-on-1 counsel covering statutory defense, notice reply framing, or enterprise tax structuring.</span>
                        </div>
                      </div>

                      <div className="phase-timeline-item">
                        <div className="phase-marker">03</div>
                        <div className="phase-content">
                          <strong>Formal Action Memo &amp; Roadmap</strong>
                          <span>Clear legal opinion, statutory execution checklist, and upfront retainer clarity.</span>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Advance Document Checklist */}
                    <div className="doc-prep-helper-card">
                      <div className="helper-top-row">
                        <span className="helper-label">
                          <i className="fas fa-folder-open" aria-hidden="true"></i> Advance Document Checklist
                        </span>
                        <div className="helper-toggle-pills">
                          <button
                            type="button"
                            className={`helper-pill ${activeDocChecklist === 'notice' ? 'active' : ''}`}
                            onClick={() => setActiveDocChecklist('notice')}
                          >
                            Notice Defense
                          </button>
                          <button
                            type="button"
                            className={`helper-pill ${activeDocChecklist === 'corporate' ? 'active' : ''}`}
                            onClick={() => setActiveDocChecklist('corporate')}
                          >
                            Entity Setup
                          </button>
                          <button
                            type="button"
                            className={`helper-pill ${activeDocChecklist === 'retainer' ? 'active' : ''}`}
                            onClick={() => setActiveDocChecklist('retainer')}
                          >
                            Audit / Retainer
                          </button>
                        </div>
                      </div>

                      <div className="helper-content-pane">
                        {activeDocChecklist === 'notice' && (
                          <ul className="doc-checklist-bullets">
                            <li><i className="fas fa-check-circle" aria-hidden="true"></i> Official DIN Notice copy from Income Tax or GST Portal</li>
                            <li><i className="fas fa-check-circle" aria-hidden="true"></i> Computation of Income &amp; ITR-V for relevant Assessment Year</li>
                            <li><i className="fas fa-check-circle" aria-hidden="true"></i> Supporting ledgers or bank statements questioned in notice</li>
                          </ul>
                        )}
                        {activeDocChecklist === 'corporate' && (
                          <ul className="doc-checklist-bullets">
                            <li><i className="fas fa-check-circle" aria-hidden="true"></i> Director PAN, Aadhaar &amp; Passport/Voter ID KYC</li>
                            <li><i className="fas fa-check-circle" aria-hidden="true"></i> Registered office electricity bill &amp; landlord NOC</li>
                            <li><i className="fas fa-check-circle" aria-hidden="true"></i> Proposed company name choices &amp; main business objects</li>
                          </ul>
                        )}
                        {activeDocChecklist === 'retainer' && (
                          <ul className="doc-checklist-bullets">
                            <li><i className="fas fa-check-circle" aria-hidden="true"></i> Current Tally / Zoho / ERP trial balance &amp; ledger export</li>
                            <li><i className="fas fa-check-circle" aria-hidden="true"></i> Prior 12 months GSTR-1, GSTR-3B &amp; GSTR-2B reconciliation</li>
                            <li><i className="fas fa-check-circle" aria-hidden="true"></i> Current accounting workflow &amp; voucher volume estimate</li>
                          </ul>
                        )}
                      </div>
                    </div>

                    {/* Bottom Privilege + vCard Footer Strip */}
                    <div className="dossier-footer-strip">
                      <div className="consultation-privilege-seal">
                        <div className="seal-icon" aria-hidden="true">
                          <i className="fas fa-shield-halved"></i>
                        </div>
                        <div className="seal-text">
                          <strong>Protected Under Mutual NDA &amp; Secrecy</strong>
                          <span>All disclosures remain strictly privileged and confidential.</span>
                        </div>
                      </div>
                      <div className="dossier-vcard-inline">
                        <div className="vcard-inline-meta">
                          <strong>Chambers Contact Card</strong>
                          <span>Nikol Direct Desk (.vcf)</span>
                        </div>
                        <button type="button" onClick={handleDownloadVCard} className="btn-vcard-download">
                          <i className="fas fa-download" aria-hidden="true"></i>
                          <span>Save .vcf</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* ============================================================
                     VIEW B: INSTITUTIONAL ADVISORY DESK (Inquiry Mode)
                     ============================================================ */
                  <div className="inquiry-dossier-view fade-in">
                    <div className="dossier-header-block">
                      <div className="dossier-header-icon-wrap" aria-hidden="true">
                        <i className="fas fa-scale-balanced"></i>
                      </div>
                      <div className="dossier-header-text">
                        <span className="dossier-kicker">INSTITUTIONAL ADVISORY DESK</span>
                        <h2>Speak Directly With Designated Partners</h2>
                      </div>
                    </div>

                    <p className="dossier-intro-paragraph">
                      Absolute fiduciary clarity under statutory practice standards. Connect straight with senior tax advisors—no call centers, no junior delegation.
                    </p>

                    {/* Numbered Fiduciary Commitments Ledger */}
                    <div className="dossier-standards-list">
                      <div className="standard-row-item">
                        <span className="standard-index">01</span>
                        <div className="standard-text">
                          <strong>Partner Direct Oversight</strong>
                          <span>Direct consultation, notice review, and sign-off by Senior Practice Principal.</span>
                        </div>
                      </div>

                      <div className="standard-row-item">
                        <span className="standard-index">02</span>
                        <div className="standard-text">
                          <strong>Statutory Client Privilege</strong>
                          <span>Mutual non-disclosure and fiduciary secrecy prior to inspecting books or notices.</span>
                        </div>
                      </div>

                      <div className="standard-row-item">
                        <span className="standard-index">03</span>
                        <div className="standard-text">
                          <strong>Fixed Retainer Clarity</strong>
                          <span>Upfront fee schedule with zero hidden hourly surcharges or billing surprises.</span>
                        </div>
                      </div>

                      <div className="standard-row-item">
                        <span className="standard-index">04</span>
                        <div className="standard-text">
                          <strong>Virtual &amp; Boardroom Sessions</strong>
                          <span>Google Meet HD screensharing or private meetings at our Nikol chambers.</span>
                        </div>
                      </div>
                    </div>

                    {/* Symmetric 2x2 Direct WhatsApp Triage Desk */}
                    <div className="dossier-prompts-block">
                      <span className="prompts-kicker">EXPRESS WHATSAPP DESK</span>
                      <div className="dossier-topics-grid">
                        <a
                          href={`https://wa.me/919510984735?text=${encodeURIComponent('Hello Shree Chamunda Associates, I received an Income Tax / GST Notice and need urgent statutory assistance.')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="topic-link-tile"
                        >
                          <i className="fas fa-shield-halved" aria-hidden="true"></i>
                          <span>Notice Defense (&lt; 48h)</span>
                          <i className="fas fa-arrow-up-right-from-square tile-arrow" aria-hidden="true"></i>
                        </a>
                        <a
                          href={`https://wa.me/919510984735?text=${encodeURIComponent('Hello, I want to incorporate a new Company / LLP and need guidance.')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="topic-link-tile"
                        >
                          <i className="fas fa-building" aria-hidden="true"></i>
                          <span>Company Setup</span>
                          <i className="fas fa-arrow-up-right-from-square tile-arrow" aria-hidden="true"></i>
                        </a>
                        <a
                          href={`https://wa.me/919510984735?text=${encodeURIComponent('Hello, I would like to file my annual Income Tax Return & plan my taxes.')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="topic-link-tile"
                        >
                          <i className="fas fa-file-invoice-dollar" aria-hidden="true"></i>
                          <span>ITR &amp; Tax Audit</span>
                          <i className="fas fa-arrow-up-right-from-square tile-arrow" aria-hidden="true"></i>
                        </a>
                        <a
                          href={`https://wa.me/919510984735?text=${encodeURIComponent('Hello, I am interested in Corporate GST & Accounting Retainers for our business.')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="topic-link-tile"
                        >
                          <i className="fas fa-handshake" aria-hidden="true"></i>
                          <span>Corporate Retainer</span>
                          <i className="fas fa-arrow-up-right-from-square tile-arrow" aria-hidden="true"></i>
                        </a>
                      </div>
                    </div>

                    {/* Unified SLA & Save Contact Footer Strip */}
                    <div className="dossier-footer-strip">
                      <div className="dossier-sla-inline">
                        <div className="sla-inline-stat">
                          <strong>&lt; 30 Min</strong>
                          <span>Priority Triage</span>
                        </div>
                        <div className="sla-inline-divider" aria-hidden="true"></div>
                        <div className="sla-inline-stat">
                          <strong>Mutual NDA</strong>
                          <span>Statutory Secrecy</span>
                        </div>
                        <div className="sla-inline-divider" aria-hidden="true"></div>
                        <div className="sla-inline-stat">
                          <strong>Partner Led</strong>
                          <span>Direct Review</span>
                        </div>
                      </div>

                      <div className="dossier-vcard-inline">
                        <div className="vcard-inline-meta">
                          <strong>Save Chambers Directory</strong>
                          <span>Hotline, email &amp; Nikol pin (.vcf)</span>
                        </div>
                        <button type="button" onClick={handleDownloadVCard} className="btn-vcard-download">
                          <i className="fas fa-download" aria-hidden="true"></i>
                          <span>Save Contact</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ========================================================
              COLUMN 2 (7fr): Precision Intake & Consultation Console
              ======================================================== */}
          <div className="contact-col-half contact-col-sticky">
            <ContactForm
              activeTab={activeTab}
              onTabChange={setActiveTab}
              urgency={activeUrgency}
              onUrgencyChange={setActiveUrgency}
            />
          </div>
        </div>
      </section>

      {/* ============================================================
          4. ARCHITECTURAL CHAMBERS & TRANSIT SPLIT SHOWCASE
          ============================================================ */}
      <section className="contact-chambers-section container">
        <div className="chambers-showcase-shell">
          {/* LEFT PANEL: Chambers Narrative, Standards Index & Obsidian Dock */}
          <div className="chambers-narrative-col">
            <div className="chambers-header-row">
              <div className="chambers-eyebrow-tag">
                <i className="fas fa-location-dot" aria-hidden="true"></i>
                <span>PHYSICAL CHAMBERS &bull; NIKOL CENTRAL</span>
              </div>
              <span className={`chambers-live-pill ${officeStatus.isOpen ? 'open' : 'closed'}`}>
                <span className="status-live-dot" aria-hidden="true"></span>
                <span>{officeStatus.isOpen ? 'Chambers Open' : 'Mon–Sat · 10–7 IST'}</span>
              </span>
            </div>

            <h2>Our Ahmedabad Practice Chambers</h2>
            <p className="chambers-lead-text">
              Schedule in-person boardroom reviews, scrutiny notice briefings, and statutory dossier handovers at our Hill Town Square executive chambers.
            </p>

            {/* Hairline Chambers Facility Index (Zero nested card clutter) */}
            <div className="chambers-facility-list">
              <div className="facility-row">
                <span className="facility-index">01</span>
                <div className="facility-copy">
                  <strong>Private Boardroom Suites</strong>
                  <span>Acoustic multi-director conference room equipped for live portal &amp; ledger reviews.</span>
                </div>
              </div>

              <div className="facility-row">
                <span className="facility-index">02</span>
                <div className="facility-copy">
                  <strong>Reserved Ground-Floor Parking</strong>
                  <span>Dedicated visitor bays for corporate directors and visiting founders.</span>
                </div>
              </div>

              <div className="facility-row">
                <span className="facility-index">03</span>
                <div className="facility-copy">
                  <strong>5 Mins from SP Ring Road</strong>
                  <span>Accessible commercial address on MG Road, Nikol, near Ganesh Opera.</span>
                </div>
              </div>

              <div className="facility-row">
                <span className="facility-index">04</span>
                <div className="facility-copy">
                  <strong>Notice Dossier Intake Desk</strong>
                  <span>Priority walk-in desk for physical scrutiny files, audit ledgers &amp; statutory notices.</span>
                </div>
              </div>
            </div>

            {/* Signature Obsidian Coordinates Dock */}
            <div className="chambers-obsidian-dock">
              <div className="dock-address-row">
                <div className="dock-pin-badge" aria-hidden="true">
                  <i className="fas fa-building-columns"></i>
                </div>
                <div className="dock-address-meta">
                  <strong>612, Hill Town Square, MG Road</strong>
                  <span>Near Ganesh Opera, Nikol, Ahmedabad</span>
                </div>
                <span className="dock-pin-chip">PIN 380049</span>
              </div>

              <div className="chambers-dock-actions">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-chambers-directions"
                >
                  <span>Get Directions</span>
                  <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </a>
                <button
                  type="button"
                  onClick={(e) => handleCopy(address, 'address-chambers', e)}
                  className={`btn-chambers-copy ${copiedField === 'address-chambers' ? 'copied' : ''}`}
                >
                  <i className={copiedField === 'address-chambers' ? 'fas fa-check' : 'far fa-copy'} aria-hidden="true"></i>
                  <span>{copiedField === 'address-chambers' ? 'Address Copied' : 'Copy Address'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: Flush Map Canvas with Control Header & Transit Rail */}
          <div className="chambers-map-col">
            <div className="map-control-bar">
              <div className="map-bar-identity">
                <span className="pulse-dot-green" aria-hidden="true"></span>
                <strong>Shree Chamunda Chambers</strong>
                <span className="map-bar-sub">&bull; Verified Pin</span>
              </div>
              <span className="map-bar-coords">MG Road &bull; NH 48 Corridor</span>
            </div>

            <div className="map-frame-box">
              <iframe
                title="Shree Chamunda Associates Practice Chambers - Nikol, Ahmedabad"
                src="https://maps.google.com/maps?q=612,+Hill+Town+Square,+MG+Road,+near+Ganesh+Opera,+Nikol,+Ahmedabad,+Gujarat+380049&t=&z=15&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: '440px', display: 'block' }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>

            <div className="chambers-transit-rail">
              <div className="transit-node">
                <span className="transit-label">Nikol Cross Rd</span>
                <strong>2 Mins</strong>
              </div>
              <div className="transit-sep" aria-hidden="true"></div>
              <div className="transit-node">
                <span className="transit-label">SP Ring Road</span>
                <strong>5 Mins</strong>
              </div>
              <div className="transit-sep" aria-hidden="true"></div>
              <div className="transit-node">
                <span className="transit-label">Ahmedabad Airport</span>
                <strong>22 Mins</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          5. ARCHITECTURAL CONSULTATION PROTOCOLS & EMERGENCY SPLIT
          ============================================================ */}
      {faqs.length > 0 && (
        <section className="contact-faqs-section container">
          <div className="section-header text-center">
            <span className="header-watermark" aria-hidden="true">CLARITY</span>
            <div className="luxury-header-halo" aria-hidden="true"></div>
            <div className="contact-eyebrow-badge">
              <span className="badge-index-chip">02</span>
              <i className="fas fa-circle-question" aria-hidden="true"></i>
              <span>REGULATORY ETHICS &bull; PRACTICE FAQS</span>
            </div>
            <h2 className="retainers-main-title">
              Frequently Asked Questions <br />
              <span className="title-burnished-gold">on Advisory Consultations</span>
            </h2>
            <p className="section-subtitle">
              Clear, binding policies regarding advisory sessions, confidentiality, and statutory representation under professional regulatory standards.
            </p>
          </div>

          <div className="faqs-editorial-split">
            {/* LEFT PANEL (4.2fr): Obsidian Emergency Escalation & Ethics Rail */}
            <aside className="faqs-emergency-rail">
              <div className="rail-kicker-pill">
                <span className="rail-pulse-dot" aria-hidden="true"></span>
                <span>URGENT NOTICE DESK &bull; &lt; 30M TRIAGE</span>
              </div>

              <h3>Facing an Imminent Statutory Assessment?</h3>
              <p className="rail-lead-text">
                Our direct tax attorneys and corporate advisors prioritize Section 148, 144, and GST DRC-01 scrutiny deadlines within 30 minutes.
              </p>

              <div className="rail-metrics-list">
                <div className="rail-metric-row">
                  <span className="metric-key">Priority Callback</span>
                  <strong>&lt; 30 Mins</strong>
                </div>
                <div className="rail-metric-row">
                  <span className="metric-key">Confidentiality</span>
                  <strong>Mutual NDA</strong>
                </div>
                <div className="rail-metric-row">
                  <span className="metric-key">Urgent Assessments</span>
                  <strong>Sec 148 &amp; DRC-01</strong>
                </div>
              </div>

              <div className="rail-cta-stack">
                <a href={`tel:${cleanPhone}`} className="btn-rail-emergency">
                  <i className="fas fa-phone-volume" aria-hidden="true"></i>
                  <span>Emergency Desk: {phone}</span>
                </a>
                <button type="button" onClick={handleBookUrgentSlot} className="btn-rail-book">
                  <i className="fas fa-calendar-check" aria-hidden="true"></i>
                  <span>Reserve Urgent 1-on-1 Slot</span>
                </button>
              </div>
            </aside>

            {/* RIGHT PANEL (7.8fr): Unified Hairline Protocol Ledger */}
            <div className="faqs-ledger-shell">
              <div className="faqs-ledger-topbar">
                <div className="ledger-topbar-left">
                  <span className="ledger-kicker">BINDING CONSULTATION PROTOCOLS</span>
                  <span className="ledger-count-chip">0{faqs.length} Policies</span>
                </div>
                <button type="button" onClick={handleToggleAllFaqs} className="btn-toggle-all-faqs">
                  <i className={`fas ${allFaqsOpen ? 'fa-compress-alt' : 'fa-expand-alt'}`} aria-hidden="true"></i>
                  <span>{allFaqsOpen ? 'Collapse All' : 'Expand All'}</span>
                </button>
              </div>

              <div className="faqs-ledger-list">
                {faqs.map((faq, idx) => {
                  const isOpen = openFaqIds.has(idx);
                  const faqNum = String(idx + 1).padStart(2, '0');
                  const copyKey = `faq-copy-${idx}`;
                  const isCopied = copiedField === copyKey;

                  return (
                    <article
                      key={faq._id || idx}
                      className={`faq-ledger-item ${isOpen ? 'open' : ''}`}
                    >
                      <button
                        type="button"
                        id={`contact-faq-trigger-${idx}`}
                        className="faq-question-bar"
                        onClick={() => toggleFaq(idx)}
                        aria-expanded={isOpen}
                        aria-controls={`contact-faq-panel-${idx}`}
                      >
                        <div className="faq-title-group">
                          <span className="faq-number-badge" aria-hidden="true">{faqNum}</span>
                          <div className="faq-heading-stack">
                            {faq.tag && <span className="faq-topic-pill">{faq.tag}</span>}
                            <h3>{faq.question}</h3>
                          </div>
                        </div>
                        <span className={`faq-chevron-icon ${isOpen ? 'rotated' : ''}`} aria-hidden="true">
                          <i className="fas fa-chevron-down"></i>
                        </span>
                      </button>

                      <div
                        id={`contact-faq-panel-${idx}`}
                        role="region"
                        aria-labelledby={`contact-faq-trigger-${idx}`}
                        className={`faqs-panel-collapse ${isOpen ? 'open' : ''}`}
                      >
                        <div className="faqs-panel-inner">
                          <div className="faq-answer-callout">
                            <p>{faq.answer}</p>
                          </div>

                          <div className="faq-answer-footer">
                            <span className="faq-footer-sig">
                              <i className="fas fa-shield-halved" aria-hidden="true"></i>
                              <span>Partner Advisory Standard</span>
                            </span>

                            <div className="faq-answer-actions">
                              <button
                                type="button"
                                className={`btn-faq-copy ${isCopied ? 'copied' : ''}`}
                                onClick={(e) => handleCopy(`${faq.question}\n\n${faq.answer}`, copyKey, e)}
                              >
                                <i className={isCopied ? 'fas fa-check' : 'far fa-copy'} aria-hidden="true"></i>
                                <span>{isCopied ? 'Copied' : 'Copy Policy'}</span>
                              </button>
                              <a
                                href={`https://wa.me/919510984735?text=${encodeURIComponent(`Hello Shree Chamunda Associates, I have a question regarding: "${faq.question}"`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-faq-wa"
                              >
                                <i className="fab fa-whatsapp" aria-hidden="true"></i>
                                <span>Ask Advisor</span>
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Contact;
