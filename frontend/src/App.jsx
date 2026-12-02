import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChefHat,
  Clock,
  Globe2,
  Heart,
  HeartHandshake,
  Leaf,
  Loader2,
  MapPin,
  Menu,
  Package,
  Recycle,
  RefreshCw,
  Search,
  Sprout,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import './App.css';

/* ------------------------------------------------------------------ */
/* Settings and helper functions                                       */
/* ------------------------------------------------------------------ */

const API_URL = 'http://127.0.0.1:8000/api/donations/';

const NAV_LINKS = [
  { label: 'Home', target: 'home' },
  { label: 'Available Food', target: 'available' },
  { label: 'How It Works', target: 'how-it-works' },
  { label: 'About Us', target: 'about' },
];

const EMPTY_FORM = {
  food_name: '',
  quantity: '',
  pickup_location: '',
  expiry_date: '',
};

function scrollToSection(id) {
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// Safely turn an API value into a Date. Returns null when it is not valid.
function toValidDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDateTime(value) {
  const date = toValidDate(value);
  if (!date) return 'Not available';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function formatDate(value) {
  const date = toValidDate(value);
  if (!date) return 'Not available';
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(date);
}

// Value for the "min" attribute of a datetime-local input (local time).
function getNowForInput() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

// The Django API may return a plain list or a paginated { results: [] } object.
function extractDonationList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return null;
}

function sortNewestFirst(list) {
  return [...list].sort((a, b) => {
    const dateA = toValidDate(a.created_at)?.getTime() ?? 0;
    const dateB = toValidDate(b.created_at)?.getTime() ?? 0;
    if (dateA !== dateB) return dateB - dateA;
    return (b.id ?? 0) - (a.id ?? 0);
  });
}

// Convert Django REST Framework validation errors into one message per field.
function parseFieldErrors(data) {
  const errors = {};
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    Object.entries(data).forEach(([field, messages]) => {
      errors[field] = Array.isArray(messages) ? messages.join(' ') : String(messages);
    });
  }
  return errors;
}

/* ------------------------------------------------------------------ */
/* Small components                                                    */
/* ------------------------------------------------------------------ */

function Logo({ onClick }) {
  return (
    <a
      href="#home"
      className="logo"
      onClick={(event) => {
        event.preventDefault();
        onClick();
      }}
    >
      <span className="logo-mark">
        <Leaf size={20} aria-hidden="true" />
      </span>
      <span className="logo-text">FoodShare</span>
    </a>
  );
}

function Navbar({ onDonate }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const goTo = (target) => {
    setMenuOpen(false);
    scrollToSection(target);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Logo onClick={() => goTo('home')} />

        <nav
          id="main-menu"
          className={`nav-menu ${menuOpen ? 'is-open' : ''}`}
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.target}
              href={`#${link.target}`}
              className="nav-link"
              onClick={(event) => {
                event.preventDefault();
                goTo(link.target);
              }}
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            className="btn btn-primary nav-donate"
            onClick={() => {
              setMenuOpen(false);
              onDonate();
            }}
          >
            Donate Food
          </button>
        </nav>

        <button
          type="button"
          className="menu-toggle"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}

function Hero({ onDonate }) {
  return (
    <section id="home" className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="hero-badge">
            <Sprout size={16} aria-hidden="true" />
            Food Waste Management System
          </p>
          <h1 className="hero-title">
            Good Food Should
            <br />
            Never Go to Waste.
          </h1>
          <p className="hero-text">
            Connect surplus food with people who need it. Together, we can reduce food waste and
            build a more sustainable community.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={onDonate}>
              <Utensils size={18} aria-hidden="true" />
              Donate Food
            </button>
            <button
              type="button"
              className="btn btn-outline btn-lg"
              onClick={() => scrollToSection('available')}
            >
              <Search size={18} aria-hidden="true" />
              Find Food
            </button>
          </div>
        </div>

        {/* Pure CSS visual - nothing here can fail to load */}
        <div className="hero-visual" aria-hidden="true">
          <div className="plate">
            <div className="plate-inner">
              <ChefHat size={72} strokeWidth={1.5} />
            </div>
          </div>
          <div className="floating-chip chip-one">
            <Leaf size={22} />
          </div>
          <div className="floating-chip chip-two">
            <HeartHandshake size={22} />
          </div>
          <div className="floating-chip chip-three">
            <Recycle size={22} />
          </div>
        </div>
      </div>
    </section>
  );
}

