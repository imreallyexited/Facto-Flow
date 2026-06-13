import { useEffect, useState } from 'react'

function formatNumber(value: number): string {
  return String(Math.round(value * 1000) / 1000)
}

interface NumberFieldProps {
  label: string
  value: number
  onCommit: (value: number) => void
  min?: number
  max?: number
  step?: number
  suffix?: string
  disabled?: boolean
}

/** Number input that only commits on blur / Enter, so undo history stays clean. */
export function NumberField({
  label,
  value,
  onCommit,
  min,
  max,
  step = 0.1,
  suffix,
  disabled
}: NumberFieldProps): React.JSX.Element {
  const [text, setText] = useState(formatNumber(value))

  useEffect(() => {
    setText(formatNumber(value))
  }, [value])

  const commit = (): void => {
    let v = parseFloat(text.replace(',', '.'))
    if (Number.isNaN(v)) {
      setText(formatNumber(value))
      return
    }
    if (min !== undefined) v = Math.max(min, v)
    if (max !== undefined) v = Math.min(max, v)
    setText(formatNumber(v))
    if (v !== value) onCommit(v)
  }

  return (
    <label className="prop-row">
      <span className="prop-label">{label}</span>
      <span className="prop-input-wrap">
        <input
          type="number"
          className="prop-input"
          value={text}
          step={step}
          disabled={disabled}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
            if (e.key === 'Escape') {
              setText(formatNumber(value))
              ;(e.target as HTMLInputElement).blur()
            }
          }}
        />
        {suffix && <span className="prop-suffix">{suffix}</span>}
      </span>
    </label>
  )
}

interface TextFieldProps {
  label: string
  value: string
  onCommit: (value: string) => void
}

export function TextField({ label, value, onCommit }: TextFieldProps): React.JSX.Element {
  const [text, setText] = useState(value)

  useEffect(() => {
    setText(value)
  }, [value])

  return (
    <label className="prop-row">
      <span className="prop-label">{label}</span>
      <input
        type="text"
        className="prop-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          const trimmed = text.trim()
          if (trimmed && trimmed !== value) onCommit(trimmed)
          else setText(value)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
          if (e.key === 'Escape') {
            setText(value)
            ;(e.target as HTMLInputElement).blur()
          }
        }}
      />
    </label>
  )
}

interface ColorFieldProps {
  label: string
  value: string
  onCommit: (value: string) => void
}

export function ColorField({ label, value, onCommit }: ColorFieldProps): React.JSX.Element {
  const [color, setColor] = useState(value)

  useEffect(() => {
    setColor(value)
  }, [value])

  return (
    <label className="prop-row">
      <span className="prop-label">{label}</span>
      <span className="prop-input-wrap">
        <input
          type="color"
          className="prop-color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          onBlur={() => {
            if (color !== value) onCommit(color)
          }}
        />
        <span className="prop-suffix">{color}</span>
      </span>
    </label>
  )
}
