import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBlogs, subscribeNewsletter } from '../api';
import useFetch from '../hooks/useFetch';
import useSEO from '../hooks/useSEO';
import './Blog.css';

const CATEGORIES = ['All', 'GST', 'Income Tax', 'Business Startups', 'Compliance', 'Saved'];

const CATEGORY_META = {
  All: { label: 'All Briefs', icon: 'fa-solid fa-layer-group' },
  GST: { label: 'GST Law', icon: 'fa-solid fa-receipt' },
  'Income Tax': { label: 'Income Tax', icon: 'fa-solid fa-file-invoice-dollar' },
  'Business Startups': { label: 'Corporate', icon: 'fa-solid fa-building' },
  Compliance: { label: 'Compliance', icon: 'fa-solid fa-shield-halved' },
  Saved: { label: 'Saved', icon: 'fa-solid fa-bookmark' },
};

const TRENDING_TOPICS = [
  'GST Registration',
  'ITR Filing',
  'LLP vs Pvt Ltd',
  'Bookkeeping',
  'Tax Saving',
  'Compliance',
];

const SORT_OPTIONS = [
  {
    id: 'latest',
    label: 'Newest First',
    desc: 'Latest regulatory circulars & notifications',
    icon: 'fa-solid fa-calendar-plus',
  },
  {
    id: 'quickest',
    label: 'Quickest Read',
    desc: 'Concise executive briefings under 6 mins',
    icon: 'fa-solid fa-bolt',
  },
  {
    id: 'oldest',
    label: 'Oldest First',
    desc: 'Chronological statutory archive',
    icon: 'fa-solid fa-clock-rotate-left',
  },
];

const sanitizeComplianceText = (text) => {
  if (!text) return '';
  return text
    .replace(/\bCA\s+Rajesh\s+Sharma\b/gi, 'Rajesh Sharma, Senior Partner')
    .replace(/\bCA\s+Guide\b/gi, 'Expert Guide')
    .replace(/\bCA\s+([A-Z])/g, '$1')
    .replace(/\bCA\b\.?\s*/g, 'Tax Counsel ');
};

