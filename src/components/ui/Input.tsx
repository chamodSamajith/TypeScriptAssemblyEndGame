import type { ChangeEvent, InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  onValueChange: (value: string) => void
}

// Default prop (`type = 'text'`) via destructuring, plus a typed DOM event
// (`ChangeEvent<HTMLInputElement>`) instead of letting the handler's
// argument type fall back to `any`.
export const Input = ({
  label,
  onValueChange,
  id,
  type = 'text',
  ...rest
}: InputProps) => {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onValueChange(e.target.value)
  }

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <input
        id={id}
        type={type}
        className="form-control"
        onChange={handleChange}
        {...rest}
      />
    </div>
  )
}
