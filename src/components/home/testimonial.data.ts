import type { Testimonial } from '@/interfaces/testimonial'

export const data: Array<Testimonial> = [
  {
    id: 1,
    title: 'Clear steps that build confidence',
    content:
      'My son used to avoid math worksheets. The short lessons and visual practice helped him see patterns, and he now asks to work on problems before bedtime.',
    user: {
      id: 1,
      name: 'Hana Girma',
      professional: 'Parent of a Grade 5 Student',
      photo: '1.jpg',
    },
  },
  {
    id: 2,
    title: 'Projects that feel like real work',
    content:
      'The web development course gave me a portfolio I could show in interviews. Each module ended with a project that I could explain line by line.',
    user: {
      id: 2,
      name: 'Daniel Mekonnen',
      professional: 'Junior Frontend Developer',
      photo: '2.jpg',
    },
  },
  {
    id: 3,
    title: 'Mentors who answer quickly',
    content:
      'When I got stuck on a data structures assignment, my mentor walked me through the logic in a single session. I finished the rest of the course without feeling lost.',
    user: {
      id: 3,
      name: 'Selam Tadesse',
      professional: 'Computer Science Student',
      photo: '3.jpg',
    },
  },
  {
    id: 4,
    title: 'Flexible schedule, steady progress',
    content:
      'Working full time made study hard to fit in. The recorded sessions and weekly checkpoints kept me on track, and I finished the certificate in four months.',
    user: {
      id: 4,
      name: 'Yonas Haile',
      professional: 'Operations Analyst',
      photo: '4.jpg',
    },
  },
]