const formatDate = (dateString) => {
  if (!dateString) return 'Recent Circular';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Recent Circular';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const Blog = () => {
  useSEO({
    title: 'Knowledge Hub & Tax Articles | Shree Chamunda Associates',
    description:
      'Expert insights, Union Budget breakdowns, GST guides, and Income Tax updates from experienced Senior Tax Consultants.',
  });

  const navigate = useNavigate();
  const { data: response, loading, error } = useFetch(getBlogs);
  const blogs = useMemo(() => response?.data || [], [response]);

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [sortBy, setSortBy] = useState('latest');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef(null);

  const [openingBlogId, setOpeningBlogId] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const [newsletterError, setNewsletterError] = useState('');

  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('saved_blogs') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sortRef.current && !sortRef.current.contains(event.target)) {
        setIsSortOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = {
      All: blogs.length,
      GST: 0,
      'Income Tax': 0,
      'Business Startups': 0,
      Compliance: 0,
      Saved: 0,
    };
    for (const blog of blogs) {
      if (blog.category && Object.prototype.hasOwnProperty.call(counts, blog.category)) {
        counts[blog.category] += 1;
      }
      if (bookmarks.includes(blog._id)) {
        counts.Saved += 1;
      }
    }
    return counts;
  }, [blogs, bookmarks]);

  const sortedBlogs = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = blogs.filter((blog) => {
      if (activeCategory === 'Saved') {
        if (!bookmarks.includes(blog._id)) return false;
      } else if (activeCategory !== 'All' && blog.category !== activeCategory) {
        return false;
      }

      if (!query) return true;
      const inTitle = (blog.title || '').toLowerCase().includes(query);
      const inSummary = (blog.summary || '').toLowerCase().includes(query);
      const inCategory = (blog.category || '').toLowerCase().includes(query);
      const inTags = Array.isArray(blog.tags) && blog.tags.some((tag) => tag.toLowerCase().includes(query));
      return inTitle || inSummary || inCategory || inTags;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.createdAt || a.publishedAt || 0) - new Date(b.createdAt || b.publishedAt || 0);
      }
      if (sortBy === 'quickest') {
        const getMinutes = (rt) => parseInt(rt, 10) || 5;
        return getMinutes(a.readTime) - getMinutes(b.readTime);
      }
      return new Date(b.createdAt || b.publishedAt || 0) - new Date(a.createdAt || a.publishedAt || 0);
    });
  }, [blogs, activeCategory, search, sortBy, bookmarks]);

  const showSpotlight = Boolean(sortedBlogs.length > 0 && !search.trim() && activeCategory !== 'Saved');
  const featuredPost = showSpotlight ? sortedBlogs[0] : null;
  const gridPosts = featuredPost ? sortedBlogs.slice(1) : sortedBlogs;

  const handleOpenArticle = (e, blogId) => {
    if (
      e.target.closest('.blog-bookmark-btn') ||
      e.target.closest('.blog-tag-chip')
    ) {
      return;
    }
    e.preventDefault();
    setOpeningBlogId(blogId);
    setTimeout(() => {
      navigate(`/blog/${blogId}`);
    }, 200);
  };

  const toggleBookmark = (e, blogId) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = bookmarks.includes(blogId)
      ? bookmarks.filter((id) => id !== blogId)
      : [...bookmarks, blogId];
    setBookmarks(updated);
    try {
      localStorage.setItem('saved_blogs', JSON.stringify(updated));
    } catch {
      // Storage restricted
    }
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = newsletterEmail.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) return;
    setNewsletterError('');
    setNewsletterSubmitting(true);
    try {
      await subscribeNewsletter(cleanEmail);
      setNewsletterSubmitted(true);
    } catch (err) {
      setNewsletterError(
        err.response?.data?.message || 'Subscription failed. Please verify your email and try again.'
      );
    } finally {
      setNewsletterSubmitting(false);
    }
  };

  const hasFilters = Boolean(search.trim() || activeCategory !== 'All');

  return (
    <div className="blog-page fade-in">
      {/* ============================================================
          1. SWISS-FINTECH INSTITUTIONAL HERO SECTION
          ============================================================ */}
      <section className="blog-hero" aria-labelledby="blog-hero-title">
        <div className="blog-hero-top-hairline" aria-hidden="true" />
        <div className="blog-hero-ambient-grid" aria-hidden="true" />
        <div className="blog-hero-ambient-orb" aria-hidden="true" />

        <div className="container blog-hero-container">
          <span className="header-watermark" aria-hidden="true">DISPATCHES</span>
          <div className="luxury-header-halo" aria-hidden="true" />

          <div className="blog-eyebrow-badge">
            <span className="badge-index-chip">01</span>
            <i className="fa-solid fa-book-open-reader" aria-hidden="true" />
            <span>KNOWLEDGE REPOSITORY &bull; STATUTORY INTELLIGENCE</span>
          </div>

          <h1 id="blog-hero-title" className="blog-hero-title">
            Tax &amp; Statutory Compliance{' '}
            <span className="title-burnished-gold">Knowledge Hub.</span>
          </h1>

          <p className="blog-hero-subtitle">
            Executive intelligence, CBDT &amp; GST circular interpretations, Union Budget breakdowns, and procedural filings authored by senior tax practitioners.
          </p>

          <div className="header-assurance-strip" role="list" aria-label="Editorial Verification Standards">
            <span className="assurance-pill" role="listitem">
              <i className="fa-solid fa-certificate" aria-hidden="true" />
              <span>Senior Partner Authored</span>
            </span>
            <span className="assurance-pill" role="listitem">
              <i className="fa-solid fa-circle-check" aria-hidden="true" />
              <span>FY 2026-27 Assessment Ready</span>
            </span>
            <span className="assurance-pill" role="listitem">
              <i className="fa-solid fa-landmark" aria-hidden="true" />
              <span>CBDT &amp; CBIC Circular Triage</span>
            </span>
            <span className="assurance-pill" role="listitem">
              <i className="fa-solid fa-scale-balanced" aria-hidden="true" />
              <span>Statutory Precision Standards</span>
            </span>
          </div>
        </div>
      </section>

      {/* ============================================================
          2. EDITORIAL COMMAND TOOLBAR & TOPIC RAIL
          ============================================================ */}
      <div className="container blog-main-container">
        <section className="blog-command-section" aria-label="Article Filtering and Search">
          <div className="blog-command-deck">
            {/* Row 1: Single-line Domain Tabs + Aligned Telemetry */}
            <div className="blog-nav-rail">
              <div className="blog-category-tabs" role="tablist" aria-label="Practice Domains">
                {CATEGORIES.map((cat) => {
                  const meta = CATEGORY_META[cat] || { label: cat, icon: 'fa-solid fa-folder' };
                  const isActive = activeCategory === cat;
                  const count = categoryCounts[cat] ?? 0;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`blog-category-btn ${isActive ? 'active' : ''}`}
                      onClick={() => setActiveCategory(cat)}
                    >
                      <i className={meta.icon} aria-hidden="true" />
                      <span>{meta.label}</span>
                      <span className="blog-tab-count">{count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="blog-telemetry-inline">
                <span className="telemetry-dot" aria-hidden="true" />
                <span className="telemetry-count">
                  <strong>{sortedBlogs.length}</strong> {sortedBlogs.length === 1 ? 'Brief' : 'Briefs'}
                </span>
                <span className="telemetry-sep" aria-hidden="true">&middot;</span>
                <span className="telemetry-fy">FY 2026&ndash;27 Aligned</span>
              </div>
            </div>

            {/* Row 2: Search Input + Sort Trigger */}
            <div className="blog-search-rail">
              <div className="blog-search-box">
                <i className="fa-solid fa-magnifying-glass blog-search-icon" aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Search circulars, GST notifications, sections (e.g. 44ADA, 148A, GSTR-9)..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="blog-search-input"
                  aria-label="Search tax circulars and articles"
                />
                {search && (
                  <button
                    type="button"
                    className="blog-search-clear"
                    onClick={() => setSearch('')}
                    aria-label="Clear search query"
                    title="Clear search"
                  >
                    <i className="fa-solid fa-xmark" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="blog-deck-controls-right">
                <div className="blog-sort-dropdown" ref={sortRef}>
                  <button
                    type="button"
                    className={`blog-sort-trigger ${isSortOpen ? 'active' : ''}`}
                    onClick={() => setIsSortOpen((prev) => !prev)}
                    aria-haspopup="listbox"
                    aria-expanded={isSortOpen}
                    aria-label="Sort dispatches"
                  >
                    <span className="sort-trigger-icon">
                      <i className="fa-solid fa-arrow-down-short-wide" aria-hidden="true" />
                    </span>
                    <span className="sort-trigger-prefix">Sort:</span>
                    <strong className="sort-trigger-label">
                      {SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label || 'Newest First'}
                    </strong>
                    <i
                      className={`fa-solid fa-chevron-down sort-trigger-caret ${isSortOpen ? 'rotate' : ''}`}
                      aria-hidden="true"
                    />
                  </button>

                  {isSortOpen && (
                    <div className="blog-sort-menu" role="listbox">
                      <div className="sort-menu-header">
                        <span>Order Briefings</span>
                      </div>
                      <div className="sort-menu-items">
                        {SORT_OPTIONS.map((opt) => {
                          const isSelected = sortBy === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              className={`sort-menu-item ${isSelected ? 'selected' : ''}`}
                              onClick={() => {
                                setSortBy(opt.id);
                                setIsSortOpen(false);
                              }}
                            >
                              <span className="sort-item-icon">
                                <i className={opt.icon} aria-hidden="true" />
                              </span>
                              <span className="sort-item-body">
                                <span className="sort-item-title-row">
                                  <span className="sort-item-title">{opt.label}</span>
                                  {isSelected && (
                                    <span className="sort-item-check">
                                      <i className="fa-solid fa-circle-check" aria-hidden="true" />
                                    </span>
                                  )}
                                </span>
                                <span className="sort-item-desc">{opt.desc}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {hasFilters && (
                  <button
                    type="button"
                    className="blog-reset-btn"
                    onClick={() => {
                      setSearch('');
                      setActiveCategory('All');
                    }}
                  >
                    <i className="fa-solid fa-rotate-left" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Whisper-Clean Quick Topics Strip */}
          <div className="blog-topics-bar">
            <span className="blog-topics-label">Popular topics:</span>
            <div className="blog-topics-list">
              {TRENDING_TOPICS.map((topic) => {
                const isSelected = search.trim().toLowerCase() === topic.toLowerCase();
                return (
                  <button
                    key={topic}
                    type="button"
                    className={`blog-topic-link ${isSelected ? 'active' : ''}`}
                    onClick={() => setSearch(isSelected ? '' : topic)}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
            {hasFilters && (
              <span className="blog-active-match-note">
                Showing <strong>{sortedBlogs.length}</strong> {sortedBlogs.length === 1 ? 'result' : 'results'}
              </span>
            )}
          </div>
        </section>

        {/* Loading, Error, Empty, or Catalog */}
        {loading ? (
          <div className="blog-loading-grid" aria-busy="true" aria-label="Loading statutory dispatches">
            <div className="blog-skeleton blog-skeleton-hero" />
            <div className="blog-cards-grid">
              {[1, 2, 3].map((item) => (
                <div key={item} className="blog-skeleton blog-skeleton-card" />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="blog-error-state" role="alert">
            <i className="fa-solid fa-triangle-exclamation" aria-hidden="true" />
            <h3>Unable to Retrieve Dispatches</h3>
            <p>Our knowledge server encountered a temporary connection error. Please refresh shortly.</p>
          </div>
        ) : sortedBlogs.length === 0 ? (
          <div className="blog-empty-state">
            <div className="blog-empty-icon">
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            </div>
            <h3>{activeCategory === 'Saved' ? 'No Saved Dispatches Yet' : 'No Matching Circulars Found'}</h3>
            <p>
              {activeCategory === 'Saved'
                ? 'Bookmark any statutory brief or guide to build your personalized quick-reference library.'
                : 'We could not find tax dispatches matching your current search filter or category.'}
            </p>
            <div className="blog-suggested-chips">
              <span>Popular topics:</span>
              {['GST', 'ITR', 'Startups', 'Compliance'].map((term) => (
                <button
                  key={term}
                  type="button"
                  className="blog-suggestion-chip"
                  onClick={() => {
                    setActiveCategory('All');
                    setSearch(term);
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="blog-btn-browse-all"
              onClick={() => {
                setSearch('');
                setActiveCategory('All');
              }}
            >
              Browse All Briefings
            </button>
          </div>
        ) : (
          <>
            {/* Editorial Lead Spotlight */}
            {featuredPost && (
              <article
                className={`blog-spotlight-card ${openingBlogId === featuredPost._id ? 'card-opening' : ''}`}
                onClick={(e) => handleOpenArticle(e, featuredPost._id)}
              >
                <div className="spotlight-visual-pane">
                  <div className="spotlight-img-wrapper">
                    <img
                      src={featuredPost.image || '/assets/banner_screenshot.png'}
                      alt={sanitizeComplianceText(featuredPost.title)}
                    />
                    <div className="spotlight-overlay-gradient" aria-hidden="true" />
                  </div>

                  <span className="visual-cat-pill">
                    <i className={CATEGORY_META[featuredPost.category]?.icon || 'fa-solid fa-tag'} aria-hidden="true" />
                    <span>{featuredPost.category}</span>
                  </span>

                  <button
                    type="button"
                    className={`blog-bookmark-btn ${bookmarks.includes(featuredPost._id) ? 'bookmarked' : ''}`}
                    onClick={(e) => toggleBookmark(e, featuredPost._id)}
                    title={bookmarks.includes(featuredPost._id) ? 'Remove bookmark' : 'Bookmark brief'}
                    aria-label={bookmarks.includes(featuredPost._id) ? 'Remove bookmark' : 'Bookmark brief'}
                  >
                    <i className={`fa-${bookmarks.includes(featuredPost._id) ? 'solid' : 'regular'} fa-bookmark`} aria-hidden="true" />
                  </button>
                </div>

                <div className="spotlight-content-pane">
                  <div className="spotlight-top-meta">
                    <span className="spotlight-kicker">
                      <span className="kicker-dot" aria-hidden="true" />
                      <span>Featured Dispatch &middot; {featuredPost.readTime || '5 min read'}</span>
                    </span>
                    <span className="spotlight-date">
                      {formatDate(featuredPost.createdAt || featuredPost.publishedAt)}
                    </span>
                  </div>

                  <h2 className="spotlight-title">
                    <a
                      href={`/blog/${featuredPost._id}`}
                      onClick={(e) => handleOpenArticle(e, featuredPost._id)}
                      className="dispatch-title-link"
                    >
                      {sanitizeComplianceText(featuredPost.title)}
                    </a>
                  </h2>

                  <p className="spotlight-summary">{featuredPost.summary}</p>

                  {Array.isArray(featuredPost.tags) && featuredPost.tags.length > 0 && (
                    <div className="spotlight-tags-row">
                      {featuredPost.tags.slice(0, 3).map((tag, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className="blog-tag-chip"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSearch(tag);
                          }}
                          title={`Filter dispatches by ${tag}`}
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="spotlight-footer-bar">
                    <div className="dispatch-author-block">
                      <div className="dispatch-author-avatar">
                        <i className="fa-solid fa-user-tie" aria-hidden="true" />
                      </div>
                      <div className="dispatch-author-meta">
                        <strong>{sanitizeComplianceText(featuredPost.author || 'Senior Practice Partner')}</strong>
                        <span>Senior Advisory Desk &bull; Shree Chamunda</span>
                      </div>
                    </div>

                    <a
                      href={`/blog/${featuredPost._id}`}
                      onClick={(e) => handleOpenArticle(e, featuredPost._id)}
                      className="btn-spotlight-read"
                    >
                      <span>{openingBlogId === featuredPost._id ? 'Opening...' : 'Read Briefing'}</span>
                      <i
                        className={`fa-solid ${
                          openingBlogId === featuredPost._id ? 'fa-circle-notch fa-spin' : 'fa-arrow-right'
                        }`}
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </div>
              </article>
            )}

            {/* Editorial Dispatches Grid */}
            {gridPosts.length > 0 && (
              <div className="blog-cards-grid">
                {gridPosts.map((blog) => (
                  <article
                    key={blog._id}
                    className={`blog-dispatch-card ${openingBlogId === blog._id ? 'card-opening' : ''}`}
                    onClick={(e) => handleOpenArticle(e, blog._id)}
                  >
                    <div className="dispatch-card-visual">
                      <img
                        src={blog.image || '/assets/banner_screenshot.png'}
                        alt={sanitizeComplianceText(blog.title)}
                      />
                      <div className="dispatch-visual-scrim" aria-hidden="true" />

                      <span className="visual-cat-pill">
                        <i className={CATEGORY_META[blog.category]?.icon || 'fa-solid fa-tag'} aria-hidden="true" />
                        <span>{blog.category}</span>
                      </span>

                      <button
                        type="button"
                        className={`blog-bookmark-btn card-bookmark-corner ${bookmarks.includes(blog._id) ? 'bookmarked' : ''}`}
                        onClick={(e) => toggleBookmark(e, blog._id)}
                        title={bookmarks.includes(blog._id) ? 'Remove bookmark' : 'Bookmark brief'}
                        aria-label={bookmarks.includes(blog._id) ? 'Remove bookmark' : 'Bookmark brief'}
                      >
                        <i className={`fa-${bookmarks.includes(blog._id) ? 'solid' : 'regular'} fa-bookmark`} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="dispatch-card-body">
                      <div className="dispatch-meta-line">
                        <span className="dispatch-kicker">{blog.category}</span>
                        <span className="dispatch-meta-dot" aria-hidden="true">&middot;</span>
                        <span className="dispatch-read-time">{blog.readTime || '5 min read'}</span>
                      </div>

                      <h3 className="dispatch-card-title">
                        <a
                          href={`/blog/${blog._id}`}
                          onClick={(e) => handleOpenArticle(e, blog._id)}
                          className="dispatch-title-link"
                        >
                          {sanitizeComplianceText(blog.title)}
                        </a>
                      </h3>

                      <p className="dispatch-card-excerpt">{blog.summary}</p>

                      {Array.isArray(blog.tags) && blog.tags.length > 0 && (
                        <div className="dispatch-card-tags">
                          {blog.tags.slice(0, 2).map((tag, idx) => (
                            <button
                              key={idx}
                              type="button"
                              className="blog-tag-chip"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSearch(tag);
                              }}
                              title={`Filter dispatches by ${tag}`}
                            >
                              #{tag}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="dispatch-card-footer">
                        <div className="dispatch-author-block compact">
                          <div className="dispatch-author-avatar">
                            <i className="fa-solid fa-user-tie" aria-hidden="true" />
                          </div>
                          <div className="dispatch-author-meta">
                            <strong>{sanitizeComplianceText(blog.author || 'Senior Tax Partner')}</strong>
                            <span>{formatDate(blog.createdAt || blog.publishedAt)}</span>
                          </div>
                        </div>

                        <a
                          href={`/blog/${blog._id}`}
                          onClick={(e) => handleOpenArticle(e, blog._id)}
                          className={`dispatch-read-action ${openingBlogId === blog._id ? 'opening' : ''}`}
                        >
                          <span>{openingBlogId === blog._id ? 'Opening...' : 'Read'}</span>
                          <i
                            className={`fa-solid ${
                              openingBlogId === blog._id ? 'fa-circle-notch fa-spin' : 'fa-arrow-right'
                            }`}
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {/* ============================================================
            3. EXECUTIVE WEEKLY BRIEFING SUBSCRIPTION BANNER
            ============================================================ */}
        <section className="blog-newsletter-bento" aria-labelledby="newsletter-headline">
          <div className="newsletter-bento-content">
            <div className="newsletter-kicker">
              <span className="kicker-live-dot" aria-hidden="true" />
              <span>WEEKLY STATUTORY DISPATCH &middot; MONDAY BRIEFING</span>
            </div>
            <h2 id="newsletter-headline">
              Stay Ahead of <span className="newsletter-title-accent">CBDT, GST &amp; Ministry</span> Notifications
            </h2>
            <p>
              Direct statutory circular breakdowns, Union Budget clause interpretations, and urgent compliance filing advisories delivered every Monday morning.
            </p>

            <div className="newsletter-meta-strip">
              <span className="newsletter-meta-item">
                <i className="fa-solid fa-users" aria-hidden="true" />
                <span><strong>4,800+</strong> CFOs &amp; Tax Directors</span>
              </span>
              <span className="newsletter-meta-dot" aria-hidden="true">&middot;</span>
              <span className="newsletter-meta-item">
                <i className="fa-regular fa-calendar-check" aria-hidden="true" />
                <span>Every Monday Morning</span>
              </span>
              <span className="newsletter-meta-dot" aria-hidden="true">&middot;</span>
              <span className="newsletter-meta-item">
                <i className="fa-solid fa-shield-halved" aria-hidden="true" />
                <span>Zero Spam Guarantee</span>
              </span>
            </div>
          </div>

          <div className="newsletter-bento-action">
            <div className="newsletter-console-card">
              <div className="console-masthead">
                <div className="console-masthead-title">
                  <span className="console-accent-bar" aria-hidden="true" />
                  <span>DISPATCH SUBSCRIPTION</span>
                </div>
                <span className="console-status-tag">
                  <span className="status-indicator-live" aria-hidden="true" />
                  <span>Mon 08:30 IST</span>
                </span>
              </div>

              {newsletterSubmitted ? (
                <div className="newsletter-success-box">
                  <div className="success-icon-wrap">
                    <i className="fa-solid fa-check" aria-hidden="true" />
                  </div>
                  <h3>Priority Dispatch Activated</h3>
                  <p>
                    You are subscribed. Our next statutory digest will arrive in your inbox Monday morning.
                  </p>
                  <button
                    type="button"
                    className="btn-newsletter-reset"
                    onClick={() => {
                      setNewsletterSubmitted(false);
                      setNewsletterEmail('');
                    }}
                  >
                    <i className="fa-solid fa-rotate-left" aria-hidden="true" />
                    <span>Register another address</span>
                  </button>
                </div>
              ) : (
                <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
                  <label className="newsletter-form-label" htmlFor="newsletter-email-input">
                    Official Work or Client Email
                  </label>
                  <div className="newsletter-input-group">
                    <span className="input-icon-badge" aria-hidden="true">
                      <i className="fa-regular fa-envelope" />
                    </span>
                    <input
                      id="newsletter-email-input"
                      type="email"
                      placeholder="name@company.com or personal email..."
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      required
                      autoComplete="email"
                    />
                  </div>

                  <button type="submit" className="btn-newsletter-submit" disabled={newsletterSubmitting}>
                    <span className="btn-submit-lead-icon" aria-hidden="true">
                      <i className="fa-solid fa-paper-plane" />
                    </span>
                    <span className="btn-text">
                      {newsletterSubmitting ? 'Activating Dispatch...' : 'Join Executive Dispatch'}
                    </span>
                    <span className="btn-submit-arrow-cap" aria-hidden="true">
                      <i className={`fa-solid ${newsletterSubmitting ? 'fa-spinner fa-spin' : 'fa-arrow-right'}`} />
                    </span>
                  </button>

                  {newsletterError && (
                    <p className="newsletter-error-msg" role="alert">
                      {newsletterError}
                    </p>
                  )}

                  <div className="newsletter-security-note">
                    <i className="fa-solid fa-lock" aria-hidden="true" />
                    <span>SSL Encrypted &middot; Strictly Confidential &middot; 1-Click Unsubscribe</span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Blog;
