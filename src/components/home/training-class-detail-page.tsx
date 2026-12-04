import { type FC } from 'react'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Theme } from '@mui/material/styles'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline'
import { StyledButton } from '@/components/styled-button'
import { formatClassPriceUnit, formatEnrollmentPrice } from '@/lib/pricing'
import { getWaitlistEmailHref } from '@/lib/waitlist'
import { type PublicClass } from '@/services/api'
import { AvailabilityBadge, formatSchedule, type ProgramDefinition } from './training-programs'

interface TrainingClassDetailPageProps {
  program: ProgramDefinition
  classRecord: PublicClass
  description: string
  onBackToProgram: () => void
  onEnroll: (classRecord: PublicClass) => void
}

const mutedText = (theme: Theme) => theme.palette.mode === 'dark' ? theme.palette.text.secondary : '#69707d'
const subtleText = (theme: Theme) => theme.palette.mode === 'dark' ? theme.palette.text.secondary : '#737887'
const panelBackground = (theme: Theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : '#fff'

const TrainingClassDetailPage: FC<TrainingClassDetailPageProps> = ({ program, classRecord, description, onBackToProgram, onEnroll }) => {
  const canEnroll = !classRecord.enrollmentClosed && (classRecord.status === 'open' || classRecord.status === 'full')
  const priceUnit = formatClassPriceUnit(classRecord.billingInterval)

  return <Box sx={{ bgcolor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.default : '#f5f6fa', color: (theme) => theme.palette.mode === 'dark' ? theme.palette.text.primary : '#10131c' }}>
    <Container maxWidth={false} sx={{ maxWidth: '1040px', pt: { xs: 4, md: 7 }, pb: { xs: 7, md: 11 } }}>
      <Button onClick={onBackToProgram} startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />} sx={{ mb: { xs: 3, md: 5 }, px: 0, color: mutedText, textTransform: 'none', fontSize: 13 }}>Back to {program.title}</Button>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 350px' }, gap: { xs: 4, md: 6 }, alignItems: 'start' }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ display: 'inline-block', px: 1.25, py: 0.5, mb: 2, borderRadius: 3, bgcolor: panelBackground, color: subtleText, fontSize: 11, fontWeight: 600 }}><Box component="span" sx={{ color: 'primary.main', mr: 0.6 }}>◈</Box> {program.eyebrow}</Typography>
          <Typography component="h1" sx={{ fontSize: { xs: 32, md: 44 }, lineHeight: 1.15, letterSpacing: '-0.04em', fontWeight: 700, mb: 2 }}>{classRecord.title}</Typography>
          <Typography sx={{ color: mutedText, fontSize: 15, lineHeight: 1.65, mb: 3 }}>{description}</Typography>
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} sx={{ mb: 3 }}>
            <Stack direction="row" alignItems="center" spacing={1}><Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.light', color: 'primary.dark', fontSize: 13 }}>{classRecord.tutorName.charAt(0)}</Avatar><Typography sx={{ color: (theme) => theme.palette.mode === 'dark' ? theme.palette.text.primary : '#555d6a', fontSize: 13 }}>{classRecord.tutorName}</Typography></Stack>
            <AvailabilityBadge classRecord={classRecord} />
          </Stack>
          <Box sx={{ overflow: 'hidden', borderRadius: '16px', aspectRatio: '1.72', bgcolor: (theme) => theme.palette.mode === 'dark' ? theme.palette.action.hover : '#e6e7ee' }}>
            <Box component="img" src={classRecord.cover ?? program.image} alt={classRecord.title} sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
          </Box>

          <Stack spacing={5} sx={{ mt: 5 }}>
            <Box><Typography component="h2" sx={{ fontSize: 23, fontWeight: 700, mb: 2, letterSpacing: '-0.02em' }}>Overview</Typography><Typography sx={{ color: mutedText, fontSize: 14, lineHeight: 1.75 }}>{description}</Typography></Box>
            <Box sx={{ bgcolor: panelBackground, borderRadius: '16px', p: { xs: 2, sm: 3 } }}>
              <Typography component="h2" sx={{ fontSize: 22, fontWeight: 700, mb: 2 }}>Class Schedule</Typography>
              <Stack spacing={1.5} sx={{ color: mutedText }}>
                <Stack direction="row" spacing={1} alignItems="center"><AccessTimeOutlinedIcon sx={{ fontSize: 17 }} /><Typography sx={{ fontSize: 14 }}>{formatSchedule(classRecord.schedule)}</Typography></Stack>
                <Typography sx={{ fontSize: 14 }}>Tutor: {classRecord.tutorName}</Typography>
              </Stack>
            </Box>
            <Box><Typography component="h2" sx={{ fontSize: 22, fontWeight: 700, mb: 2 }}>About The Program</Typography><Typography sx={{ color: mutedText, fontSize: 14, lineHeight: 1.6, mb: 1.5 }}>{program.description}</Typography><Button onClick={onBackToProgram} sx={{ px: 0, textTransform: 'none' }}>View all {program.title} classes</Button></Box>
          </Stack>
        </Box>
        <Box sx={{ bgcolor: panelBackground, borderRadius: '20px', p: 3, boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 24px 55px rgba(0, 0, 0, 0.22)' : '0 24px 55px rgba(32, 37, 59, 0.07)', position: { md: 'sticky' }, top: { md: 24 } }}>
          <Typography sx={{ color: (theme) => theme.palette.mode === 'dark' ? theme.palette.text.secondary : '#858b96', fontSize: 12, mb: 0.5 }}>Class Price</Typography>
          <Stack direction="row" alignItems="baseline" spacing={0.75} sx={{ mb: 3 }}><Typography sx={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.03em' }}>{formatEnrollmentPrice(classRecord.price)}</Typography><Typography sx={{ color: subtleText, fontSize: 13 }}>{priceUnit}</Typography></Stack>
          <Typography sx={{ fontSize: 14, fontWeight: 700, mb: 2 }}>This class includes:</Typography>
          <Stack spacing={1.5} sx={{ color: (theme) => theme.palette.mode === 'dark' ? theme.palette.text.secondary : '#737b88', '& svg': { fontSize: 17 } }}>
            {classRecord.lessonCount !== null && <Stack direction="row" spacing={1} alignItems="center"><MenuBookOutlinedIcon /><Typography sx={{ fontSize: 13 }}>{classRecord.lessonCount} lessons</Typography></Stack>}
            <Stack direction="row" spacing={1} alignItems="center"><PeopleOutlineIcon /><Typography sx={{ fontSize: 13 }}>{classRecord.enrolledCount} enrolled of {classRecord.capacity}</Typography></Stack>
          </Stack>
          <Box sx={{ mt: 3, width: '100%', '& > button': { width: '100%', justifyContent: 'space-between' } }}>
            {classRecord.status === 'full' && !classRecord.enrollmentClosed ? <Button component="a" href={getWaitlistEmailHref(classRecord.title)} variant="outlined">Email to join waitlist</Button> : <StyledButton animated size="large" disabled={!canEnroll} onClick={() => onEnroll(classRecord)}>Join class</StyledButton>}
          </Box>
        </Box>
      </Box>
    </Container>
  </Box>
}

export default TrainingClassDetailPage
