import { useCallback, useEffect, useState } from 'react'
import {
  ArrowRight, CheckCircle2, Clock3, HeartHandshake, Leaf,
  MapPin, Package, RefreshCw, Search, Soup, Utensils, X,
  Pencil, Trash2
} from 'lucide-react'
import './App.css'

const API_URL = 'https://dont-waste-food.onrender.com/api/donations/';

const EMPTY_FORM = {
  food_name: '',
  quantity: '1',
  pickup_location: '',
  expiry_date: '',
}

const STATUS_OPTIONS = [
  { value: 'available', label: 'Available' },
  { value: 'reserved', label: 'Reserved' },
  { value: 'picked_up', label: 'Picked Up' },
  { value: 'completed', label: 'Completed' },
]

function formatDate(value) {
  if (!value) return 'Not provided'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function isDonationExpired(item) {
  return item.is_expired || new Date(item.expiry_date) <= new Date()
}

function getErrorMessage(data, fallback) {
  if (!data || typeof data !== 'object') return fallback

  return Object.entries(data)
    .map(([key, value]) => {
      const message = Array.isArray(value) ? value.join(', ') : String(value)
      return `${key}: ${message}`
    })
    .join(' | ') || fallback
}

function App() {
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [submitting, setSubmitting] = useState(false)
  const [updatingStatusId, setUpdatingStatusId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const [form, setForm] = useState(EMPTY_FORM)

  // GET: Load all donations
  const loadDonations = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Could not load donations.')
      }

      const data = await response.json()

      setDonations(
        Array.isArray(data) ? data : (data.results || [])
      )
    } catch {
      setError(
        'Backend connection கிடைக்கவில்லை. Django server ஓடுகிறதா என்று பாருங்கள்.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDonations()
  }, [loadDonations])

  function updateField(event) {
  const { name, value } = event.target

  if (name === 'expiry_date' && value) {
    const [datePart, timePart] = value.split('T')
    const [year, month, day] = datePart.split('-')

    const correctedValue = `${year.slice(0, 4)}-${month}-${day}T${timePart || '00:00'}`

    setForm((current) => ({
      ...current,
      [name]: correctedValue,
    }))

    return
  }

  setForm((current) => ({
    ...current,
    [name]: value,
  }))
}

  function openAddForm() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setError('')
    setShowForm(true)
  }

  function handleEdit(item) {
    if (isDonationExpired(item)) {
      setError('Expired donations cannot be edited.')
      return
    }

    setEditingId(item.id)

    const localDate = new Date(item.expiry_date)
    const timezoneOffset = localDate.getTimezoneOffset() * 60000

    setForm({
      food_name: item.food_name,
      quantity: String(item.quantity),
      pickup_location: item.pickup_location,
      expiry_date: new Date(
        localDate.getTime() - timezoneOffset
      ).toISOString().slice(0, 16),
    })

    setError('')
    setSuccess('')
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
  }

  // POST: Create donation
  // PATCH: Edit donation
  async function submitDonation(event) {
    event.preventDefault()

    setSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const expiryDate = new Date(form.expiry_date)

      if (Number.isNaN(expiryDate.getTime())) {
        throw new Error('Please enter a valid expiry date.')
      }

      if (expiryDate <= new Date()) {
        throw new Error('Expiry date must be in the future.')
      }

      const payload = {
        ...form,
        quantity: Number(form.quantity),
        expiry_date: expiryDate.toISOString(),
      }

      const isEditing = editingId !== null

      const response = await fetch(
        isEditing ? `${API_URL}${editingId}/` : API_URL,
        {
          method: isEditing ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Donation could not be saved.')
        )
      }

      if (isEditing) {
        setDonations((current) =>
          current.map((item) =>
            item.id === editingId ? data : item
          )
        )

        setSuccess('Donation updated successfully!')
      } else {
        setDonations((current) => [data, ...current])
        setSuccess('Donation added successfully!')
      }

      closeForm()
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setSubmitting(false)
    }
  }

  // PATCH: Update donation status
  async function handleStatusChange(id, newStatus) {
    setUpdatingStatusId(id)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${API_URL}${id}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Status update failed.')
        )
      }

      setDonations((current) =>
        current.map((item) =>
          item.id === id ? data : item
        )
      )

      const selectedStatus = STATUS_OPTIONS.find(
        (status) => status.value === newStatus
      )

      setSuccess(
        `Donation status changed to ${selectedStatus?.label || newStatus}.`
      )
    } catch (err) {
      setError(err.message || 'Status update failed.')
    } finally {
      setUpdatingStatusId(null)
    }
  }

  // DELETE: Remove donation
  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this donation?'
    )

    if (!confirmed) return

    setDeletingId(id)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${API_URL}${id}/`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Could not delete donation.')
      }

      setDonations((current) =>
        current.filter((item) => item.id !== id)
      )

      setSuccess('Donation deleted successfully!')
    } catch (err) {
      setError(err.message || 'Delete failed.')
    } finally {
      setDeletingId(null)
    }
  }

  // Search + status filter
  const filteredDonations = donations.filter((item) => {
    const term = searchTerm.trim().toLowerCase()

    const matchesSearch =
      (item.food_name || '').toLowerCase().includes(term) ||
      (item.pickup_location || '').toLowerCase().includes(term)

    const expired = isDonationExpired(item)

    let matchesStatus = true

    if (statusFilter === 'expired') {
      matchesStatus = expired
    } else if (statusFilter !== 'all') {
      matchesStatus = !expired && item.status === statusFilter
    }

    return matchesSearch && matchesStatus
  })

  const availableCount = donations.filter(
    (item) =>
      item.status === 'available' &&
      !isDonationExpired(item)
  ).length

  const expiredCount = donations.filter(
    (item) => isDonationExpired(item)
  ).length

  const reservedCount = donations.filter(
  (item) => !isDonationExpired(item) && item.status === 'reserved'
).length

const pickedUpCount = donations.filter(
  (item) => !isDonationExpired(item) && item.status === 'picked_up'
).length

const completedCount = donations.filter(
  (item) => !isDonationExpired(item) && item.status === 'completed'
).length

const recentDonations = donations.slice(0, 5)

  return (
    <div className="app-shell">

      {/* NAVBAR */}
      <header className="navbar">
        <a className="brand" href="#home">
          <span className="brand-mark">
            <Leaf size={23} />
          </span>
          <span className="brand-green">Don't Waste Food</span>
        </a>

        <nav className="nav-links">
          <a href="#how-it-works">How it works</a>
          <a href="#available-food">Available food</a>

          <button className="nav-donate" onClick={openAddForm}>
            Donate food <ArrowRight size={16} />
          </button>
        </nav>
      </header>

      <main id="home">

        {/* HERO */}
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <Leaf size={15} /> GOOD FOOD. GOOD PURPOSE.
            </div>

            <h1>
              Good food should <span>never go to waste.</span>
            </h1>

            <p className="hero-description">
              Connect surplus food with people who need it. A small act
              of sharing can make a meaningful difference in your community.
            </p>

            <div className="hero-actions">
              <button className="primary-button" onClick={openAddForm}>
                Donate food <ArrowRight size={18} />
              </button>

              <a className="text-button" href="#available-food">
                Find available food <ArrowRight size={17} />
              </a>
            </div>

            <div className="hero-note">
              <span className="note-icon">
                <HeartHandshake size={18} />
              </span>

              <span>
                <strong>Share what you can.</strong>
                <br />
                Help someone nearby today.
              </span>
            </div>
          </div>

          <div className="hero-art" aria-label="Illustration of fresh food">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />

            <div className="food-plate">
              <div className="food-bowl">
                <span className="food-item tomato">●</span>
                <span className="food-item carrot">◆</span>
                <span className="food-item greens">✿</span>
                <span className="food-item grain">• •</span>
                <span className="food-item lemon">●</span>
                <span className="food-item leaf-art">❋</span>
              </div>
            </div>

            <div className="floating-card floating-top">
              <span className="float-icon"><Soup size={19} /></span>
              <span>
                <b>Food with purpose</b>
                <small>Every meal matters</small>
              </span>
            </div>

            <div className="floating-card floating-bottom">
              <span className="float-check">
                <CheckCircle2 size={20} />
              </span>
              <span>
                <b>Less waste, more care</b>
                <small>One community together</small>
              </span>
            </div>

            <span className="decor-leaf decor-one">✦</span>
            <span className="decor-leaf decor-two">✳</span>
          </div>
        </section>

        {/* DASHBOARD */}
<section className="dashboard-section" id="dashboard">

  <div className="dashboard-heading">
    <div>
      <div className="eyebrow">YOUR COMMUNITY IMPACT</div>
      <h2>Donation <span>Dashboard</span></h2>
      <p>Track food donations and monitor their current status.</p>
    </div>

    <button
      className="refresh-button"
      onClick={loadDonations}
      disabled={loading}
    >
      <RefreshCw size={17} />
      Refresh
    </button>
  </div>

  <div className="dashboard-grid">

    <div className="dashboard-card">
      <span className="dashboard-icon"><Package /></span>
      <small>Total Donations</small>
      <strong>{donations.length}</strong>
    </div>

    <div className="dashboard-card">
      <span className="dashboard-icon"><Utensils /></span>
      <small>Available</small>
      <strong>{availableCount}</strong>
    </div>

    <div className="dashboard-card">
      <span className="dashboard-icon"><Clock3 /></span>
      <small>Reserved</small>
      <strong>{reservedCount}</strong>
    </div>

    <div className="dashboard-card">
      <span className="dashboard-icon"><HeartHandshake /></span>
      <small>Picked Up</small>
      <strong>{pickedUpCount}</strong>
    </div>

    <div className="dashboard-card">
      <span className="dashboard-icon"><CheckCircle2 /></span>
      <small>Completed</small>
      <strong>{completedCount}</strong>
    </div>

    <div className="dashboard-card expired-dashboard">
      <span className="dashboard-icon"><X /></span>
      <small>Expired</small>
      <strong>{expiredCount}</strong>
    </div>

  </div>

  <div className="recent-dashboard">

    <div className="recent-heading">
      <div>
        <h3>Recent Donations</h3>
        <p>Latest food donations shared by the community.</p>
      </div>
    </div>

    {recentDonations.length === 0 ? (
      <p className="recent-empty">No donations available yet.</p>
    ) : (
      <div className="recent-list">
        {recentDonations.map((item) => (
          <div className="recent-item" key={item.id}>

            <div className="recent-food-icon">
              <Soup size={20} />
            </div>

            <div className="recent-food-info">
              <strong>{item.food_name}</strong>
              <small>Quantity: {item.quantity}</small>
            </div>

            <span className={`status-pill ${
              isDonationExpired(item)
                ? 'status-expired'
                : `status-${item.status}`
            }`}>
              {isDonationExpired(item)
                ? 'Expired'
                : STATUS_OPTIONS.find(
                    (s) => s.value === item.status
                  )?.label || item.status}
            </span>

          </div>
        ))}
      </div>
    )}

  </div>

</section>

        {/* FOOD LIST */}
        <section className="food-section" id="available-food">

          <div className="section-heading">
            <div>
              <div className="eyebrow">SHARING STARTS HERE</div>
              <h2>Available food <span>near you</span></h2>
              <p>
                Browse and manage food donations shared by the community.
              </p>
            </div>

            <button
              className="refresh-button"
              onClick={loadDonations}
              disabled={loading}
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          {/* SEARCH + FILTER */}
          <div className="food-toolbar">
            <div className="search-box">
              <Search size={18} />

              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search food or pickup location..."
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter donations by status"
              className="status-filter"
            >
              <option value="all">All donations</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
              <option value="expired">Expired</option>
            </select>

            <span className="result-count">
              {filteredDonations.length} listing
              {filteredDonations.length === 1 ? '' : 's'}
            </span>
          </div>

          {/* NOTIFICATIONS */}
          {success && (
            <div className="notice success-notice">
              <CheckCircle2 size={18} />
              {success}
              <button
                onClick={() => setSuccess('')}
                aria-label="Dismiss message"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {error && (
            <div className="notice error-notice">
              {error}
              <button
                onClick={() => setError('')}
                aria-label="Dismiss error"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* LOADING */}
          {loading ? (
            <div className="empty-state">
              <RefreshCw className="spin" size={26} />
              <h3>Loading donations...</h3>
              <p>Fetching the latest food listings.</p>
            </div>

          ) : filteredDonations.length === 0 ? (

            /* EMPTY STATE */
            <div className="empty-state">
              <span className="empty-icon">
                <Soup size={27} />
              </span>

              <h3>
                {searchTerm || statusFilter !== 'all'
                  ? 'No matching donations found'
                  : 'Be the first to share food'}
              </h3>

              <p>
                {searchTerm || statusFilter !== 'all'
                  ? 'Try changing your search or status filter.'
                  : 'No donations are listed yet. Your donation can start the chain of kindness.'}
              </p>

              {searchTerm === '' && statusFilter === 'all' && (
                <button className="primary-button" onClick={openAddForm}>
                  Donate the first meal <ArrowRight size={17} />
                </button>
              )}
            </div>

          ) : (

            /* DONATION CARDS */
            <div className="food-grid">
              {filteredDonations.map((item) => {
                const expired = isDonationExpired(item)

                const displayStatus = expired
                  ? 'Expired'
                  : STATUS_OPTIONS.find(
                      (status) => status.value === item.status
                    )?.label || item.status

                return (
                  <article className="food-card" key={item.id}>

                    <div className="food-card-top">
                      <span className="food-card-icon">
                        <Soup size={24} />
                      </span>

                      <span
                        className={`status-pill ${
                          expired
                            ? 'status-expired'
                            : `status-${item.status}`
                        }`}
                      >
                        {displayStatus}
                      </span>
                    </div>

                    <h3>{item.food_name}</h3>

                    <div className="food-meta">
                      <span>
                        <Package size={16} />
                        Quantity: {item.quantity}
                      </span>

                      <span>
                        <MapPin size={16} />
                        {item.pickup_location}
                      </span>

                      <span>
                        <Clock3 size={16} />
                        Expires: {formatDate(item.expiry_date)}
                      </span>
                    </div>

                    {/* STATUS MANAGEMENT */}
                    <div className="card-status-control">
                      <label htmlFor={`status-${item.id}`}>
                        Update status
                      </label>

                      <select
                        id={`status-${item.id}`}
                        value={item.status}
                        disabled={
                          expired ||
                          updatingStatusId === item.id ||
                          deletingId === item.id
                        }
                        onChange={(e) =>
                          handleStatusChange(item.id, e.target.value)
                        }
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option
                            key={status.value}
                            value={status.value}
                          >
                            {status.label}
                          </option>
                        ))}
                      </select>

                      {updatingStatusId === item.id && (
                        <small>Updating...</small>
                      )}

                      {expired && (
                        <small>Expired food cannot be updated.</small>
                      )}
                    </div>

                    {/* EDIT + DELETE */}
                    <div className="card-actions">
                      <button
                        className="edit-button"
                        onClick={() => handleEdit(item)}
                        disabled={expired || deletingId === item.id}
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                      >
                        <Trash2 size={15} />
                        {deletingId === item.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>

                    <div className="card-bottom">
                      <span>Donation #{item.id}</span>

                      <span className="card-heart">
                        Shared with care
                        <HeartHandshake size={15} />
                      </span>
                    </div>

                  </article>
                )
              })}
            </div>
          )}
        </section>

        {/* HOW IT WORKS */}
        <section className="how-section" id="how-it-works">
          <div className="section-heading centered">
            <div className="eyebrow">SIMPLE STEPS, REAL IMPACT</div>

            <h2>
              How Don't Waste Food<span> works</span>
            </h2>

            <p>
              Making surplus food easier to share, one step at a time.
            </p>
          </div>

          <div className="steps-grid">
            <article className="step-card">
              <span className="step-number">01</span>
              <span className="step-icon"><Soup size={24} /></span>
              <h3>List your food</h3>
              <p>
                Enter the food name, quantity, pickup location and expiry date.
              </p>
            </article>

            <article className="step-card">
              <span className="step-number">02</span>
              <span className="step-icon"><Search size={24} /></span>
              <h3>Find a donation</h3>
              <p>
                People can browse available food listings and check the details.
              </p>
            </article>

            <article className="step-card">
              <span className="step-number">03</span>
              <span className="step-icon"><HeartHandshake size={24} /></span>
              <h3>Coordinate pickup</h3>
              <p>
                Donor and recipient can coordinate a safe, timely handover.
              </p>
            </article>
          </div>

          <p className="demo-note">
            Student project demo: pickup coordination is currently arranged
            by the people involved. No delivery volunteers are automatically assigned.
          </p>
        </section>

        {/* BOTTOM CTA */}
        <section className="bottom-cta">
          <div>
            <div className="eyebrow">BE PART OF THE CHANGE</div>
            <h2>
              Good food deserves <span>a good destination.</span>
            </h2>
            <p>
              Share surplus food and help build a caring community.
            </p>
          </div>

          <button className="light-button" onClick={openAddForm}>
            Share food today <ArrowRight size={18} />
          </button>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark"><Leaf size={20} /></span>
          <span>
            Food<span className="brand-green">Share</span>
          </span>
        </a>

        <p>Made with care for a world with less food waste.</p>

        <a href="#home" className="back-top">
          Back to top ↑
        </a>
      </footer>

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm()
          }}
        >
          <section
            className="donation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="donation-title"
          >
            <div className="modal-heading">
              <div>
                <div className="eyebrow">MAKE A DIFFERENCE</div>

                <h2 id="donation-title">
                  {editingId ? 'Edit donation' : 'Donate food'}
                </h2>

                <p>
                  {editingId
                    ? 'Update your donation details.'
                    : 'Tell the community what you can share.'}
                </p>
              </div>

              <button
                className="close-button"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={submitDonation} className="donation-form">

              <label>
                Food name

                <input
                  name="food_name"
                  value={form.food_name}
                  onChange={updateField}
                  placeholder="e.g. Vegetable rice"
                  maxLength="200"
                  required
                />
              </label>

              <label>
                Quantity

                <input
                  name="quantity"
                  type="number"
                  value={form.quantity}
                  onChange={updateField}
                  min="1"
                  required
                />
              </label>

              <label>
                Pickup location

                <textarea
                  name="pickup_location"
                  value={form.pickup_location}
                  onChange={updateField}
                  placeholder="Enter a clear pickup address or landmark"
                  rows="3"
                  required
                />
              </label>

              <label>
                Expiry date and time

                <input
                  name="expiry_date"
                  type="datetime-local"
                  value={form.expiry_date}
                  onChange={updateField}
                  min={
                    new Date(
                      Date.now() -
                      new Date().getTimezoneOffset() * 60000
                    ).toISOString().slice(0, 16)
                  }
                  required
                />
              </label>

              <div className="form-hint">
                <Clock3 size={15} />
                Only list food that is safe to consume and can be collected before expiry.
              </div>

              <button
                className="primary-button submit-button"
                type="submit"
                disabled={submitting}
              >
                {submitting
                  ? 'Saving...'
                  : editingId
                    ? 'Update donation'
                    : 'Submit donation'}

                <ArrowRight size={17} />
              </button>

            </form>
          </section>
        </div>
      )}

    </div>
  )
}

export default App
