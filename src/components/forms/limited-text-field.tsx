import { Box, TextField, type TextFieldProps } from '@mui/material'
import type { ReactNode } from 'react'

export const FORM_LIMITS = {
  name: 120,
  title: 200,
  email: 254,
  password: 128,
  code: 32,
  url: 2048,
  short: 255,
  medium: 500,
  long: 2000,
  article: 10000,
} as const

interface LimitedTextFieldProps extends Omit<TextFieldProps, 'helperText'> {
  maxLength: number
  hideCounter?: boolean
  helperText?: ReactNode
}

export function LimitedTextField({ maxLength, hideCounter, helperText, inputProps, value, ...props }: LimitedTextFieldProps) {
  const length = typeof value === 'string' ? value.length : String(value ?? '').length
  const counter = `${length}/${maxLength}`

  return (
    <TextField
      {...props}
      value={value}
      inputProps={{ ...inputProps, maxLength }}
      helperText={hideCounter ? helperText : (
        <Box component="span" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <span>{helperText}</span>
          <Box component="span" sx={{ marginLeft: 'auto', color: length >= maxLength ? 'error.main' : undefined }}>{counter}</Box>
        </Box>
      )}
    />
  )
}
