import { useState } from 'react'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Tooltip from '@mui/material/Tooltip'
import MoreVertIcon from '@mui/icons-material/MoreVert'

export interface RowAction {
  label: string
  onClick: () => void
  disabled?: boolean
  color?: 'error' | 'warning' | 'success'
}

interface Props {
  label: string
  actions: RowAction[]
}

const RowActionsMenu = ({ label, actions }: Props) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  if (actions.length === 0) return null

  return (
    <>
      <Tooltip title="More actions">
        <IconButton size="small" aria-label={label} aria-haspopup="menu" aria-expanded={Boolean(anchor)} onClick={(event) => setAnchor(event.currentTarget)}>
          <MoreVertIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {actions.map((action) => (
          <MenuItem
            key={action.label}
            disabled={action.disabled}
            sx={action.color ? { color: `${action.color}.main` } : undefined}
            onClick={() => {
              setAnchor(null)
              action.onClick()
            }}
          >
            {action.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}

export default RowActionsMenu
