import { useEffect, useId, useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import Button from '../components/Button'
import Card from '../components/Card'
import Seo from '../components/Seo'
import DatePicker from '../components/DatePicker'
import TimePicker from '../components/TimePicker'
import Select from '../components/Select'
import { useAuth } from '../hooks/useAuth.js'
import { useContent } from '../hooks/useContent.js'
import './Dashboard.css'

// ─── helpers ────────────────────────────────────────────────────────────────

function Spinner() {
  return (
    <div className="dashboard-spinner" aria-busy="true" aria-label="Loading">
      <div className="dashboard-spinner-ring" />
    </div>
  )
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function formatDOB(iso) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return `${d} ${MONTHS[m - 1]} ${y}`
}

function photoSrc(path) {
  if (!path) return null
  if (path.startsWith('http')) return path
  return `/api/${path}`
}

// ─── no-registration placeholder ─────────────────────────────────────────────

function NoRegistration() {
  const { t } = useContent()
  return (
    <div className="dashboard-section">
      <Seo path="/dashboard" title={t('dashboard', 'meta', 'page_title')} noindex />
      <Card className="dashboard-empty-card">
        <div className="dashboard-empty-inner">
          <div className="dashboard-empty-icon" aria-hidden="true">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" />
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <h2 className="dashboard-empty-heading">{t('dashboard', 'profile', 'no_profile_title')}</h2>
          <p className="dashboard-empty-sub">
            {t('dashboard', 'profile', 'no_profile_text')}
          </p>
          <Button to="/register">{t('dashboard', 'profile', 'no_profile_cta')}</Button>
        </div>
      </Card>
    </div>
  )
}

// ─── profile view ─────────────────────────────────────────────────────────────

function ProfileSection({ heading, children }) {
  return (
    <div className="profile-section">
      <h3 className="profile-section-heading">{heading}</h3>
      {children}
    </div>
  )
}

function ProfileRow({ label, value }) {
  if (!value) return null
  return (
    <>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </>
  )
}

function ProfileView({ profile, onEdit }) {
  const { t } = useContent()
  const r = profile

  const hasAdditional = r.height || r.education || r.occupation || r.religion || r.caste || r.civil_status
  const hasAbout = r.about_me || r.partner_expectations
  const photos = r.photos ?? []

  const optionalFilledCount = ['education', 'occupation', 'religion', 'about_me', 'partner_expectations'].filter(f => r[f]).length
  const showDetailTip = optionalFilledCount < 2
  const showPhotoTip = photos.length === 0

  return (
    <div className="dashboard-section">
      <Seo path="/dashboard" title={t('dashboard', 'meta', 'page_title')} noindex />

      {/* Status note */}
      <div className="dashboard-status-note" role="status">
        <p>{t('dashboard', 'status', 'review_note')}</p>
      </div>

      {/* Profile header */}
      <div className="profile-header">
        <div className="profile-header-main">
          <div className="profile-avatar">
            {photos[0] ? (
              <img src={photoSrc(photos[0].photo_path)} alt={r.name} />
            ) : (
              <span className="profile-avatar-initials" aria-hidden="true">
                {r.name ? r.name.trim().charAt(0).toUpperCase() : '?'}
              </span>
            )}
          </div>
          <div className="profile-header-info">
            <h1 className="profile-name">{r.name}</h1>
            <div className="profile-badges">
              {r.gender && (
                <span className={`profile-badge profile-badge-${r.gender.toLowerCase()}`}>
                  {r.gender}
                </span>
              )}
              <span className="profile-badge profile-badge-id">#{r.id}</span>
            </div>
          </div>
        </div>
        <Button onClick={onEdit} variant="outline">{t('dashboard', 'profile', 'btn_edit')}</Button>
      </div>

      {/* Personal */}
      <Card>
        <ProfileSection heading={t('dashboard', 'profile', 'section_personal')}>
          <dl className="profile-dl">
            <ProfileRow label={t('dashboard', 'profile', 'label_dob')} value={formatDOB(r.dob)} />
            <ProfileRow label={t('dashboard', 'profile', 'label_district')} value={r.district} />
            {r.birth_time && <ProfileRow label={t('dashboard', 'profile', 'label_birth_time')} value={r.birth_time} />}
          </dl>
        </ProfileSection>
      </Card>

      {/* Contact */}
      <Card>
        <ProfileSection heading={t('dashboard', 'profile', 'section_contact')}>
          <dl className="profile-dl">
            <ProfileRow label={t('dashboard', 'profile', 'label_phone')} value={r.phone} />
            <ProfileRow label={t('dashboard', 'profile', 'label_email')} value={r.email} />
          </dl>
        </ProfileSection>
      </Card>

      {/* Additional (only if any optional fields set) */}
      {hasAdditional && (
        <Card>
          <ProfileSection heading={t('dashboard', 'profile', 'section_additional')}>
            <dl className="profile-dl">
              <ProfileRow label={t('dashboard', 'profile', 'label_height')} value={r.height} />
              <ProfileRow label={t('dashboard', 'profile', 'label_education')} value={r.education} />
              <ProfileRow label={t('dashboard', 'profile', 'label_occupation')} value={r.occupation} />
              <ProfileRow label={t('dashboard', 'profile', 'label_religion')} value={r.religion} />
              <ProfileRow label={t('dashboard', 'profile', 'label_caste')} value={r.caste} />
              <ProfileRow label={t('dashboard', 'profile', 'label_civil_status')} value={r.civil_status} />
            </dl>
          </ProfileSection>
        </Card>
      )}

      {/* About */}
      {hasAbout && (
        <Card>
          <ProfileSection heading={t('dashboard', 'profile', 'section_about')}>
            {r.about_me && (
              <div className="profile-about-block">
                <p className="profile-about-label">{t('dashboard', 'profile', 'label_about_me')}</p>
                <p className="profile-about-text">{r.about_me}</p>
              </div>
            )}
            {r.partner_expectations && (
              <div className="profile-about-block">
                <p className="profile-about-label">{t('dashboard', 'profile', 'label_partner_exp')}</p>
                <p className="profile-about-text">{r.partner_expectations}</p>
              </div>
            )}
          </ProfileSection>
        </Card>
      )}

      {/* Photos */}
      {photos.length > 0 && (
        <Card>
          <ProfileSection heading={t('dashboard', 'profile', 'section_photos')}>
            <p className="dashboard-photos-note">{t('dashboard', 'photos', 'main_note')}</p>
            <div className="profile-photos-grid">
              {photos.slice(0, 4).map((ph) => (
                <div key={ph.id} className="profile-photo-tile">
                  <img src={photoSrc(ph.photo_path)} alt="Profile photo" />
                </div>
              ))}
            </div>
          </ProfileSection>
        </Card>
      )}

      {/* Completeness hints */}
      {(showPhotoTip || showDetailTip) && (
        <div className="dashboard-completeness-tips">
          {showPhotoTip && <p className="dashboard-tip">{t('dashboard', 'status', 'photo_tip')}</p>}
          {showDetailTip && !showPhotoTip && <p className="dashboard-tip">{t('dashboard', 'status', 'detail_tip')}</p>}
        </div>
      )}

      <div className="dashboard-edit-action">
        <Button onClick={onEdit} variant="outline">{t('dashboard', 'profile', 'btn_edit')}</Button>
      </div>
    </div>
  )
}

// ─── edit form ────────────────────────────────────────────────────────────────

function EditForm({ profile, onSave, onCancel }) {
  const uid = useId()
  const fid = (name) => `${uid}-${name}`
  const formRef = useRef(null)
  const { content, t } = useContent()

  const pad2 = (n) => String(n).padStart(2, '0')
  const now = new Date()
  const todayISO = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`

  const [form, setForm] = useState({
    name: profile.name ?? '',
    phone: profile.phone ?? '',
    gender: profile.gender ?? '',
    dob: profile.dob ?? '',
    district: profile.district ?? '',
    birth_time: profile.birth_time ?? '',
    height: profile.height ?? '',
    education: profile.education ?? '',
    occupation: profile.occupation ?? '',
    religion: profile.religion ?? '',
    caste: profile.caste ?? '',
    civil_status: profile.civil_status ?? '',
    about_me: profile.about_me ?? '',
    partner_expectations: profile.partner_expectations ?? '',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  // Photos state
  const [photos, setPhotos] = useState(profile.photos ?? [])
  const [photoUploading, setPhotoUploading] = useState(false)
  const [photoError, setPhotoError] = useState(null)
  const fileInputRef = useRef(null)

  const districtEntries = Object.entries(content?.global?.districts || {})

  const setField = (field) => (valueOrEvent) => {
    const value = valueOrEvent?.target ? valueOrEvent.target.value : valueOrEvent
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const validate = () => {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Name is required.'
    if (!form.phone.trim()) errs.phone = 'Phone number is required.'
    if (!form.dob) errs.dob = 'Date of birth is required.'
    if (!form.district) errs.district = 'District is required.'
    return errs
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) {
      requestAnimationFrame(() => {
        const firstErr = formRef.current?.querySelector('.field-error')
        if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' })
      })
      return
    }

    setSaving(true)
    setSaveError(null)
    try {
      const payload = {}
      Object.entries(form).forEach(([k, v]) => {
        payload[k] = v === '' ? null : v
      })

      const res = await fetch('/api/profile.php', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setSaveError(data.error || 'Your changes were not saved — something went wrong. Please try again.')
        setSaving(false)
        return
      }
      setSaving(false)
      onSave({ ...data.registration, photos })
    } catch {
      setSaveError('Could not reach the server — your changes were not saved. Check your connection and try again.')
      setSaving(false)
    }
  }

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''

    if (photos.length >= 4) {
      setPhotoError('You can add up to 4 photos. Remove one to add a new photo.')
      return
    }

    // Optimistic preview
    const previewUrl = URL.createObjectURL(file)
    const tempId = `temp-${Date.now()}`
    setPhotos((prev) => [...prev, { id: tempId, photo_path: previewUrl, sort_order: prev.length, _isTemp: true }])
    setPhotoUploading(true)
    setPhotoError(null)

    try {
      const body = new FormData()
      body.append('photo', file)
      const res = await fetch('/api/profile-photos.php', {
        method: 'POST',
        credentials: 'include',
        body,
      })
      const data = await res.json().catch(() => ({}))
      URL.revokeObjectURL(previewUrl)
      if (!res.ok) {
        setPhotos((prev) => prev.filter((p) => p.id !== tempId))
        setPhotoError(data.error || 'Photo upload failed — your profile was not changed. Please try again.')
      } else {
        setPhotos((prev) =>
          prev.map((p) => (p.id === tempId ? data.photo : p)),
        )
      }
    } catch {
      URL.revokeObjectURL(previewUrl)
      setPhotos((prev) => prev.filter((p) => p.id !== tempId))
      setPhotoError('Could not reach the server — your photo was not uploaded. Check your connection and try again.')
    } finally {
      setPhotoUploading(false)
    }
  }

  const handlePhotoRemove = async (photoId) => {
    if (typeof photoId === 'string' && photoId.startsWith('temp-')) {
      setPhotos((prev) => prev.filter((p) => p.id !== photoId))
      return
    }
    // Optimistic remove
    setPhotos((prev) => prev.filter((p) => p.id !== photoId))
    try {
      await fetch(`/api/profile-photos.php?id=${photoId}`, {
        method: 'DELETE',
        credentials: 'include',
      })
    } catch {
      // Silently fail — photo already removed from local state
    }
  }

  const emptySlots = Math.max(0, 4 - photos.length)

  return (
    <div className="dashboard-section">
      <Seo path="/dashboard" title={t('dashboard', 'meta', 'page_title')} noindex />

      <div className="dashboard-edit-header">
        <h1 className="dashboard-edit-title">{t('dashboard', 'profile', 'btn_edit')}</h1>
      </div>

      <Card className="dashboard-edit-card">
        <form ref={formRef} onSubmit={handleSave} noValidate>
          <p className="form-required-legend"><span aria-hidden="true">*</span> Required field</p>

          {/* Name */}
          <label className="field" htmlFor={fid('name')}>
            <span>{t('dashboard', 'profile', 'label_full_name')}<span className="field-required-marker" aria-hidden="true"> *</span></span>
            <input
              id={fid('name')}
              type="text"
              value={form.name}
              onChange={setField('name')}
              autoComplete="name"
              maxLength={80}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? fid('name-err') : undefined}
            />
            {errors.name && <span id={fid('name-err')} className="field-error">{errors.name}</span>}
          </label>

          {/* Phone */}
          <label className="field" htmlFor={fid('phone')}>
            <span>{t('dashboard', 'profile', 'label_phone_number')}<span className="field-required-marker" aria-hidden="true"> *</span></span>
            <input
              id={fid('phone')}
              type="tel"
              value={form.phone}
              onChange={setField('phone')}
              autoComplete="tel"
              inputMode="tel"
              maxLength={20}
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? fid('phone-err') : fid('phone-hint')}
            />
            <span id={fid('phone-hint')} className="field-hint">{t('dashboard', 'profile', 'hint_phone')}</span>
            {errors.phone && <span id={fid('phone-err')} className="field-error">{errors.phone}</span>}
          </label>

          {/* Gender + DOB */}
          <div className="field-row">
            <label className="field" htmlFor={fid('gender')}>
              <span>{t('dashboard', 'profile', 'label_gender')}<span className="field-required-marker" aria-hidden="true"> *</span></span>
              <Select
                id={fid('gender')}
                value={form.gender}
                onChange={setField('gender')}
                placeholder={t('dashboard', 'profile', 'opt_select')}
                invalid={!!errors.gender}
                options={[
                  { value: 'Male', label: 'Male' },
                  { value: 'Female', label: 'Female' },
                ]}
              />
              {errors.gender && <span className="field-error">{errors.gender}</span>}
            </label>

            <label className="field" htmlFor={fid('dob')}>
              <span>{t('dashboard', 'profile', 'label_dob')}<span className="field-required-marker" aria-hidden="true"> *</span></span>
              <DatePicker
                id={fid('dob')}
                value={form.dob}
                onChange={setField('dob')}
                invalid={!!errors.dob}
                max={todayISO}
              />
              {errors.dob && <span className="field-error">{errors.dob}</span>}
            </label>
          </div>

          {/* District */}
          <label className="field" htmlFor={fid('district')}>
            <span>{t('dashboard', 'profile', 'label_district')}<span className="field-required-marker" aria-hidden="true"> *</span></span>
            <Select
              id={fid('district')}
              value={form.district}
              onChange={setField('district')}
              placeholder={t('dashboard', 'profile', 'opt_select')}
              invalid={!!errors.district}
              options={districtEntries.map(([key, entry]) => ({
                value: entry.en,
                label: t('global', 'districts', key),
              }))}
            />
            {errors.district && <span className="field-error">{errors.district}</span>}
          </label>

          {/* Birth time */}
          <label className="field" htmlFor={fid('birth_time')}>
            <span>{t('dashboard', 'profile', 'label_birth_time')} <span className="field-optional">(optional)</span></span>
            <TimePicker
              id={fid('birth_time')}
              value={form.birth_time}
              onChange={setField('birth_time')}
            />
            <span className="field-hint">{t('dashboard', 'profile', '24h_hint_full')}</span>
          </label>

          <div className="dashboard-section-divider">
            <span>{t('dashboard', 'profile', 'section_additional_info')}</span>
          </div>

          {/* Height */}
          <label className="field" htmlFor={fid('height')}>
            <span>{t('dashboard', 'profile', 'label_height')} <span className="field-optional">(optional)</span></span>
            <input
              id={fid('height')}
              type="text"
              value={form.height}
              onChange={setField('height')}
              placeholder={t('dashboard', 'profile', 'placeholder_height')}
              maxLength={30}
            />
          </label>

          {/* Education + Occupation */}
          <div className="field-row">
            <label className="field" htmlFor={fid('education')}>
              <span>{t('dashboard', 'profile', 'label_education')} <span className="field-optional">(optional)</span></span>
              <input
                id={fid('education')}
                type="text"
                value={form.education}
                onChange={setField('education')}
                placeholder={t('dashboard', 'profile', 'placeholder_education')}
                maxLength={100}
              />
            </label>

            <label className="field" htmlFor={fid('occupation')}>
              <span>{t('dashboard', 'profile', 'label_occupation')} <span className="field-optional">(optional)</span></span>
              <input
                id={fid('occupation')}
                type="text"
                value={form.occupation}
                onChange={setField('occupation')}
                placeholder={t('dashboard', 'profile', 'placeholder_occupation')}
                maxLength={100}
              />
            </label>
          </div>

          {/* Religion + Caste */}
          <div className="field-row">
            <label className="field" htmlFor={fid('religion')}>
              <span>{t('dashboard', 'profile', 'label_religion')} <span className="field-optional">(optional)</span></span>
              <input
                id={fid('religion')}
                type="text"
                value={form.religion}
                onChange={setField('religion')}
                placeholder={t('dashboard', 'profile', 'placeholder_religion')}
                maxLength={80}
              />
            </label>

            <label className="field" htmlFor={fid('caste')}>
              <span>{t('dashboard', 'profile', 'label_caste')} <span className="field-optional">(optional)</span></span>
              <input
                id={fid('caste')}
                type="text"
                value={form.caste}
                onChange={setField('caste')}
                maxLength={80}
              />
            </label>
          </div>

          {/* Civil status */}
          <label className="field" htmlFor={fid('civil_status')}>
            <span>{t('dashboard', 'profile', 'label_civil_status')} <span className="field-optional">(optional)</span></span>
            <Select
              id={fid('civil_status')}
              value={form.civil_status}
              onChange={setField('civil_status')}
              placeholder={t('dashboard', 'profile', 'opt_select')}
              options={[
                { value: 'Single', label: t('dashboard', 'profile', 'opt_civil_single') },
                { value: 'Divorced', label: t('dashboard', 'profile', 'opt_civil_divorced') },
                { value: 'Widowed', label: t('dashboard', 'profile', 'opt_civil_widowed') },
              ]}
            />
          </label>

          {/* About me */}
          <label className="field" htmlFor={fid('about_me')}>
            <span>{t('dashboard', 'profile', 'label_about_me')} <span className="field-optional">(optional)</span></span>
            <textarea
              id={fid('about_me')}
              className="dashboard-textarea"
              value={form.about_me}
              onChange={setField('about_me')}
              rows={4}
              maxLength={500}
              placeholder={t('dashboard', 'profile', 'placeholder_about_me')}
            />
            <span className="field-hint">{(form.about_me || '').length}/500 characters</span>
          </label>

          {/* Partner expectations */}
          <label className="field" htmlFor={fid('partner_expectations')}>
            <span>{t('dashboard', 'profile', 'label_partner_exp')} <span className="field-optional">(optional)</span></span>
            <textarea
              id={fid('partner_expectations')}
              className="dashboard-textarea"
              value={form.partner_expectations}
              onChange={setField('partner_expectations')}
              rows={4}
              maxLength={500}
              placeholder={t('dashboard', 'profile', 'placeholder_partner_exp')}
            />
            <span className="field-hint">{(form.partner_expectations || '').length}/500 characters</span>
          </label>

          <div className="dashboard-section-divider">
            <span>{t('dashboard', 'profile', 'section_photos')}</span>
          </div>

          {/* Photo management */}
          <div className="field">
            <span>Profile Photos <span className="field-optional">{t('dashboard', 'profile', 'hint_photos_max')}</span></span>
            <div className="dashboard-photo-grid">
              {photos.map((ph) => (
                <div
                  key={ph.id}
                  className={`dashboard-photo-slot dashboard-photo-slot-filled${ph._isTemp ? ' is-uploading' : ''}`}
                >
                  <img
                    src={ph._isTemp ? ph.photo_path : photoSrc(ph.photo_path)}
                    alt="Profile photo"
                  />
                  {ph._isTemp && (
                    <div className="dashboard-photo-uploading-overlay" aria-hidden="true">
                      <div className="dashboard-photo-uploading-ring" />
                    </div>
                  )}
                  {!ph._isTemp && (
                    <button
                      type="button"
                      className="dashboard-photo-remove"
                      onClick={() => handlePhotoRemove(ph.id)}
                      aria-label="Remove photo"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              {!photoUploading && Array.from({ length: emptySlots }).map((_, i) => (
                <button
                  key={`empty-${i}`}
                  type="button"
                  className="dashboard-photo-slot dashboard-photo-slot-empty"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Add photo"
                >
                  <span className="dashboard-photo-add-icon" aria-hidden="true">+</span>
                  <span className="dashboard-photo-add-text">{t('dashboard', 'profile', 'btn_add_photo')}</span>
                </button>
              ))}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoUpload}
              className="dashboard-photo-input-hidden"
              aria-hidden="true"
            />
            {photoError && <span className="field-error">{photoError}</span>}
            <span className="field-hint">{t('dashboard', 'photos', 'edit_cap_note') || t('dashboard', 'profile', 'hint_photo_types')}</span>
          </div>

          {saveError && <p className="field-error dashboard-save-error" role="alert">{saveError}</p>}

          <div className="dashboard-form-actions">
            <Button type="submit" disabled={saving}>
              {saving ? t('dashboard', 'profile', 'btn_saving') : t('dashboard', 'profile', 'btn_save')}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
              {t('dashboard', 'profile', 'btn_cancel')}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}

// ─── main component ───────────────────────────────────────────────────────────

function Dashboard() {
  const { user, loading: authLoading } = useAuth()
  const { t } = useContent()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editMode, setEditMode] = useState(false)
  const [fetchKey, setFetchKey] = useState(0)

  const retry = () => {
    setLoading(true)
    setError(null)
    setFetchKey((k) => k + 1)
  }

  useEffect(() => {
    if (!user) return
    let cancelled = false
    fetch('/api/profile.php', { credentials: 'include' })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((data) => {
        if (!cancelled) {
          setProfile(data.registration ?? null)
          setLoading(false)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(t('dashboard', 'profile', 'err_load_failed'))
          setLoading(false)
        }
      })
    return () => { cancelled = true }
  }, [user, fetchKey, t])

  if (authLoading) return <Spinner />
  if (!user) return <Navigate to="/sign-in" replace />

  if (loading) return <Spinner />

  if (error) {
    return (
      <div className="dashboard-section">
        <Seo path="/dashboard" title={t('dashboard', 'meta', 'page_title')} noindex />
        <Card className="dashboard-error-card">
          <p className="dashboard-error-msg">{error}</p>
          <Button onClick={retry} variant="outline">
            {t('dashboard', 'profile', 'btn_retry')}
          </Button>
        </Card>
      </div>
    )
  }

  if (!profile) return <NoRegistration />

  if (editMode) {
    return (
      <EditForm
        profile={profile}
        onSave={(updated) => {
          setProfile(updated)
          setEditMode(false)
        }}
        onCancel={() => setEditMode(false)}
      />
    )
  }

  return <ProfileView profile={profile} onEdit={() => setEditMode(true)} />
}

export default Dashboard
