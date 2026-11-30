import React, { ReactNode } from 'react'
import { BookOpenIcon, ComputerDesktopIcon, CurrencyDollarIcon, LifebuoyIcon } from '@heroicons/react/24/outline'

interface Data {
  title: string
  description: string
  icon?: ReactNode
}

export const data: Data[] = [
  {
    title: 'Easy To Access',
    description: 'Join classes from any device, anywhere, with no complicated setup required',
    icon: <ComputerDesktopIcon width={20} height={20} />,
  },
  {
    title: 'Fair, Simple Pricing',
    description: 'Choose a learning plan that fits your family budget and goals with ease',
    icon: <CurrencyDollarIcon width={20} height={20} />,
  },
  {
    title: 'Flexible Class Time',
    description: 'Pick class times that work for your family routine and your child’s pace',
    icon: <BookOpenIcon width={20} height={20} />,
  },
  {
    title: 'Direct Tutor Messaging',
    description: 'Ask questions directly and keep your child supported between every class',
    icon: <LifebuoyIcon width={20} height={20} />,
  },
]
