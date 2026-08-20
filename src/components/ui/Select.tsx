import type { ChangeEvent, ReactNode } from 'react'

interface SelectProps {
  label: string
  id: string
  value: string
  onValueChange: (value: string) => void
  children: ReactNode
}

export const Select = ({ label, id, value, onValueChange, children }: SelectProps) => {
  const handleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onValueChange(e.target.value)
  }

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <select
        id={id}
        className="form-select"
        value={value}
        onChange={handleChange}
      >
        {children}
      </select>
    </div>
  )
}