function StatCard({ icon, label, value, note }) {
  return (
    <div className="stat-card">
      <span className="stat-icon">{icon}</span>
      <div>
        <p className="stat-value">{value}</p>
        <p className="stat-label">{label}</p>
        {note && <p className="stat-note">{note}</p>}
      </div>
    </div>
  );
}

function ImpactStats({ donations, loading, hasError }) {
  const unavailable = loading || hasError;
  const total = donations.length;
  const available = donations.filter((d) => d.status === 'available').length;
  const quantity = donations.reduce((sum, d) => sum + (Number(d.quantity) || 0), 0);

  const show = (value) => (unavailable ? '—' : value.toLocaleString('en-IN'));
  const note = loading ? 'Loading from the server…' : hasError ? 'Unavailable right now' : null;

  return (
    <section className="stats" aria-label="Impact statistics">
      <div className="container stats-grid">
        <StatCard
          icon={<Package size={22} />}
          label="Total Donations"
          value={show(total)}
          note={note}
        />
        <StatCard
          icon={<CheckCircle2 size={22} />}
          label="Available Donations"
          value={show(available)}
          note={note}
        />
        <StatCard
          icon={<Utensils size={22} />}
          label="Food Quantity Shared"
          value={show(quantity)}
          note={note || 'Total quantity across all donations'}
        />
      </div>
    </section>
  );
}

function DonationCard({ donation, onClaim }) {
  const expiry = toValidDate(donation.expiry_date);
  const isExpired = expiry ? expiry.getTime() < Date.now() : false;
  const status = donation.status || 'unknown';

  return (
    <article className="donation-card">
      <div className="card-top">
        <h3 className="card-title">{donation.food_name}</h3>
        <span className={`badge badge-${status === 'available' ? 'available' : 'other'}`}>
          {status}
        </span>
      </div>

      <ul className="card-details">
        <li>
          <Package size={16} aria-hidden="true" />
          <span>
            <strong>Quantity:</strong> {donation.quantity}
          </span>
        </li>
        <li>
          <MapPin size={16} aria-hidden="true" />
          <span>
            <strong>Pickup:</strong> {donation.pickup_location}
          </span>
        </li>
        <li>
          <CalendarClock size={16} aria-hidden="true" />
          <span>
            <strong>Expires:</strong> {formatDateTime(donation.expiry_date)}
            {isExpired && <em className="expired-tag"> (expired)</em>}
          </span>
        </li>
      </ul>

      {donation.created_at && (
        <p className="card-footer">
          <Clock size={14} aria-hidden="true" />
          Posted on {formatDate(donation.created_at)}
        </p>
      )}
      {status === 'available' && !isExpired && (
  <div className="card-footer">
    <button
      type="button"
      className="btn btn-primary"
    onClick={() => onClaim(donation.id)}
    >
      Claim Food
    </button>
  </div>
)}
    </article>
  );
}

