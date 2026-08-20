import type { ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline-secondary'
}

// Default prop via destructuring: callers can omit `variant`/`type` and
// still get sensible values, same idea as default params in plain JS/TS.
export const Button = ({
  variant = 'primary',
  type = 'button',
  className = '',
  ...rest
}: ButtonProps) => {
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${className}`.trim()}
      {...rest}
    />
  )
}
