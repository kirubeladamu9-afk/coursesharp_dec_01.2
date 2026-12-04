import React, { FC } from 'react'
import Box from '@mui/material/Box'
import Slider, { Settings } from 'react-slick'
import { useRef, useState } from 'react'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme, styled } from '@mui/material/styles'
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/24/outline'
import { MentorCardItem } from '@/components/mentor'
import { data } from './mentors.data'

const StyledDots = styled('ul')(({ theme }) => ({
  '&.slick-dots': {
    position: 'absolute',
    left: 0,
    bottom: -20,
    paddingLeft: theme.spacing(1),
    textAlign: 'left',
    '& li': {
      marginRight: theme.spacing(2),
      '&.slick-active>div': {
        backgroundColor: theme.palette.primary.main,
      },
    },
  },
}))

const HomeOurMentors: FC<{ autoplay?: boolean }> = ({ autoplay = false }) => {
  const { breakpoints } = useTheme()
  const matchMobileView = useMediaQuery(breakpoints.down('md'))

  const sliderRef = useRef<Slider | null>(null)
  const [currentSlide, setCurrentSlide] = useState(0)

  const slidesToShow = matchMobileView ? 1 : 3
  const sliderConfig: Settings = {
    infinite: false,
    autoplay: true,
    speed: 300,
    slidesToShow,
    slidesToScroll: 1,
    arrows: false,
    dots: true,
    afterChange: setCurrentSlide,
    appendDots: (dots) => <StyledDots>{dots}</StyledDots>,
    customPaging: () => (
      <Box sx={{ height: 8, width: 30, backgroundColor: 'divider', display: 'inline-block', borderRadius: 4 }} />
    ),
  }

  return (
    <Box
      id="mentors"
      sx={{
        pt: {
          xs: 6,
          md: 8,
        },
        pb: {
          xs: 8,
          md: 12,
        },
        backgroundColor: 'background.default',
      }}
    >
      <Container maxWidth="lg">
        <Typography component="p" variant="overline" color="primary.main" sx={{ fontWeight: 800, letterSpacing: 1.2, lineHeight: 1.4 }}>OUR TEAM</Typography>
        <Typography component="h2" variant="h1" sx={{ mt: 0.5, fontSize: { xs: '2rem', md: '2.5rem' }, lineHeight: 1.25, fontWeight: 800 }}>
          Meet Our Teams
        </Typography>

        <Slider ref={sliderRef} {...sliderConfig}>
          {data.map((item) => (
            <MentorCardItem key={String(item.id)} item={item} />
          ))}
        </Slider>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: { xs: 4, md: 2 } }}>
          <IconButton
            sx={{
              backgroundColor: 'background.paper',
              color: 'primary.main',
              '&:hover': { backgroundColor: 'primary.main', color: 'primary.contrastText' },
              boxShadow: 1,
            }}
            disableRipple
            aria-label="Previous mentors"
            disabled={currentSlide === 0}
            onClick={() => sliderRef.current?.slickPrev()}
          >
            <ArrowLeftIcon width={22} height={22} />
          </IconButton>
          <IconButton
            sx={{
              backgroundColor: 'background.paper',
              color: 'primary.main',
              '&:hover': { backgroundColor: 'primary.main', color: 'primary.contrastText' },
              boxShadow: 1,
            }}
            disableRipple
            aria-label="Next mentors"
            disabled={currentSlide >= data.length - slidesToShow}
            onClick={() => sliderRef.current?.slickNext()}
          >
            <ArrowRightIcon width={22} height={22} />
          </IconButton>
        </Box>
      </Container>
    </Box>
  )
}

export default HomeOurMentors
