import { useEffect, useState, type FC } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { toast } from '@/components/toast'
import { getAdminCollections, savePromoCode, updateAdminInstallment, updateBillingSettings, type AdminCollectionData, type PromoCode } from '@/services/api'
import RowActionsMenu, { type RowAction } from './row-actions-menu'

const toDateInput = (value: string | null) => value ? new Date(value).toISOString().slice(0, 10) : ''
const initialPromo = { code: '', discountPercent: 10, startsAt: '', expiresAt: '', maxRedemptions: '', scopeType: 'all' as PromoCode['scopeType'], scopeId: null as number | null, active: true }

const CollectionsPage: FC = () => {
  const [data, setData] = useState<AdminCollectionData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [graceDays, setGraceDays] = useState(7)
  const [promo, setPromo] = useState(initialPromo)
  const [scopeId, setScopeId] = useState('')
  const [saving, setSaving] = useState(false)
  const [dueDate, setDueDate] = useState('')
  const [extendingInstallmentId, setExtendingInstallmentId] = useState<number | null>(null)

  const load = async () => {
    try {
      const result = await getAdminCollections()
      setData(result)
      setGraceDays(result.settings.gracePeriodDays)
      setError(null)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load Collections.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  const saveGrace = async () => {
    setSaving(true)
    try {
      const result = await updateBillingSettings(graceDays)
      setGraceDays(result.gracePeriodDays)
      toast.add({ title: 'Grace period updated', description: `${result.gracePeriodDays} days`, type: 'success' })
      await load()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to update grace period.')
    } finally {
      setSaving(false)
    }
  }

  const actOnInstallment = async (id: number, action: 'approve' | 'waive' | 'extend' | 'cancel') => {
    const note = action === 'approve' ? '' : window.prompt(`${action[0].toUpperCase()}${action.slice(1)} note (optional):`)
    if (note === null) return
    try {
      await updateAdminInstallment(id, action, { dueDate: action === 'extend' ? dueDate : undefined, note })
      const label = action === 'approve' ? 'approved' : action === 'waive' ? 'waived' : action === 'extend' ? 'extended' : 'cancelled'
      toast.add({ title: `Installment ${label}`, description: 'The student billing schedule has been updated.', type: 'success' })
      await load()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to update installment.')
    }
  }

  const saveCode = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    try {
      await savePromoCode({ ...promo, code: promo.code.trim().toUpperCase(), startsAt: promo.startsAt ? new Date(promo.startsAt).toISOString() : null, expiresAt: promo.expiresAt ? new Date(`${promo.expiresAt}T23:59:59`).toISOString() : null, maxRedemptions: promo.maxRedemptions ? Number(promo.maxRedemptions) : null, scopeId: promo.scopeType === 'all' ? null : Number(scopeId) })
      toast.add({ title: 'Promo code saved', description: `${promo.code.toUpperCase()} is ready to use.`, type: 'success' })
      setPromo(initialPromo)
      setScopeId('')
      await load()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to save promo code.')
    } finally {
      setSaving(false)
    }
  }

  const togglePromo = async (code: PromoCode) => {
    try {
      await savePromoCode({ ...code, active: !code.active })
      await load()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to update promo code.')
    }
  }

  return <>
    <Box sx={{ mb: 3 }}><Typography variant="h4" sx={{ mb: 0.5 }}>Collections</Typography><Typography color="text.secondary">Review class installment proofs, manage due dates, and configure promo codes.</Typography></Box>
    {error && <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>{error}</Alert>}
    {loading ? <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress aria-label="Loading Collections" /></Box> : <Stack spacing={3}>
      <Paper elevation={0} sx={{ p: 2.5, border: 1, borderColor: 'divider' }}>
        <Typography variant="h6" sx={{ mb: 1 }}>Access grace period</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}><TextField label="Grace period in days" type="number" size="small" value={graceDays} onChange={(event) => setGraceDays(Number(event.target.value))} inputProps={{ min: 0, max: 90 }} /><Button variant="contained" disabled={saving || !Number.isInteger(graceDays) || graceDays < 0 || graceDays > 90} onClick={() => void saveGrace()}>Save setting</Button><Typography variant="body2" color="text.secondary">Default: 7 days. Paid class access pauses after the due date and grace period.</Typography></Stack>
      </Paper>
      <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', overflow: 'hidden' }}>
        <Box sx={{ p: 2.5 }}><Typography variant="h6">Installments</Typography><Typography variant="body2" color="text.secondary">Approve proof to extend access; waive, extend, or cancel upcoming installments.</Typography></Box>
        <TableContainer><Table sx={{ minWidth: 900 }}><TableHead><TableRow>{['Student', 'Class', 'Period', 'Due', 'Amount', 'Status', 'Actions'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>{data?.installments.length ? data.installments.map((installment) => {
          const isOpen = installment.status === 'pending' || installment.status === 'due'
          const actions: RowAction[] = [
            ...(installment.status === 'pending' ? [
              { label: 'View proof', onClick: () => window.open(`/api/admin/collections/installments/${installment.id}/proof`, '_blank', 'noopener') },
              { label: 'Approve', onClick: () => void actOnInstallment(installment.id, 'approve') },
            ] : []),
            ...(installment.status === 'due' ? [
              { label: 'Extend due date', onClick: () => { setDueDate(''); setExtendingInstallmentId(installment.id) } },
            ] : []),
            ...(isOpen ? [
              { label: 'Waive', onClick: () => void actOnInstallment(installment.id, 'waive') },
              { label: 'Cancel installment', color: 'error' as const, onClick: () => void actOnInstallment(installment.id, 'cancel') },
            ] : []),
          ]
          return <TableRow key={installment.id} hover>
          <TableCell>{installment.student}<Typography variant="caption" display="block" color="text.secondary">{installment.email}</Typography></TableCell>
          <TableCell>{installment.classTitle}</TableCell>
          <TableCell>{installment.periodStart} – {installment.periodEnd}</TableCell>
          <TableCell>{toDateInput(installment.dueDate)}</TableCell>
          <TableCell>ETB {installment.amount.toFixed(2)}</TableCell>
          <TableCell><Chip size="small" label={installment.status} color={installment.status === 'paid' || installment.status === 'waived' ? 'success' : installment.status === 'pending' ? 'warning' : 'default'} /></TableCell>
          <TableCell><RowActionsMenu label={`Actions for ${installment.student}`} actions={actions} /></TableCell>
        </TableRow>
        }) : <TableRow><TableCell colSpan={7}><Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>No class installments yet.</Typography></TableCell></TableRow>}</TableBody></Table></TableContainer>
      </Paper>
      <Paper elevation={0} sx={{ p: 2.5, border: 1, borderColor: 'divider' }}>
        <Typography variant="h6" sx={{ mb: 0.5 }}>Promo codes</Typography><Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Percentage discounts support expiry, redemption limits, and class/course scope.</Typography>
        <Box component="form" onSubmit={(event) => void saveCode(event)} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: 1.5, mb: 3 }}>
          <TextField required label="Code" value={promo.code} onChange={(event) => setPromo({ ...promo, code: event.target.value.toUpperCase() })} inputProps={{ maxLength: 40, pattern: '[A-Z0-9-]{3,40}' }} />
          <TextField required label="Discount percent" type="number" value={promo.discountPercent} onChange={(event) => setPromo({ ...promo, discountPercent: Number(event.target.value) })} inputProps={{ min: 1, max: 100, step: 0.01 }} />
          <TextField label="Redemption limit" type="number" value={promo.maxRedemptions} onChange={(event) => setPromo({ ...promo, maxRedemptions: event.target.value })} inputProps={{ min: 1 }} />
          <TextField label="Starts on" type="date" value={promo.startsAt} onChange={(event) => setPromo({ ...promo, startsAt: event.target.value })} InputLabelProps={{ shrink: true }} />
          <TextField label="Expires on" type="date" value={promo.expiresAt} onChange={(event) => setPromo({ ...promo, expiresAt: event.target.value })} InputLabelProps={{ shrink: true }} />
          <FormControl><InputLabel>Eligible items</InputLabel><Select label="Eligible items" value={promo.scopeType} onChange={(event) => setPromo({ ...promo, scopeType: event.target.value as PromoCode['scopeType'] })}><MenuItem value="all">All courses and classes</MenuItem><MenuItem value="class">One class</MenuItem><MenuItem value="course">One course</MenuItem></Select></FormControl>
          {promo.scopeType !== 'all' && <TextField required label={`${promo.scopeType === 'class' ? 'Class' : 'Course'} ID`} type="number" value={scopeId} onChange={(event) => setScopeId(event.target.value)} inputProps={{ min: 1 }} />}
          <Button type="submit" variant="contained" disabled={saving || !promo.code.trim() || (promo.scopeType !== 'all' && !scopeId)}>Create promo code</Button>
        </Box>
        <TableContainer><Table><TableHead><TableRow>{['Code', 'Discount', 'Scope', 'Redemptions', 'Validity', 'Status', ''].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>{data?.promoCodes.map((code) => <TableRow key={code.id}>
          <TableCell sx={{ fontWeight: 700 }}>{code.code}</TableCell><TableCell>{code.discountPercent}%</TableCell><TableCell>{code.scopeType === 'all' ? 'All items' : `${code.scopeType} #${code.scopeId}`}</TableCell><TableCell>{code.redemptionCount ?? 0}{code.maxRedemptions ? ` / ${code.maxRedemptions}` : ''}</TableCell><TableCell>{code.expiresAt ? `Until ${toDateInput(code.expiresAt)}` : 'No expiry'}</TableCell><TableCell><Chip size="small" label={code.active ? 'Active' : 'Inactive'} color={code.active ? 'success' : 'default'} /></TableCell><TableCell><RowActionsMenu label={`Actions for promo code ${code.code}`} actions={[{ label: code.active ? 'Deactivate' : 'Activate', onClick: () => void togglePromo(code) }]} /></TableCell>
        </TableRow>)}</TableBody></Table></TableContainer>
      </Paper>
    </Stack>}
    <Dialog open={extendingInstallmentId !== null} onClose={() => setExtendingInstallmentId(null)} maxWidth="xs" fullWidth>
      <DialogTitle>Extend due date</DialogTitle>
      <DialogContent>
        <TextField autoFocus fullWidth size="small" type="date" label="New due date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} InputLabelProps={{ shrink: true }} sx={{ mt: 1 }} />
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setExtendingInstallmentId(null)}>Cancel</Button>
        <Button variant="contained" disabled={!dueDate} onClick={() => {
          if (extendingInstallmentId !== null) void actOnInstallment(extendingInstallmentId, 'extend')
          setExtendingInstallmentId(null)
        }}>Extend</Button>
      </DialogActions>
    </Dialog>
  </>
}

export default CollectionsPage
