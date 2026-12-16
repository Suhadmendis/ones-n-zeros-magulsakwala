import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './DatePicker.css'

function useIsSmallScreen() {
  const [small, setSmall] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 600px)').matches
  )
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 600px)')
    const handler = (e) => setSmall(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return small
}

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const pad = (n) => String(n).padStart(2, '0')
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const parseISO = (s) => {
  if (!s) return null
  const [y, m, d] = s.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}
const isSameDay = (a, b) =>
  a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

const formatDisplay = (d) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`

function buildGrid(year, month) {
  const first = new Date(year, month, 1)
  const start = new Date(first)
  const dow = (first.getDay() + 6) % 7
  start.setDate(1 - dow)

  const days = []
  const cur = new Date(start)
  for (let i = 0; i < 42; i += 1) {
    days.push(new Date(cur))
    cur.setDate(cur.getDate() + 1)
  }
  return days
}

// Default base year for DOB — centres the year grid around 28 years ago
// so 1980–2010 is reachable on the first or second screen.
const DOB_BASE_YEAR = new Date().getFullYear() - 28

function DatePicker({ value, onChange, placeholder = 'yyyy-mm-dd', min, max, invalid = false, id }) {
  const isSmall = useIsSmallScreen()
  const selected = useMemo(() => parseISO(value), [value])
  const today = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])
  const [open, setOpen] = useState(false)
  const [view, setView] = useState(() => {
    if (selected) return { year: selected.getFullYear(), month: selected.getMonth() }
    return { year: DOB_BASE_YEAR, month: today.getMonth() }
  })
  const [yearMode, setYearMode] = useState(false)
  // Panel position for position:fixed placement
  const [panelPos, setPanelPos] = useState({ top: 0, left: 0 })
  const { year: viewYear, month: viewMonth } = view

  const triggerRef = useRef(null)
  const wrapRef = useRef(null)
  const panelRef = useRef(null)
  const minDate = useMemo(() => parseISO(min), [min])
  const maxDate = useMemo(() => parseISO(max), [max])

  // Helpers defined before useEffect so they can be used in closures
  const outOfRange = useCallback(
    (d) => (minDate && d < minDate) || (maxDate && d > maxDate),
    [minDate, maxDate],
  )

  const pick = useCallback(
    (d) => {
      if (outOfRange(d)) return
      onChange(toISO(d))
      setOpen(false)
    },
    [outOfRange, onChange],
  )

  const shiftMonth = useCallback((delta) => {
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })
  }, [])

  const computePos = useCallback(() => {
    if (!triggerRef.current) return { top: 0, left: 0 }
    const rect = triggerRef.current.getBoundingClientRect()
    return { top: rect.bottom + 6, left: rect.left }
  }, [])

  const openPanel = useCallback(() => {
    if (selected) {
      setView({ year: selected.getFullYear(), month: selected.getMonth() })
    } else {
      setView({ year: DOB_BASE_YEAR, month: today.getMonth() })
    }
    setYearMode(false)
    setPanelPos(computePos())
    setOpen(true)
  }, [selected, today, computePos])

  const togglePanel = () => (open ? setOpen(false) : openPanel())

  useEffect(() => {
    if (!open) return

    // Close on outside mousedown
    const onDoc = (e) => {
      if (
        !wrapRef.current?.contains(e.target) &&
        !panelRef.current?.contains(e.target)
      ) {
        setOpen(false)
      }
    }

    // Arrow key navigation + Enter/Escape
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        return
      }
      if (yearMode) return
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        shiftMonth(-1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        shiftMonth(1)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setView((v) => ({ ...v, year: v.year - 1 }))
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setView((v) => ({ ...v, year: v.year + 1 }))
      } else if (e.key === 'Enter') {
        // Allow Enter to pick today when no day button is focused
        if (!panelRef.current?.contains(document.activeElement)) {
          if (!outOfRange(today)) {
            pick(today)
          }
        }
      }
    }

    // Reposition on scroll/resize so panel tracks the trigger
    const onScroll = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setPanelPos(computePos())
      }
    }
    const onResize = () => setPanelPos(computePos())

    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onResize)
    }
  }, [open, yearMode, shiftMonth, outOfRange, pick, today, computePos])

  const grid = useMemo(() => buildGrid(viewYear, viewMonth), [viewYear, viewMonth])

  const clear = () => {
    onChange('')
    setOpen(false)
  }

  const goToday = () => {
    if (outOfRange(today)) return
    onChange(toISO(today))
    setOpen(false)
  }

  const years = useMemo(() => {
    const base = viewYear - 6
    return Array.from({ length: 12 }, (_, i) => base + i)
  }, [viewYear])

  if (isSmall) {
    return (
      <div className="datepicker">
        <input
          id={id}
          type="date"
          className={`datepicker-native${invalid ? ' is-invalid' : ''}`}
          value={value || ''}
          min={min || undefined}
          max={max || undefined}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    )
  }

  return (
    <div className="datepicker" ref={wrapRef}>
      <button
        id={id}
        ref={triggerRef}
        type="button"
        className={`datepicker-trigger${invalid ? ' is-invalid' : ''}${selected ? '' : ' is-placeholder'}`}
        onClick={togglePanel}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span>{selected ? formatDisplay(selected) : placeholder}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.6" />
          <path d="M3 9h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div
          className="datepicker-panel"
          role="dialog"
          ref={panelRef}
          style={{ top: panelPos.top, left: panelPos.left }}
        >
          <div className="datepicker-head">
            <button
              type="button"
              className="datepicker-month-label"
              onClick={() => setYearMode((v) => !v)}
            >
              {MONTHS[viewMonth]} {viewYear}
            </button>
            <div className="datepicker-nav">
              <button type="button" aria-label="Previous month" onClick={() => shiftMonth(-1)}>‹</button>
              <button type="button" aria-label="Next month" onClick={() => shiftMonth(1)}>›</button>
            </div>
          </div>

          {yearMode ? (
            <div className="datepicker-year-grid">
              {years.map((y) => (
                <button
                  key={y}
                  type="button"
                  className={y === viewYear ? 'is-selected' : ''}
                  onClick={() => {
                    setView((v) => ({ ...v, year: y }))
                    setYearMode(false)
                  }}
                >
                  {y}
                </button>
              ))}
            </div>
          ) : (
            <>
              <div className="datepicker-weekdays">
                {WEEKDAYS.map((w, i) => (
                  <span key={i}>{w}</span>
                ))}
              </div>
              <div className="datepicker-days">
                {grid.map((d, i) => {
                  const inMonth = d.getMonth() === viewMonth
                  const isSelected = isSameDay(d, selected)
                  const isToday = isSameDay(d, today)
                  const disabled = outOfRange(d)
                  return (
                    <button
                      key={i}
                      type="button"
                      className={[
                        'datepicker-day',
                        inMonth ? '' : 'is-outside',
                        isSelected ? 'is-selected' : '',
                        isToday && !isSelected ? 'is-today' : '',
                      ].filter(Boolean).join(' ')}
                      disabled={disabled}
                      onClick={() => pick(d)}
                    >
                      {d.getDate()}
                    </button>
                  )
                })}
              </div>
            </>
          )}

          <div className="datepicker-footer">
            <button type="button" className="datepicker-link" onClick={clear}>Clear</button>
            <button
              type="button"
              className="datepicker-link"
              onClick={goToday}
              disabled={outOfRange(today)}
              style={outOfRange(today) ? { opacity: 0.4, cursor: 'not-allowed' } : undefined}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DatePicker
