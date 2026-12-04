import { type FC, type MouseEvent } from 'react'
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
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined'
import { StyledButton } from '@/components/styled-button'
import { navigateTo } from '@/lib/navigation'
import { formatClassPriceUnit, formatEnrollmentPrice } from '@/lib/pricing'
import { getWaitlistEmailHref } from '@/lib/waitlist'
import { type PublicClass } from '@/services/api'
import { AvailabilityBadge, formatSchedule, getProgramPriceSummary, type ProgramDefinition } from './training-programs'

interface TrainingProgramDetailPageProps {
  program: ProgramDefinition | undefined
  classes: PublicClass[]
  onBack: () => void
  onEnrollClass: (classRecord: PublicClass) => void
  onEnrollProgram: () => void
  priceSummary: ReturnType<typeof getProgramPriceSummary>
}

const mutedText = (theme: Theme) => theme.palette.mode === 'dark' ? theme.palette.text.secondary : '#69707d'
const subtleText = (theme: Theme) => theme.palette.mode === 'dark' ? theme.palette.text.secondary : '#737887'
const panelBackground = (theme: Theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : '#fff'

const TrainingProgramDetailPage: FC<TrainingProgramDetailPageProps> = ({ program, classes, onBack, onEnrollClass, onEnrollProgram, priceSummary }) => {
  if (!program) return <Container maxWidth="lg" sx={{ py: 12, textAlign: 'center' }}><Typography variant="h4" sx={{ mb: 2 }}>Program not found</Typography><Button onClick={onBack}>Back to programs</Button></Container>

  const learners = classes.reduce((total, classRecord) => total + classRecord.enrolledCount, 0)
  const tutorNames = [...new Set(classes.map((classRecord) => classRecord.tutorName))]
  const browseClasses = () => document.getElementById('program-classes')?.scrollIntoView({ behavior: 'smooth' })
  const enrollLabel = program.id === 'international-online-interactive' ? 'Enroll Now' : 'View Available Classes'

  return <Box sx={{ bgcolor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.default : '#f5f6fa', color: (theme) => theme.palette.mode === 'dark' ? theme.palette.text.primary : '#10131c' }}>
    <Container maxWidth={false} sx={{ maxWidth: '1040px', pt: { xs: 4, md: 7 }, pb: { xs: 7, md: 11 } }}>
      <Button onClick={onBack} startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />} sx={{ mb: { xs: 3, md: 5 }, px: 0, color: mutedText, textTransform: 'none', fontSize: 13 }}>Back</Button>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 350px' }, gap: { xs: 4, md: 6 }, alignItems: 'start' }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ display: 'inline-block', px: 1.25, py: 0.5, mb: 2, borderRadius: 3, bgcolor: panelBackground, color: subtleText, fontSize: 11, fontWeight: 600 }}><Box component="span" sx={{ color: 'primary.main', mr: 0.6 }}>◈</Box> {program.eyebrow}</Typography>
          <Typography component="h1" sx={{ fontSize: { xs: 32, md: 44 }, lineHeight: 1.15, letterSpacing: '-0.04em', fontWeight: 700, mb: 2 }}>{program.title}</Typography>
          <Typography sx={{ color: mutedText, fontSize: 15, lineHeight: 1.65, mb: 3 }}>{program.description}</Typography>
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} sx={{ mb: 3 }}>
            <Stack direction="row" alignItems="center" spacing={1}><Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.light', color: 'primary.dark', fontSize: 13 }}>{(tutorNames[0] ?? 'E').charAt(0)}</Avatar><Typography sx={{ color: (theme) => theme.palette.mode === 'dark' ? theme.palette.text.primary : '#555d6a', fontSize: 13 }}>{tutorNames.length ? tutorNames.join(', ') : 'Expert tutors'}</Typography></Stack>
            <Typography sx={{ color: subtleText, fontSize: 13 }}>◢ &nbsp;{classes.length} available {classes.length === 1 ? 'class' : 'classes'}</Typography>
          </Stack>
          <Box sx={{ overflow: 'hidden', borderRadius: '16px', aspectRatio: '1.72', bgcolor: (theme) => theme.palette.mode === 'dark' ? theme.palette.action.hover : '#e6e7ee' }}>
            <Box component="img" src={classes[0]?.cover ?? program.image} alt={program.title} sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
          </Box>

          <Stack spacing={5} sx={{ mt: 5 }}>
            <Box><Typography component="h2" sx={{ fontSize: 23, fontWeight: 700, mb: 2, letterSpacing: '-0.02em' }}>Overview</Typography><Typography sx={{ color: mutedText, fontSize: 14, lineHeight: 1.75 }}>{program.description}</Typography></Box>
            <Box id="program-classes" sx={{ bgcolor: panelBackground, borderRadius: '16px', p: { xs: 2, sm: 3 }, scrollMarginTop: 24 }}>
              <Typography component="h2" sx={{ fontSize: 22, fontWeight: 700, mb: 2 }}>Available Classes</Typography>
              {classes.length ? <Stack spacing={1.5}>{classes.map((classRecord) => {
                const canEnroll = !classRecord.enrollmentClosed && (classRecord.status === 'open' || classRecord.status === 'full')
                return <Box key={classRecord.id} sx={{ bgcolor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.default : '#f5f6f9', borderRadius: '10px', p: { xs: 2, sm: 2.5 }, display: 'flex', alignItems: { xs: 'stretch', sm: 'center' }, flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}><Typography sx={{ fontSize: 14, fontWeight: 700, mb: 0.75 }}><Box component="a" href={`/training-programs/classes/${classRecord.id}`} onClick={(event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); navigateTo(`/training-programs/classes/${classRecord.id}`) }} sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>{classRecord.title}</Box></Typography><Stack direction="row" flexWrap="wrap" useFlexGap spacing={1.5} sx={{ color: mutedText, mb: 1 }}><Stack direction="row" spacing={0.5} alignItems="center"><AccessTimeOutlinedIcon sx={{ fontSize: 15 }} /><Typography sx={{ fontSize: 12 }}>{formatSchedule(classRecord.schedule)}</Typography></Stack><Typography sx={{ fontSize: 12 }}>Tutor: {classRecord.tutorName}</Typography></Stack><AvailabilityBadge classRecord={classRecord} /></Box>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}><Typography sx={{ fontSize: 18, fontWeight: 700, color: 'primary.main' }}>{formatEnrollmentPrice(classRecord.price)}<Typography component="span" sx={{ color: subtleText, fontSize: 12, fontWeight: 400 }}> {formatClassPriceUnit(classRecord.billingInterval)}</Typography></Typography>{classRecord.status === 'full' && !classRecord.enrollmentClosed ? <Button component="a" href={getWaitlistEmailHref(classRecord.title)} variant="outlined">Email to join waitlist</Button> : <StyledButton animated disabled={!canEnroll} onClick={() => onEnrollClass(classRecord)}>Join</StyledButton>}</Stack>
                </Box>
              })}</Stack> : <Typography sx={{ color: mutedText, fontSize: 14 }}>No published classes are available right now. Please check back soon.</Typography>}
            </Box>
            {program.features.length > 0 && <Box><Typography component="h2" sx={{ fontSize: 22, fontWeight: 700, mb: 2 }}>Program Highlights</Typography><Stack spacing={1}>{program.features.map((feature) => <Typography key={feature} sx={{ color: mutedText, fontSize: 14, lineHeight: 1.6 }}><Box component="span" sx={{ color: 'primary.main', mr: 1 }}>✓</Box>{feature}</Typography>)}</Stack></Box>}
            <Box><Typography component="h2" sx={{ fontSize: 22, fontWeight: 700, mb: 2 }}>About The Instructors</Typography><Stack direction="row" alignItems="center" spacing={2} sx={{ bgcolor: panelBackground, borderRadius: '16px', p: 2.5 }}><Avatar sx={{ width: 72, height: 72, bgcolor: 'primary.light', color: 'primary.dark', fontSize: 26 }}>{(tutorNames[0] ?? 'E').charAt(0)}</Avatar><Box><Typography sx={{ fontSize: 16, fontWeight: 700 }}>{tutorNames.length ? tutorNames.join(', ') : 'Expert tutors'}</Typography><Typography sx={{ color: (theme) => theme.palette.mode === 'dark' ? theme.palette.text.secondary : '#858b96', fontSize: 13, mt: 0.5 }}>Program instructors</Typography><Typography sx={{ color: mutedText, fontSize: 12, mt: 1 }}>{learners.toLocaleString()} {learners === 1 ? 'learner' : 'learners'} · {program.title}</Typography></Box></Stack></Box>
          </Stack>
        </Box>
        <Box sx={{ bgcolor: panelBackground, borderRadius: '20px', p: 3, boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 24px 55px rgba(0, 0, 0, 0.22)' : '0 24px 55px rgba(32, 37, 59, 0.07)', position: { md: 'sticky' }, top: { md: 24 } }}>
          <Typography sx={{ color: (theme) => theme.palette.mode === 'dark' ? theme.palette.text.secondary : '#858b96', fontSize: 12, mb: 0.5 }}>Program Pricing</Typography>
          <Stack direction="row" alignItems="baseline" spacing={0.75} sx={{ mb: 3 }}><Typography sx={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.03em' }}>{priceSummary ? `From ${formatEnrollmentPrice(priceSummary.amount)}` : 'Pricing unavailable'}</Typography>{priceSummary && <Typography sx={{ color: (theme) => theme.palette.mode === 'dark' ? theme.palette.text.secondary : '#858b96', fontSize: 13 }}>{priceSummary.detail}</Typography>}</Stack>
          <Typography sx={{ fontSize: 14, fontWeight: 700, mb: 2 }}>This Program includes:</Typography>
          <Stack spacing={1.5} sx={{ color: (theme) => theme.palette.mode === 'dark' ? theme.palette.text.secondary : '#737b88', '& svg': { fontSize: 17 } }}>
            <Stack direction="row" spacing={1} alignItems="center"><MenuBookOutlinedIcon /><Typography sx={{ fontSize: 13 }}>{classes.length} available {classes.length === 1 ? 'class' : 'classes'}</Typography></Stack>
            {classes.length > 0 && <Stack direction="row" spacing={1} alignItems="center"><AccessTimeOutlinedIcon /><Typography sx={{ fontSize: 13 }}>{formatSchedule(classes[0].schedule)}</Typography></Stack>}
            <Stack direction="row" spacing={1} alignItems="center"><PeopleOutlineIcon /><Typography sx={{ fontSize: 13 }}>{learners.toLocaleString()} {learners === 1 ? 'learner' : 'learners'}</Typography></Stack>
            <Stack direction="row" spacing={1} alignItems="center"><SchoolOutlinedIcon /><Typography sx={{ fontSize: 13 }}>Expert tutor support</Typography></Stack>
          </Stack>
          <Box sx={{ mt: 3, width: '100%', '& > button': { width: '100%', justifyContent: 'space-between' } }}><StyledButton animated size="large" onClick={program.id === 'international-online-interactive' ? onEnrollProgram : browseClasses}>{enrollLabel}</StyledButton></Box>
        </Box>
      </Box>
    </Container>
    <Box sx={{ bgcolor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.default : '#fff', py: { xs: 6, md: 10 }, px: 3 }}><Box sx={{ maxWidth: 1140, mx: 'auto', px: 3, py: { xs: 6, md: 9 }, borderRadius: '26px', textAlign: 'center', color: 'common.white', background: (theme) => theme.palette.mode === 'dark' ? 'linear-gradient(120deg, #102b3f 0%, #0b514b 100%)' : 'linear-gradient(120deg, #102b3f 0%, #12685d 68%, #168276 100%)' }}><Typography component="h2" sx={{ fontSize: { xs: 28, md: 38 }, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.2 }}>Start Your Learning Journey Today</Typography><Typography sx={{ color: 'rgba(255,255,255,.9)', fontSize: 14, lineHeight: 1.6, mt: 1.5 }}>Gain new skills, explore creative fields, and achieve<br /> your career goals — all in one platform.</Typography><Stack direction="row" justifyContent="center" spacing={1.5} sx={{ mt: 3 }}><StyledButton animated onClick={onBack}>Browse Programs</StyledButton></Stack></Box></Box>
  </Box>
}

export default TrainingProgramDetailPage
