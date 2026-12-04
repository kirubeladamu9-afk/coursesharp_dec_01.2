import type { Testimonial } from '@/interfaces/testimonial'

export const data: Array<Testimonial> = [
  {
    id: 1,
    title: 'Detailed learning materials',
    content:
      'Classes that provide very detailed material in term of making UI UX Design starting team making low and hight quality, system designs, using data layout and make prototypes and testing.',
    user: {
      id: 1,
      name: 'Luis Sera',
      professional: 'UI/UX Engineer',
      photo: '1.jpg',
    },
  },
  {
    id: 3,
    title: 'My daughter loves it',
    content:
      "She used to dread her math homework every evening. A few months into her classes here, she finishes it on her own and asks for extra practice on the weekend. I genuinely didn't expect this much change.",
    user: {
      id: 1,
      name: 'Amina Tesfaye',
      professional: 'Parent of a Student',
      photo: '3.jpg',
    },
  },
]
