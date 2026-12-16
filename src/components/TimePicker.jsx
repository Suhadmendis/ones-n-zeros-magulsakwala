import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './TimePicker.css'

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

const pad = (n) => String(n).padStart(2, '0')
const HOURS = Array.from({ length: 24 }, (_, i) => pad(i))
const MINUTES = Array.from({ length: 60 }, (_, i) => pad(i))

function parseValue(v) {
  if (!v) return { h: null, m: null }
  const [h, m] = v.split(':')
  return { h: h || null, m: m || null }
}

// Scroll a column so the item at `idx` is visible.
function scrollColumnTo(colEl, idx) {
  if (!colEl) return
  const child = colEl.children[idx]
  if (child) colEl.scrollTop = child.offsetTop - colEl.offsetTop
}

function TimePicker({ value, onChange, placeholder = '--:--', invalid = false, id }) {
  const isSmall = useIsSmallScreen()
  const [open, setOpen] = useState(false)
  const { h, m } = useMemo(() => parseValue(value), [value])
  const wrapRef = useRef(null)
  const hourColRef = useRef(null)
  const minColRef = useRef(null)
  // Track which column has keyboard focus: 'hour' | 'min'
  const [focusedCol, setFocusedCol] = useState('hour')

  // pick defined before useEffect so it can be used in the keydown closure
  const pick = useCallback((nextH, nextM) => {
    const hh = nextH ?? h ?? '12'
    const mm = nextM ?? m ?? '00'
    onChange(`${hh}:${mm}`)
  }, [h, m, onChange])

  useEffect(() => {
    if (!open) return
    const onDoc = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        return
      }
      // Arrow Up/Down scroll the focused column
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        const col = focusedCol === 'min' ? 'min' : 'hour'
        const delta = e.key === 'ArrowUp' ? -1 : 1
        e.preventDefault()
        if (col === 'hour') {
          const currentIdx = h !== null ? HOURS.indexOf(h) : 0
          const nextIdx = Math.max(0, Math.min(HOURS.length - 1, currentIdx + delta))
          pick(HOURS[nextIdx], null)
          scrollColumnTo(hourColRef.current, nextIdx)
        } else {
          const currentIdx = m !== null ? MINUTES.indexOf(m) : 0
          const nextIdx = Math.max(0, Math.min(MINUTES.length - 1, currentIdx + delta))
          pick(null, MINUTES[nextIdx])
          scrollColumnTo(minColRef.current, nextIdx)
        }
      }
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, focusedCol, h, m, pick])

  useEffect(() => {
    if (!open) return
    const scrollTo = (container, selector) => {
      const el = container?.querySelector(selector)
      if (el && container) container.scrollTop = el.offsetTop - container.offsetTop
    }
    scrollTo(hourColRef.current, '.is-selected')
    scrollTo(minColRef.current, '.is-selected')
  }, [open])

  const clear = () => {
    onChange('')
    setOpen(false)
  }

  if (isSmall) {
    return (
      <div className="timepicker">
        <input
          id={id}
          type="time"
          className={`timepicker-native${invalid ? ' is-invalid' : ''}`}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    )
  }

  return (
    <div className="timepicker" ref={wrapRef}>
      <button
        id={id}
        type="button"
        className={`timepicker-trigger${invalid ? ' is-invalid' : ''}${value ? '' : ' is-placeholder'}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span>{value || placeholder}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div className="timepicker-panel" role="dialog">
          <div className="timepicker-columns">
            {/* Clicking or focusing the hour column directs arrow keys to hours */}
            <div
              className="timepicker-column"
              ref={hourColRef}
              tabIndex={0}
              aria-label="Hours"
              onFocus={() => setFocusedCol('hour')}
            >
              {HOURS.map((hh) => (
                <button
                  key={hh}
                  type="button"
                  className={`timepicker-cell${hh === h ? ' is-selected' : ''}`}
                  onClick={() => { setFocusedCol('hour'); pick(hh, null) }}
                >
                  {hh}
                </button>
              ))}
            </div>
            <div className="timepicker-sep">:</div>
            {/* Clicking or focusing the minute column directs arrow keys to minutes */}
            <div
              className="timepicker-column"
              ref={minColRef}
              tabIndex={0}
              aria-label="Minutes"
              onFocus={() => setFocusedCol('min')}
            >
              {MINUTES.map((mm) => (
                <button
                  key={mm}
                  type="button"
                  className={`timepicker-cell${mm === m ? ' is-selected' : ''}`}
                  onClick={() => { setFocusedCol('min'); pick(null, mm) }}
                >
                  {mm}
                </button>
              ))}
            </div>
          </div>

          <div className="timepicker-footer">
            <button type="button" className="timepicker-link" onClick={clear}>Clear</button>
            <button type="button" className="timepicker-link" onClick={() => setOpen(false)}>Done</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default TimePicker
