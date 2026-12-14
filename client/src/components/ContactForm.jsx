import { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { submitContact } from '../api';
import ExecutiveSelect from './ExecutiveSelect';
import './ContactForm.css';

const ContactForm = ({ activeTab: externalTab, onTabChange }) => {
  const location = useLocation();
  const [internalTab, setInternalTab] = useState('inquiry'); // 'inquiry' | 'consultation'
  const activeTab = externalTab !== undefined ? externalTab : internalTab;

  const handleTabSwitch = useCallback((tab) => {
    if (onTabChange) {
      onTabChange(tab);
    }
    setInternalTab(tab);
  }, [onTabChange]);

  const [consultationMode, setConsultationMode] = useState('office'); // 'office' | 'virtual' | 'phone'
  const [preferredSlot, setPreferredSlot] = useState('morning'); // 'morning' | 'afternoon' | 'evening'
  const [urgency, setUrgency] = useState('standard'); // 'standard' | 'priority' | 'urgent'
  const [refId, setRefId] = useState('');
  const [submissionMeta, setSubmissionMeta] = useState({
    email: '',
    type: 'inquiry',
    emailStatus: null,
  });

  // Dynamically compute the next 5 upcoming business days (Mon–Sat, skipping Sundays)
  const businessDays = useMemo(() => {
    const days = [];
    const now = new Date();
    let count = 0;
    // If it's already after 6:30 PM, start offering slots from tomorrow
    let offset = (now.getHours() >= 18 && now.getMinutes() >= 30) ? 1 : 0;

    while (count < 5) {
      const d = new Date(now);
      d.setDate(now.getDate() + offset);
      const dayOfWeek = d.getDay(); // 0 is Sunday
      if (dayOfWeek !== 0) {
        const isToday = offset === 0;
        const isTomorrow = offset === 1;
        const label = isToday ? 'Today' : isTomorrow ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short' });
        const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
        const fullDate = d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });

        days.push({
          id: d.toISOString().split('T')[0],
          label,
          dateStr,
          dayName,
          fullDate,
          isFastest: count === 0,
        });
        count++;
      }
      offset++;
    }
    return days;
  }, []);

  const [selectedDateId, setSelectedDateId] = useState(() => (businessDays[0]?.id || ''));

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: '',
    message: '',
  });

  const [status, setStatus] = useState({
    submitting: false,
    success: false,
    error: null,
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const serviceParam = params.get('service');
    const tabParam = params.get('tab');

    if (tabParam && (tabParam === 'inquiry' || tabParam === 'consultation')) {
      handleTabSwitch(tabParam);
    }

    if (serviceParam) {
      setFormData((prev) => ({
        ...prev,
        service: serviceParam,
      }));
    } else if (location.state && location.state.service) {
      setFormData((prev) => ({
        ...prev,
        service: location.state.service,
      }));
    } else if (location.state && location.state.planName) {
      setFormData((prev) => ({
        ...prev,
        service: `Inquiry about: ${location.state.planName}`,
      }));
    }
  }, [location.search, location.state, handleTabSwitch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      service: '',
      message: '',
    });
    setStatus({
      submitting: false,
      success: false,
      error: null,
    });
    setSubmissionMeta({ email: '', type: 'inquiry', emailStatus: null });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ submitting: true, success: false, error: null });

    const modeLabel = consultationMode === 'office'
      ? 'In-Person (Nikol Chambers)'
      : consultationMode === 'virtual'
      ? 'Virtual Google Meet HD'
      : 'Direct Partner Phone Advisory';

    const slotLabel = preferredSlot === 'morning'
      ? 'Morning (10:30 AM - 1:00 PM)'
      : preferredSlot === 'afternoon'
      ? 'Afternoon (2:00 PM - 5:00 PM)'
      : 'Evening (5:00 PM - 7:00 PM)';

    const urgencyLabel = urgency === 'urgent'
      ? 'URGENT (< 48h Notice Deadline)'
      : urgency === 'priority'
      ? 'Priority (< 7 Days)'
      : 'Standard';

    const selectedDayObj = businessDays.find((b) => b.id === selectedDateId) || businessDays[0];
    const dateFormatted = selectedDayObj ? `${selectedDayObj.fullDate} (${selectedDayObj.label})` : 'Next Available Slot';

    // Format rich service title & message while preserving backend schema compatibility
    let formattedService = formData.service || (activeTab === 'consultation' ? '1-on-1 Senior Advisory Consultation' : 'General Tax Advisory');
    if (activeTab === 'consultation') {
      formattedService = `[${consultationMode.toUpperCase()}] ${formattedService}`;
    }

    let formattedMessage = '';
    if (activeTab === 'consultation') {
      formattedMessage = `[EXECUTIVE 1-ON-1 CONSULTATION RESERVATION]\n` +
        `• Consultation Mode: ${modeLabel}\n` +
        `• Preferred Date: ${dateFormatted}\n` +
        `• Advisory Window: ${slotLabel}\n` +
        `• Statutory Urgency: ${urgencyLabel}\n\n` +
        `[CLIENT BRIEF / CASE DOSSIER]\n` +
        `${formData.message.trim()}`;
    } else {
      formattedMessage = `[OFFICIAL INQUIRY - ${urgencyLabel}]\n\n` +
        `${formData.message.trim()}`;
    }

    let formattedPhone = formData.phone.trim();
    if (formattedPhone) {
      const digitsOnly = formattedPhone.replace(/[^0-9]/g, '');
      if (digitsOnly.length === 10) {
        formattedPhone = `+91${digitsOnly}`;
      } else if (digitsOnly.length > 10 && !formattedPhone.startsWith('+')) {
        formattedPhone = `+${digitsOnly}`;
      }
    }

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formattedPhone,
      service: formattedService,
      message: formattedMessage,
    };

    try {
      const res = await submitContact(payload);
      const serverRef = res?.data?._id ? `SCA-${res.data._id.slice(-6).toUpperCase()}` : null;
      const generatedRef = serverRef || `SCA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      setRefId(generatedRef);
      setSubmissionMeta({
        email: payload.email,
        type: activeTab,
        emailStatus: res?.emailStatus || null,
      });
      setStatus({ submitting: false, success: true, error: null });
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Submission failed. Please try again.';
      setStatus({ submitting: false, success: false, error: errMsg });
    }
  };

  const selectedDayDisplay = useMemo(() => {
    const found = businessDays.find((b) => b.id === selectedDateId) || businessDays[0];
    return found ? `${found.dateStr} (${found.dayName})` : 'Earliest Slot';
  }, [businessDays, selectedDateId]);

  const modeDisplay = consultationMode === 'office'
    ? 'In-Person Chambers'
    : consultationMode === 'virtual'
    ? 'Google Meet HD'
    : 'Direct Partner Line';

  const slotDisplay = preferredSlot === 'morning'
    ? 'Morning · 10:30 AM – 1:00 PM'
    : preferredSlot === 'afternoon'
    ? 'Afternoon · 2:00 PM – 5:00 PM'
    : 'Evening · 5:00 PM – 7:00 PM';

  return (
    <div className="contact-bento-form-wrap">
      {/* Flush Architectural Mode Switcher */}
      <div className="contact-mode-tabs" role="tablist" aria-label="Consultation or General Inquiry">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inquiry'}
          className={`mode-tab-btn ${activeTab === 'inquiry' ? 'active' : ''}`}
          onClick={() => handleTabSwitch('inquiry')}
        >
          <span className="tab-icon-wrap" aria-hidden="true">
            <i className="fas fa-file-invoice"></i>
          </span>
          <span className="tab-text-stack">
            <span className="tab-text-title">General Inquiry</span>
            <span className="tab-text-sub">Written brief &amp; fee quote</span>
          </span>
          <span className="tab-pill-badge fast-response">Quick Intake</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'consultation'}
          className={`mode-tab-btn ${activeTab === 'consultation' ? 'active' : ''}`}
          onClick={() => handleTabSwitch('consultation')}
        >
          <span className="tab-icon-wrap" aria-hidden="true">
            <i className="fas fa-calendar-check"></i>
          </span>
          <span className="tab-text-stack">
            <span className="tab-text-title">1-on-1 Session</span>
            <span className="tab-text-sub">Schedule partner calendar</span>
          </span>
          <span className="tab-pill-badge direct-partner">Priority</span>
        </button>
      </div>

      <div className="contact-bento-form-header executive-intake-header">
        <div className="form-header-left">
          <div className={`contact-bento-icon ${activeTab === 'consultation' ? 'partner-consultation-icon' : ''}`} aria-hidden="true">
            <i className={activeTab === 'consultation' ? 'fas fa-scale-balanced' : 'fas fa-paper-plane'}></i>
          </div>
          <div className="contact-bento-title-wrap">
            <span className="contact-bento-kicker">
              {activeTab === 'consultation'
                ? 'SENIOR PARTNER ADVISORY CHAMBERS • 100% CONFIDENTIAL'
                : 'OFFICIAL INQUIRY DESK • CONFIDENTIAL INTAKE'}
            </span>
            <h3>
              {activeTab === 'consultation'
                ? 'Reserve 1-on-1 Senior Advisory Consultation'
                : 'Send an Official Inquiry'}
            </h3>
          </div>
        </div>

        <div className="header-triage-badge">
          <span className="triage-dot" aria-hidden="true"></span>
          <span>{activeTab === 'consultation' ? 'Partner Direct' : 'Active Intake'}</span>
        </div>
      </div>

      <div className="contact-bento-form-body">
        {status.success ? (
          /* ============================================================
             10/10 EXECUTIVE CONFIRMATION CARD (Post-Submission)
             ============================================================ */
          <div className="consultation-success-card fade-in">
            <div className="success-pulse-ring">
              <i className="fas fa-check"></i>
            </div>

            <div className="success-header-text">
              <span className="success-kicker">TRANSMISSION CONFIRMED</span>
              <h3>
                {submissionMeta.type === 'consultation'
                  ? 'You Have Successfully Sent Your Consultation Request to Shree Chamunda Associates'
                  : 'You Have Successfully Sent Your Inquiry to Shree Chamunda Associates'}
              </h3>
              <p>
                Your request has been logged and prioritized by our Senior Direct Tax &amp; GST Compliance Division.
              </p>
            </div>

            {submissionMeta.emailStatus && (
              <div className={`success-email-banner ${submissionMeta.emailStatus.clientSent ? 'delivered' : 'pending'}`}>
                <i className={`fas ${submissionMeta.emailStatus.clientSent ? 'fa-envelope-circle-check' : 'fa-circle-info'}`} aria-hidden="true"></i>
                <div>
                  {submissionMeta.emailStatus.clientSent ? (
                    <>
                      <strong>Confirmation Email Delivered</strong>
                      <span>
                        A receipt confirming your inquiry to Shree Chamunda Associates has been sent to <strong>{submissionMeta.email}</strong>. Please check Spam/Promotions if not in Primary.
                      </span>
                    </>
                  ) : (
                    <>
                      <strong>Inquiry Saved &bull; Instant Email Confirmation Pending</strong>
                      <span>
                        Your request is saved in our portal, but automated email delivery is currently unavailable. Please tap WhatsApp below for immediate confirmation.
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Reference Tracking Ticket */}
            <div className="success-ticket-box">
              <div className="ticket-field">
                <span className="ticket-label">Tracking Reference</span>
                <strong className="ticket-value ref-code">{refId || '#SCA-2026-ACTIVE'}</strong>
              </div>
              <div className="ticket-divider"></div>
              <div className="ticket-field">
                <span className="ticket-label">Desk Status</span>
                <strong className="ticket-value status-active">
                  <span className="pulse-dot"></span> In Queue for Partner Review
                </strong>
              </div>
            </div>

            {/* Next Steps Roadmap */}
            <div className="success-steps-roadmap">
              <div className="step-item">
                <div className="step-num">1</div>
                <div className="step-text">
                  <strong>Partner Case Triage</strong>
                  <span>Case documents &amp; statutory deadlines evaluated</span>
                </div>
              </div>
              <div className="step-item">
                <div className="step-num">2</div>
                <div className="step-text">
                  <strong>Direct Callback</strong>
                  <span>Senior practice advisor calls within scheduled window</span>
                </div>
              </div>
              <div className="step-item">
                <div className="step-num">3</div>
                <div className="step-text">
                  <strong>Action Plan Delivery</strong>
                  <span>Tailored compliance roadmap or audit defense delivered</span>
                </div>
              </div>
            </div>

            <div className="success-card-actions">
              <button type="button" onClick={resetForm} className="btn-success-reset">
                <i className="fas fa-redo"></i> Submit Another Request
              </button>
              <a
                href={`https://wa.me/919510984735?text=${encodeURIComponent(`Hello Shree Chamunda Associates, I just booked an appointment / inquiry on the website with Reference ID ${refId}. Could you please confirm?`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-success-wa"
              >
                <i className="fab fa-whatsapp"></i> Instant WhatsApp Follow-up
              </a>
            </div>
          </div>
        ) : (
          /* ============================================================
             EXECUTIVE INQUIRY / CONSULTATION FORM
             ============================================================ */
          <>
            <p className="contact-form-subtitle">
              {activeTab === 'consultation'
                ? 'Select your preferred channel, calendar date, and consultation window. A designated Senior Tax Practice Consultant will lead your session.'
                : 'Direct transmission to our Senior Tax Partners. Every inquiry is analyzed for compliance deadlines, notice liabilities, and tax optimization.'}
            </p>

            {/* Consultation Deliverables & Session Scope Strip */}
            {activeTab === 'consultation' && (
              <div className="session-scope-ribbon fade-in">
                <div className="scope-item">
                  <i className="fas fa-file-invoice-dollar"></i>
                  <div className="scope-text">
                    <strong>Pre-Session Audit</strong>
                    <span>Notice DIN &amp; filings review</span>
                  </div>
                </div>
                <div className="scope-divider"></div>
                <div className="scope-item">
                  <i className="fas fa-user-shield"></i>
                  <div className="scope-text">
                    <strong>Partner-Led (30–45m)</strong>
                    <span>Direct Partner Oversight</span>
                  </div>
                </div>
                <div className="scope-divider"></div>
                <div className="scope-item">
                  <i className="fas fa-clipboard-check"></i>
                  <div className="scope-text">
                    <strong>Written Action Memo</strong>
                    <span>Legal opinion &amp; roadmaps</span>
                  </div>
                </div>
              </div>
            )}

            {status.error && (
              <div className="contact-error-banner fade-in">
                <i className="fas fa-exclamation-triangle"></i>
                <p>{status.error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="contact-form-elements">
              {/* Consultation Specific Selectors (Channel, Date, Slot) */}
              {activeTab === 'consultation' && (
                <div className="consultation-compact-stack fade-in">
                  {/* Step 1: Channel Selector */}
                  <div className="compact-selector-block">
                    <div className="compact-header-row">
                      <span className="compact-step-label">1. CONSULTATION CHANNEL</span>
                      <span className="compact-tag-pill">
                        <i className="fas fa-shield-halved"></i> 100% Partner-Led
                      </span>
                    </div>
                    <div className="consultation-mode-grid-3">
                      <button
                        type="button"
                        className={`compact-mode-card ${consultationMode === 'office' ? 'active' : ''}`}
                        onClick={() => setConsultationMode('office')}
                      >
                        <div className="compact-card-icon"><i className="fas fa-building-columns"></i></div>
                        <div className="compact-card-info">
                          <strong>In-Person Chambers</strong>
                          <span>Nikol, Ahmedabad</span>
                        </div>
                        {consultationMode === 'office' && <i className="fas fa-check-circle compact-check"></i>}
                      </button>

                      <button
                        type="button"
                        className={`compact-mode-card ${consultationMode === 'virtual' ? 'active' : ''}`}
                        onClick={() => setConsultationMode('virtual')}
                      >
                        <div className="compact-card-icon"><i className="fas fa-video"></i></div>
                        <div className="compact-card-info">
                          <strong>Virtual Video</strong>
                          <span>Google Meet HD</span>
                        </div>
                        {consultationMode === 'virtual' && <i className="fas fa-check-circle compact-check"></i>}
                      </button>

                      <button
                        type="button"
                        className={`compact-mode-card ${consultationMode === 'phone' ? 'active' : ''}`}
                        onClick={() => setConsultationMode('phone')}
                      >
                        <div className="compact-card-icon"><i className="fas fa-phone-volume"></i></div>
                        <div className="compact-card-info">
                          <strong>Direct Advisory Line</strong>
                          <span>Immediate Triage</span>
                        </div>
                        {consultationMode === 'phone' && <i className="fas fa-check-circle compact-check"></i>}
                      </button>
                    </div>
                  </div>

                  {/* Step 2: Preferred Consultation Date (Next 5 Business Days) */}
                  <div className="compact-selector-block">
                    <div className="compact-header-row">
                      <span className="compact-step-label">2. PREFERRED CONSULTATION DATE</span>
                      <span className="compact-tag-pill">
                        <i className="far fa-calendar-check"></i> Mon – Sat Available
                      </span>
                    </div>
                    <div className="consultation-dates-grid-5">
                      {businessDays.map((d) => {
                        const isSelected = selectedDateId === d.id;
                        return (
                          <button
                            key={d.id}
                            type="button"
                            className={`compact-date-card ${isSelected ? 'active' : ''} ${d.isFastest ? 'is-fastest' : ''}`}
                            onClick={() => setSelectedDateId(d.id)}
                          >
                            <span className="date-card-top">
                              <span className="date-card-label">{d.isFastest ? 'Earliest' : d.label}</span>
                              {isSelected && <i className="fas fa-check-circle date-check-icon" aria-hidden="true"></i>}
                            </span>
                            <strong className="date-card-num">{d.dateStr}</strong>
                            <span className="date-card-sub">{d.dayName}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 3: Timing Slot Selector */}
                  <div className="compact-selector-block">
                    <div className="compact-header-row">
                      <span className="compact-step-label">3. PREFERRED ADVISORY WINDOW</span>
                      <span className="compact-tag-pill">
                        <i className="far fa-clock"></i> IST Timezone
                      </span>
                    </div>
                    <div className="consultation-slot-grid-3">
                      <button
                        type="button"
                        className={`compact-slot-card ${preferredSlot === 'morning' ? 'active' : ''}`}
                        onClick={() => setPreferredSlot('morning')}
                      >
                        <i className="fas fa-sun"></i>
                        <span className="slot-title">Morning</span>
                        <span className="slot-time">10:30 AM – 1:00 PM</span>
                      </button>

                      <button
                        type="button"
                        className={`compact-slot-card ${preferredSlot === 'afternoon' ? 'active' : ''}`}
                        onClick={() => setPreferredSlot('afternoon')}
                      >
                        <i className="fas fa-cloud-sun"></i>
                        <span className="slot-title">Afternoon</span>
                        <span className="slot-time">2:00 PM – 5:00 PM</span>
                      </button>

                      <button
                        type="button"
                        className={`compact-slot-card ${preferredSlot === 'evening' ? 'active' : ''}`}
                        onClick={() => setPreferredSlot('evening')}
                      >
                        <i className="fas fa-moon"></i>
                        <span className="slot-title">Evening</span>
                        <span className="slot-time">5:00 PM – 7:00 PM</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Urgency Level Chips */}
              <div className="urgency-selector-block">
                <div className="urgency-header-row">
                  <label className="form-sub-label">Statutory Notice Urgency &amp; Deadline</label>
                  <span className="urgency-tip">Enables immediate priority partner triage</span>
                </div>
                <div className="urgency-chips-row">
                  <button
                    type="button"
                    className={`urgency-chip ${urgency === 'standard' ? 'active standard' : ''}`}
                    onClick={() => setUrgency('standard')}
                  >
                    <span className="dot standard"></span> Standard Inquiry
                  </button>
                  <button
                    type="button"
                    className={`urgency-chip ${urgency === 'priority' ? 'active priority' : ''}`}
                    onClick={() => setUrgency('priority')}
                  >
                    <span className="dot priority"></span> Filing Due &lt; 7 Days
                  </button>
                  <button
                    type="button"
                    className={`urgency-chip ${urgency === 'urgent' ? 'active urgent' : ''}`}
                    onClick={() => setUrgency('urgent')}
                  >
                    <span className="dot urgent"></span> <i className="fas fa-triangle-exclamation"></i> Urgent Notice &lt; 48h
                  </button>
                </div>
              </div>

              {/* Core Contact Inputs */}
              <div className="form-section-divider">
                <span>Client Credentials &amp; Matter Scope</span>
              </div>

              <div className="contact-form-group">
                <label htmlFor="contact-name" className="luxury-input-label">
                  Full Name or Organization <span className="req-star">*</span>
                </label>
                <div className="input-with-icon">
                  <i className="fas fa-user input-icon" aria-hidden="true"></i>
                  <input
                    type="text"
                    id="contact-name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Rajesh Patel / Enterprise Group"
                    className="contact-custom-input with-left-icon"
                  />
                </div>
              </div>

              <div className="contact-form-row">
                <div className="contact-form-group">
                  <label htmlFor="contact-email" className="luxury-input-label">
                    Official Email Address <span className="req-star">*</span>
                  </label>
                  <div className="input-with-icon">
                    <i className="fas fa-envelope input-icon" aria-hidden="true"></i>
                    <input
                      type="email"
                      id="contact-email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="client@enterprise.com"
                      className="contact-custom-input with-left-icon"
                    />
                  </div>
                </div>

                <div className="contact-form-group">
                  <div className="field-label-row">
                    <label htmlFor="contact-phone" className="luxury-input-label">
                      Phone Number
                    </label>
                    <span className="field-meta-hint">
                      <span className="wa-dot" aria-hidden="true"></span> WhatsApp active
                    </span>
                  </div>
                  <div className="unified-phone-box">
                    <div className="phone-flag-segment" aria-hidden="true">
                      <svg width="16" height="11" viewBox="0 0 18 12" fill="none" xmlns="http://www.w3.org/2000/svg" className="in-flag-svg">
                        <rect width="18" height="4" fill="#FF9933" rx="0.5" />
                        <rect y="4" width="18" height="4" fill="#FFFFFF" />
                        <rect y="8" width="18" height="4" fill="#138808" rx="0.5" />
                        <circle cx="9" cy="6" r="1.4" stroke="#000080" strokeWidth="0.6" />
                      </svg>
                      <span className="prefix-code">+91</span>
                    </div>
                    <input
                      type="tel"
                      id="contact-phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="98765 43210"
                      className="unified-phone-field"
                    />
                  </div>
                </div>
              </div>

              <div className="contact-form-group">
                <label htmlFor="contact-service" className="luxury-input-label">
                  Primary Practice Domain or Service Needed
                </label>
                <ExecutiveSelect
                  id="contact-service"
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  placeholder="Select a practice area or advisory domain"
                />
              </div>

              <div className="contact-form-group">
                <div className="field-label-row">
                  <label htmlFor="contact-message" className="luxury-input-label">
                    Case Details or Business Inquiry <span className="req-star">*</span>
                  </label>
                  <span className={`char-counter ${formData.message.length > 1800 ? 'near-limit' : ''}`}>
                    {formData.message.length} / 2000
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  minLength={10}
                  maxLength={2000}
                  rows="4"
                  placeholder={
                    activeTab === 'consultation'
                      ? 'Please briefly outline your business structure, notice DIN, assessment year, or specific questions for our senior advisors...'
                      : 'Describe your requirements, annual turnover, filing status, or questions for our senior partners...'
                  }
                  className="contact-custom-textarea"
                ></textarea>
              </div>

              {activeTab === 'consultation' && (
                <div className="booking-live-summary fade-in" aria-live="polite">
                  <span className="summary-label">
                    <i className="fas fa-calendar-check" aria-hidden="true"></i> Selected Slot
                  </span>
                  <div className="summary-values">
                    <span>{modeDisplay}</span>
                    <span className="summary-dot" aria-hidden="true">&bull;</span>
                    <span>{selectedDayDisplay}</span>
                    <span className="summary-dot" aria-hidden="true">&bull;</span>
                    <span>{slotDisplay}</span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className={`btn-contact-submit ${status.submitting ? 'submitting' : ''}`}
                disabled={status.submitting}
              >
                {status.submitting ? (
                  <>
                    <i className="fas fa-circle-notch fa-spin" aria-hidden="true"></i>
                    <span>Securing Transmission to Partners...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {activeTab === 'consultation' ? 'Confirm & Reserve Advisory Consultation' : 'Submit Official Inquiry'}
                    </span>
                    <i className="fas fa-arrow-right btn-cta-arrow" aria-hidden="true"></i>
                  </>
                )}
              </button>
            </form>

            <div className="form-assurance-bar">
              <span className="assurance-token">
                <i className="fas fa-lock" aria-hidden="true"></i> 256-Bit Encrypted
              </span>
              <span className="assurance-sep" aria-hidden="true">&bull;</span>
              <span className="assurance-token">
                <i className="fas fa-scale-balanced" aria-hidden="true"></i> Mutual NDA Privilege
              </span>
              <span className="assurance-sep" aria-hidden="true">&bull;</span>
              <span className="assurance-token">
                <i className="fas fa-clock" aria-hidden="true"></i> Partner Triage &lt; 30m
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ContactForm;
