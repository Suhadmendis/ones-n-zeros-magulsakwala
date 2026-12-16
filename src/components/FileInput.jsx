import { useEffect, useMemo, useRef, useState } from 'react'
import './FileInput.css'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 5 * 1024 * 1024

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function FileInput({
  value,
  onChange,
  accept = 'image/jpeg,image/png,image/webp',
  invalid = false,
  id,
  hint = 'JPG, PNG or WebP, up to 5 MB',
  emptyLabel = 'Upload photo',
}) {
  const inputRef = useRef(null)
  const [fileError, setFileError] = useState(null)
  const [dragging, setDragging] = useState(false)

  const preview = useMemo(() => {
    if (!value || !value.type?.startsWith('image/')) return null
    return URL.createObjectURL(value)
  }, [value])

  useEffect(() => {
    if (!preview) return undefined
    return () => URL.revokeObjectURL(preview)
  }, [preview])

  const validateAndSet = (file) => {
    if (!file) return
    if (!ALLOWED_TYPES.includes(file.type)) {
      setFileError('Only JPG, PNG or WebP images are allowed.')
      onChange(null)
      return
    }
    if (file.size > MAX_BYTES) {
      setFileError('Photo must be under 5 MB.')
      onChange(null)
      return
    }
    setFileError(null)
    onChange(file)
  }

  const handlePick = (e) => {
    const file = e.target.files?.[0] ?? null
    validateAndSet(file)
    e.target.value = ''
  }

  const openPicker = () => inputRef.current?.click()

  const clear = () => {
    if (!window.confirm('Remove this photo?')) return
    setFileError(null)
    onChange(null)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragging(true)
  }

  const handleDragEnter = (e) => {
    e.preventDefault()
    setDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0] ?? null
    validateAndSet(file)
  }

  return (
    <div
      className={`fileinput${invalid ? ' is-invalid' : ''}${dragging ? ' is-dragging' : ''}`}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        id={id}
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handlePick}
        className="fileinput-native"
      />

      {value ? (
        <div className="fileinput-selected">
          {preview ? (
            <img src={preview} alt="" className="fileinput-thumb" />
          ) : (
            <div className="fileinput-thumb fileinput-thumb-fallback" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"
                  stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"
                />
                <path d="M14 3v6h6" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              </svg>
            </div>
          )}

          <div className="fileinput-meta">
            <span className="fileinput-name" title={value.name}>{value.name}</span>
            <span className="fileinput-size">{formatSize(value.size)}</span>
          </div>

          <div className="fileinput-actions">
            <button type="button" className="fileinput-action" onClick={openPicker}>Replace</button>
            <button type="button" className="fileinput-action is-danger" onClick={clear}>Remove</button>
          </div>
        </div>
      ) : (
        <button type="button" className="fileinput-empty" onClick={openPicker}>
          <span className="fileinput-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
                stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="fileinput-empty-text">
            <span className="fileinput-empty-title">{emptyLabel}</span>
            <span className="fileinput-empty-hint">{hint}</span>
          </span>
        </button>
      )}

      {fileError && <span className="fileinput-file-error">{fileError}</span>}
    </div>
  )
}

export default FileInput
