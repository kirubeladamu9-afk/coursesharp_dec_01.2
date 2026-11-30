import { type FC, type KeyboardEvent, type SyntheticEvent, useEffect, useState } from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { createTaxonomyCategory, createTaxonomySubject, getTaxonomy, type TaxonomySubject } from '@/services/api'
import { LimitedTextField } from '../forms/limited-text-field'

const ADD_OPTION_ID = -1
const ADD_SUBJECT_LABEL = '+ Add Subject'
const ADD_CATEGORY_LABEL = '+ Add Category'

interface Option {
  id: number
  name: string
}

type DialogState = { kind: 'subject' } | { kind: 'category' }

interface TaxonomyPickerProps {
  subjectId?: number | null
  categoryId?: number | null
  onCategoryChange: (categoryId: number | null) => void
}

const byName = (first: { name: string }, second: { name: string }) => first.name.localeCompare(second.name)

const isSameName = (first: string, second: string) => first.trim().toLowerCase() === second.trim().toLowerCase()

const filterWithAddOption = (addLabel: string) => (options: Option[], { inputValue }: { inputValue: string }) => {
  const query = inputValue.trim().toLowerCase()
  return [
    ...options.filter((option) => option.id !== ADD_OPTION_ID && option.name.toLowerCase().includes(query)),
    { id: ADD_OPTION_ID, name: addLabel },
  ]
}

export const TaxonomyPicker: FC<TaxonomyPickerProps> = ({ subjectId = null, categoryId = null, onCategoryChange }) => {
  const [subjects, setSubjects] = useState<TaxonomySubject[]>([])
  const [loadError, setLoadError] = useState('')
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjectId)
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const [draftName, setDraftName] = useState('')
  const [dialogError, setDialogError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    getTaxonomy().then(setSubjects).catch((error: Error) => setLoadError(error.message))
  }, [])

  const categorySubjectId = subjects.find((subject) => subject.categories.some((category) => category.id === categoryId))?.id ?? null
  const activeSubjectId = selectedSubjectId ?? categorySubjectId
  const selectedSubject = subjects.find((subject) => subject.id === activeSubjectId) ?? null
  const subjectOptions: Option[] = subjects.map(({ id, name }) => ({ id, name }))
  const categoryOptions: Option[] = selectedSubject?.categories.map(({ id, name }) => ({ id, name })) ?? []

  const openDialog = (state: DialogState) => {
    setDraftName('')
    setDialogError('')
    setDialog(state)
  }

  const handleSubjectChange = (_event: SyntheticEvent, option: Option | null) => {
    if (option?.id === ADD_OPTION_ID) return openDialog({ kind: 'subject' })
    const nextSubjectId = option?.id ?? null
    if (nextSubjectId !== activeSubjectId) onCategoryChange(null)
    setSelectedSubjectId(nextSubjectId)
  }

  const handleCategoryChange = (_event: SyntheticEvent, option: Option | null) => {
    if (option?.id === ADD_OPTION_ID) return openDialog({ kind: 'category' })
    onCategoryChange(option?.id ?? null)
  }

  const closeDialog = () => {
    if (!isSaving) setDialog(null)
  }

  const saveDraft = async () => {
    if (!dialog || isSaving) return
    const name = draftName.trim()
    if (!name) return setDialogError(dialog.kind === 'subject' ? 'Enter a subject name.' : 'Enter a category name.')

    if (dialog.kind === 'subject') {
      if (subjects.some((subject) => isSameName(subject.name, name))) return setDialogError('This subject already exists.')
      setIsSaving(true)
      try {
        const created = await createTaxonomySubject(name)
        setSubjects((current) => [...current, created].sort(byName))
        setSelectedSubjectId(created.id)
        onCategoryChange(null)
        setDialog(null)
      } catch (error) {
        setDialogError(error instanceof Error ? error.message : 'Unable to save this subject.')
      } finally {
        setIsSaving(false)
      }
      return
    }

    if (!selectedSubject) return
    if (selectedSubject.categories.some((category) => isSameName(category.name, name))) return setDialogError('This category already exists in the selected subject.')
    setIsSaving(true)
    try {
      const created = await createTaxonomyCategory(selectedSubject.id, name)
      setSubjects((current) => current.map((subject) => subject.id === selectedSubject.id
        ? { ...subject, categories: [...subject.categories, { id: created.id, name: created.name, courseCount: 0 }].sort(byName) }
        : subject))
      onCategoryChange(created.id)
      setDialog(null)
    } catch (error) {
      setDialogError(error instanceof Error ? error.message : 'Unable to save this category.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDraftKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    void saveDraft()
  }

  return (
    <>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ flex: 1, minWidth: 0 }}>
        <Autocomplete
          fullWidth
          options={[...subjectOptions, { id: ADD_OPTION_ID, name: ADD_SUBJECT_LABEL }]}
          value={subjectOptions.find((option) => option.id === activeSubjectId) ?? null}
          onChange={handleSubjectChange}
          filterOptions={filterWithAddOption(ADD_SUBJECT_LABEL)}
          getOptionLabel={(option) => option.name}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          renderInput={(params) => <LimitedTextField maxLength={200} {...params} required label="Subject" placeholder="Search subjects" />}
        />
        {selectedSubject && (
          <Autocomplete
            fullWidth
            options={[...categoryOptions, { id: ADD_OPTION_ID, name: ADD_CATEGORY_LABEL }]}
            value={categoryOptions.find((option) => option.id === categoryId) ?? null}
            onChange={handleCategoryChange}
            filterOptions={filterWithAddOption(ADD_CATEGORY_LABEL)}
            getOptionLabel={(option) => option.name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            renderInput={(params) => <LimitedTextField maxLength={255} {...params} required label="Category" placeholder="Search categories" />}
          />
        )}
      </Stack>
      {loadError && <Typography color="error" variant="body2" sx={{ mt: 1 }}>{loadError}</Typography>}

      <Dialog open={dialog !== null} onClose={closeDialog} fullWidth maxWidth="xs">
        <DialogTitle>{dialog?.kind === 'category' ? 'Add category' : 'Add subject'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {dialog?.kind === 'category' && <LimitedTextField maxLength={120} label="Subject" value={selectedSubject?.name ?? ''} disabled fullWidth />}
            <LimitedTextField maxLength={120}
              autoFocus
              required
              fullWidth
              label={dialog?.kind === 'category' ? 'Category name' : 'Subject name'}
              value={draftName}
              onChange={(event) => {
                setDraftName(event.target.value)
                setDialogError('')
              }}
              onKeyDown={handleDraftKeyDown}
              error={Boolean(dialogError)}
              helperText={dialogError || ' '}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog} disabled={isSaving}>Cancel</Button>
          <Button variant="contained" onClick={() => void saveDraft()} disabled={isSaving}>{isSaving ? 'Saving...' : 'Add'}</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