function AvailableFood({
  donations,
  loading,
  error,
  onRefresh,
  onClaim,
}) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return donations;
    return donations.filter(
      (d) =>
        String(d.food_name || '').toLowerCase().includes(term) ||
        String(d.pickup_location || '').toLowerCase().includes(term)
    );
  }, [donations, search]);

  const hasDonations = donations.length > 0;

  return (
    <section id="available" className="section">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title">Available Food Near You</h2>
          <p className="section-text">
            Discover available food donations and help good food reach the right people.
          </p>
        </div>

        <div className="toolbar">
          <div className="search-box">
            <Search size={18} aria-hidden="true" />
            <label htmlFor="search-input" className="sr-only">
              Search by food name or pickup location
            </label>
            <input
              id="search-input"
              type="search"
              placeholder="Search by food name or pickup location"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <p className="result-count" aria-live="polite">
            {loading ? 'Loading…' : `${filtered.length} donation${filtered.length === 1 ? '' : 's'}`}
          </p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'spin' : ''} aria-hidden="true" />
            Refresh
          </button>
        </div>

        {loading && !hasDonations && (
          <div className="state-box" role="status">
            <Loader2 size={32} className="spin" aria-hidden="true" />
            <p>Loading donations…</p>
          </div>
        )}

        {error && (
          <div className="state-box state-error" role="alert">
            <AlertCircle size={32} aria-hidden="true" />
            <h3>We couldn't load the donations</h3>
            <p>{error}</p>
            <button type="button" className="btn btn-primary" onClick={onRefresh}>
              <RefreshCw size={16} aria-hidden="true" />
              Try again
            </button>
          </div>
        )}

        {!loading && !error && !hasDonations && (
          <div className="state-box">
            <Utensils size={32} aria-hidden="true" />
            <h3>No donations yet</h3>
            <p>Be the first to share surplus food. Use the Donate Food button to add one.</p>
          </div>
        )}

        {!loading && !error && hasDonations && filtered.length === 0 && (
          <div className="state-box">
            <Search size={32} aria-hidden="true" />
            <h3>No matching donations</h3>
            <p>Try a different food name or pickup location.</p>
          </div>
        )}

        {!error && filtered.length > 0 && (
          <div className="donation-grid">
            {filtered.map((donation, index) => (
              <DonationCard
  key={donation.id ?? index}
  donation={donation}
  onClaim={onClaim}
/>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function DonateModal({ onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const dialogRef = useRef(null);
  const firstFieldRef = useRef(null);
  const submittingRef = useRef(false);

  // Escape to close, keep Tab focus inside the dialog, lock page scroll.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstFieldRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusable = dialogRef.current.querySelectorAll(
        'button:not([disabled]), input, textarea, [href], [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const validate = () => {
    const found = {};
    const quantity = Number(form.quantity);

    if (!form.food_name.trim()) {
      found.food_name = 'Enter the name of the food.';
    } else if (form.food_name.trim().length > 200) {
      found.food_name = 'Food name must be 200 characters or fewer.';
    }

    if (form.quantity === '') {
      found.quantity = 'Enter the quantity.';
    } else if (!Number.isInteger(quantity) || quantity <= 0) {
      found.quantity = 'Quantity must be a whole number greater than 0.';
    }

    if (!form.pickup_location.trim()) {
      found.pickup_location = 'Enter the pickup location.';
    }

    const expiry = toValidDate(form.expiry_date);
    if (!form.expiry_date) {
      found.expiry_date = 'Choose the expiry date and time.';
    } else if (!expiry) {
      found.expiry_date = 'Enter a valid date and time.';
    } else if (expiry.getTime() <= Date.now()) {
      found.expiry_date = 'Expiry must be in the future.';
    }

    return found;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return; // stop double submissions

    const found = validate();
    setErrors(found);
    setSubmitError('');
    if (Object.keys(found).length > 0) return;

    // datetime-local gives "2026-10-12T18:30"; Django accepts it with seconds.
    const payload = {
      food_name: form.food_name.trim(),
      quantity: Number(form.quantity),
      pickup_location: form.pickup_location.trim(),
      expiry_date: `${form.expiry_date}:00`,
    };

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        if (response.status === 400) {
          const fieldErrors = parseFieldErrors(data);
          setErrors(fieldErrors);
          setSubmitError('The server rejected some of the details. Please check the form.');
        } else if (response.status >= 500) {
          setSubmitError('The server had a problem saving your donation. Please try again.');
        } else {
          setSubmitError(`Could not save the donation (error ${response.status}).`);
        }
        return;
      }

      await onCreated(data);
      setSuccess(true);
      setForm(EMPTY_FORM);
    } catch {
      setSubmitError(
        'Could not reach the server. Check that Django is running at 127.0.0.1:8000 and that CORS is enabled.'
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const fieldClass = (name) => `field ${errors[name] ? 'has-error' : ''}`;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        // Close only when the backdrop itself is clicked, not the dialog.
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="donate-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="donate-title">Donate Food</h2>
            <p>Share the details so someone can collect it.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close form">
            <X size={20} />
          </button>
        </div>

        {success ? (
          <div className="modal-body success-panel" role="status">
            <CheckCircle2 size={48} aria-hidden="true" />
            <h3>Donation submitted</h3>
            <p>Thank you! Your donation was saved and now appears in the list.</p>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setSuccess(false)}>
                Donate more food
              </button>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <form className="modal-body" onSubmit={handleSubmit} noValidate>
            {submitError && (
              <div className="form-alert" role="alert">
                <AlertCircle size={18} aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <div className={fieldClass('food_name')}>
              <label htmlFor="food_name">Food name</label>
              <input
                ref={firstFieldRef}
                id="food_name"
                name="food_name"
                type="text"
                placeholder="e.g. Vegetable rice"
                value={form.food_name}
                onChange={handleChange}
                aria-invalid={Boolean(errors.food_name)}
                aria-describedby={errors.food_name ? 'food_name-error' : undefined}
              />
              {errors.food_name && (
                <p className="field-error" id="food_name-error">
                  {errors.food_name}
                </p>
              )}
            </div>

            <div className={fieldClass('quantity')}>
              <label htmlFor="quantity">Quantity (servings or items)</label>
              <input
                id="quantity"
                name="quantity"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                placeholder="e.g. 10"
                value={form.quantity}
                onChange={handleChange}
                aria-invalid={Boolean(errors.quantity)}
                aria-describedby={errors.quantity ? 'quantity-error' : undefined}
              />
              {errors.quantity && (
                <p className="field-error" id="quantity-error">
                  {errors.quantity}
                </p>
              )}
            </div>

            <div className={fieldClass('pickup_location')}>
              <label htmlFor="pickup_location">Pickup location</label>
              <textarea
                id="pickup_location"
                name="pickup_location"
                rows="3"
                placeholder="Street, area and landmark"
                value={form.pickup_location}
                onChange={handleChange}
                aria-invalid={Boolean(errors.pickup_location)}
                aria-describedby={errors.pickup_location ? 'pickup_location-error' : undefined}
              />
              {errors.pickup_location && (
                <p className="field-error" id="pickup_location-error">
                  {errors.pickup_location}
                </p>
              )}
            </div>

            <div className={fieldClass('expiry_date')}>
              <label htmlFor="expiry_date">Expiry date and time</label>
              <input
                id="expiry_date"
                name="expiry_date"
                type="datetime-local"
                min={getNowForInput()}
                value={form.expiry_date}
                onChange={handleChange}
                aria-invalid={Boolean(errors.expiry_date)}
                aria-describedby={errors.expiry_date ? 'expiry_date-error' : undefined}
              />
              {errors.expiry_date && (
                <p className="field-error" id="expiry_date-error">
                  {errors.expiry_date}
                </p>
              )}
            </div>

            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={onClose} disabled={submitting}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 size={16} className="spin" aria-hidden="true" />
                    Submitting…
                  </>
                ) : (
                  'Submit Donation'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    {
      icon: <Utensils size={26} />,
      title: 'Share Surplus Food',
      text: 'Donors list extra food with its quantity, pickup location and expiry time.',
    },
    {
      icon: <HeartHandshake size={26} />,
      title: 'Connect With People',
      text: 'Anyone can browse the available donations and find food close to them.',
    },
    {
      icon: <Recycle size={26} />,
      title: 'Reduce Food Waste',
      text: 'Food that would have been thrown away reaches people who can use it.',
    },
  ];

  return (
    <section id="how-it-works" className="section section-tint">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title">How It Works</h2>
          <p className="section-text">Three simple steps from surplus to shared.</p>
        </div>
        <div className="steps-grid">
          {steps.map((step) => (
            <div className="info-card" key={step.title}>
              <span className="info-icon">{step.icon}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Benefits() {
  const benefits = [
    {
      icon: <ChefHat size={24} />,
      title: 'Food Donors',
      text: 'Restaurants, events and households can pass on extra food instead of throwing it away.',
    },
    {
      icon: <Building2 size={24} />,
      title: 'NGOs and Community Organizations',
      text: 'See what food is available nearby and plan collections with clear pickup details.',
    },
    {
      icon: <Heart size={24} />,
      title: 'People in Need',
      text: 'Find fresh surplus food listed in one place, with the expiry time shown up front.',
    },
    {
      icon: <Globe2 size={24} />,
      title: 'The Environment',
      text: 'Less wasted food means fewer resources lost and less waste sent to landfill.',
    },
  ];

  return (
    <section id="about" className="section">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title">Who Benefits</h2>
          <p className="section-text">
            FoodShare is a food waste management project built to make sharing surplus food easier
            for everyone involved.
          </p>
        </div>
        <div className="benefits-grid">
          {benefits.map((item) => (
            <div className="info-card" key={item.title}>
              <span className="info-icon">{item.icon}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Logo onClick={() => scrollToSection('home')} />
          <p>
            A food waste management system that connects surplus food with the people who need it.
          </p>
        </div>

        <nav className="footer-links" aria-label="Footer navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.target}
              href={`#${link.target}`}
              onClick={(event) => {
                event.preventDefault();
                scrollToSection(link.target);
              }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <p className="footer-message">
          <Sprout size={16} aria-hidden="true" />
          Every meal shared is a meal saved from the bin.
        </p>
      </div>
      <div className="footer-bottom">
        <div className="container">© {new Date().getFullYear()} FoodShare. All rights reserved.</div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Main App                                                            */
/* ------------------------------------------------------------------ */

function App() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const lastFocusedRef = useRef(null);

  const loadDonations = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(API_URL, {
        headers: { Accept: 'application/json' },
        signal,
      });
      if (!response.ok) {
        throw new Error(`The server answered with error ${response.status}.`);
      }
      const data = await response.json();
      const list = extractDonationList(data);
      if (!list) {
        throw new Error('The server sent data in an unexpected format.');
      }
      setDonations(sortNewestFirst(list));
    } catch (err) {
      if (err.name === 'AbortError') return;
      if (err instanceof TypeError) {
        setError(
          'Could not reach the server. Make sure Django is running at 127.0.0.1:8000 and CORS is enabled.'
        );
      } else {
        setError(err.message || 'Something went wrong while loading donations.');
      }
    } finally {
      if (!signal || !signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadDonations(controller.signal);
    return () => controller.abort();
  }, [loadDonations]);

  const openModal = () => {
    lastFocusedRef.current = document.activeElement;
    setModalOpen(true);
  };

  const closeModal = useCallback(() => {
    setModalOpen(false);
    lastFocusedRef.current?.focus?.();
  }, []);

  const handleClaim = async (id) => {
  try {
    const response = await fetch(`${API_URL}${id}/`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ status: 'claimed' }),
    });

    if (!response.ok) {
      throw new Error('Food claim செய்ய முடியவில்லை!');
    }

    await loadDonations();
    alert('Food successfully claimed! ❤️');
  } catch (error) {
    alert(error.message);
  }
};

  return (
    <div className="app">
      <Navbar onDonate={openModal} />
      <main>
        <Hero onDonate={openModal} />
        <ImpactStats donations={donations} loading={loading} hasError={Boolean(error)} />
        <AvailableFood
          donations={donations}
          loading={loading}
          error={error}
          onRefresh={() => loadDonations()}
        />
        <HowItWorks />
        <Benefits />
      </main>
      <Footer />
      {modalOpen && <DonateModal onClose={closeModal} onCreated={() => loadDonations()} />}
    </div>
  );
}

export default App;