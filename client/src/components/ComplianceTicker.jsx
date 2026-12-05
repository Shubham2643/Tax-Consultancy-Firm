import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './ComplianceTicker.css';

const COMPLIANCE_DEADLINES = [
  {
    id: 1,
    badge: 'ADVANCE TAX',
    badgeType: 'urgent',
    date: 'Quarterly (15th)',
    title: 'Advance Tax Quarterly Installment (FY 26-27)',
    mobileTitle: 'Advance Tax Quarterly Due',
    description: 'Mandatory quarterly advance tax installments (15% Jun, 45% Sep, 75% Dec, 100% Mar) under Sec 208/211.',
    statute: 'Sec 208/211 Income Tax Act',
    actionText: 'Calculate Advance Tax',
    link: '/calculators?tool=advance-tax',
  },
  {
    id: 2,
    badge: 'GST RETURN',
    badgeType: 'warning',
    date: '20th Monthly',
    title: 'GSTR-3B Monthly Summary Return',
    mobileTitle: 'GSTR-3B Return Due',
    description: 'Monthly summary return & net cash liability payment with GSTR-2B inward ITC reconciliation.',
    statute: 'CGST Act Sec 39',
    actionText: 'Compute GST',
    link: '/calculators?tool=gst',
  },
  {
    id: 3,
    badge: 'TDS / TCS',
    badgeType: 'info',
    date: '07th Monthly',
    title: 'Monthly Challan 281 Deposit',
    mobileTitle: 'TDS Challan 281 Due',
    description: 'Statutory deposit of tax deducted at source (TDS) under Salaries, Contractors & Professional fees.',
    statute: 'Sec 200(1) Income Tax Act',
    actionText: 'TDS Rate Calc',
    link: '/calculators?tool=tds',
  },
  {
    id: 4,
    badge: 'TAX AUDIT',
    badgeType: 'urgent',
    date: '31 Oct',
    title: 'Section 44AB Tax Audit Report',
    mobileTitle: 'Sec 44AB Audit Due',
    description: 'Mandatory electronic submission of Form 3CA/3CB-3CD for corporate & eligible business entities.',
    statute: 'Sec 44AB Income Tax Act',
    actionText: 'Schedule Audit Desk',
    link: '/services/internal-audit-services',
  },
  {
    id: 5,
    badge: 'ROC FILING',
    badgeType: 'info',
    date: '30 Nov',
    title: 'MCA Annual Governance (AOC-4 / MGT-7)',
    mobileTitle: 'MCA Annual Filing Due',
    description: 'Annual statutory financial statement filing on MCA 21 portal for all incorporated companies.',
    statute: 'Companies Act, 2013',
    actionText: 'Consult ROC Advisor',
    link: '/services/business-incorporation-services',
  },
];

const ComplianceTicker = () => {
  const [isPaused, setIsPaused] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [mobileIdx, setMobileIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMobileIdx((prev) => (prev + 1) % COMPLIANCE_DEADLINES.length);
    }, 3800);
    return () => clearInterval(timer);
  }, []);

  if (isDismissed) return null;

  const currentItem = COMPLIANCE_DEADLINES[mobileIdx];

  return (
    <div 
      className="compliance-ticker-strip" 
      aria-label="Statutory Compliance & Due Date Ticker"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* DESKTOP VIEW (> 768px): Seamless Infinite Scrolling Marquee */}
      <div className="compliance-ticker-container desktop-ticker-view">
        {/* Left Status Beacon & Radar Dock */}
        <div className="compliance-radar-dock">
          <span className="ticker-live-beacon" aria-hidden="true">
            <span className="beacon-ping"></span>
            <span className="beacon-core"></span>
          </span>
          <div className="radar-dock-text">
            <span className="radar-dock-title">
              <i className="fas fa-shield-halved radar-dock-icon" aria-hidden="true"></i>
              LIVE COMPLIANCE RADAR
            </span>
            <span className="radar-dock-sub">Statutory Deadlines</span>
          </div>
        </div>

        {/* Scrolling Deadlines Marquee */}
        <div className="compliance-marquee-wrapper">
          <div className={`compliance-marquee-track ${isPaused ? 'marquee-paused' : ''}`}>
            {/* Duplicated list for seamless infinite loop */}
            {[...COMPLIANCE_DEADLINES, ...COMPLIANCE_DEADLINES].map((item, idx) => (
              <Link 
                to={item.link} 
                key={`${item.id}-${idx}`} 
                className="compliance-radar-card"
                title={`${item.title} (${item.date}) — ${item.statute} • Click to open calculator`}
              >
                {/* Category & Urgency Pill */}
                <span className={`radar-card-badge badge-${item.badgeType}`}>
                  {item.badge}
                </span>

                {/* Due Date Chip */}
                <span className="radar-card-date">
                  <i className="far fa-calendar-alt" aria-hidden="true"></i>
                  <span>{item.date}</span>
                </span>

                <span className="radar-card-divider" aria-hidden="true"></span>

                {/* Title & Section Tag */}
                <span className="radar-card-title">{item.title}</span>
                <span className="radar-card-statute">{item.statute}</span>

                {/* Action CTA Tag */}
                <span className="radar-card-action">
                  <span>{item.actionText}</span>
                  <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Right Tools Hub & Quick Links */}
        <div className="compliance-ticker-tools">
          <Link 
            to="/compliance-calendar" 
            className="ticker-calendar-link"
            title="Open Full Statutory Compliance Calendar"
          >
            <i className="far fa-calendar-check" aria-hidden="true"></i>
            <span className="calendar-link-text">Calendar</span>
          </Link>

          <button 
            type="button" 
            className="ticker-dismiss-btn" 
            onClick={() => setIsDismissed(true)}
            aria-label="Dismiss compliance ticker"
            title="Dismiss ticker for this session"
          >
            <i className="fas fa-times" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      {/* MOBILE VIEW (<= 768px): Dedicated Full-Width Rotating Due Date Pill */}
      <div className="compliance-ticker-container mobile-ticker-view">
        {/* Dynamic Rotating Single-Item Card with Integrated Beacon Date Pill */}
        <div className="mobile-item-carousel">
          <Link 
            key={currentItem.id} 
            to={currentItem.link} 
            className="mobile-item-chip-link"
            title={`${currentItem.title} (${currentItem.date}) - Tap to open statutory tool`}
          >
            {/* Live Beacon Integrated Date Badge */}
            <span className={`mobile-radar-date-badge badge-${currentItem.badgeType}`}>
              <span className="ticker-live-beacon" aria-hidden="true">
                <span className="beacon-ping"></span>
                <span className="beacon-core"></span>
              </span>
              <span>{currentItem.date}</span>
            </span>

            {/* Crystal Clear Full Due Date Title */}
            <span className="mobile-item-title">
              {currentItem.mobileTitle || currentItem.title}
            </span>

            <i className="fas fa-chevron-right mobile-arrow-icon" aria-hidden="true"></i>
          </Link>
        </div>

        {/* Compact Dismiss Action */}
        <div className="mobile-ticker-actions">
          <button 
            type="button" 
            className="ticker-dismiss-btn" 
            onClick={() => setIsDismissed(true)}
            aria-label="Dismiss compliance ticker"
            title="Dismiss ticker"
          >
            <i className="fas fa-times" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComplianceTicker;
