export const getWaitlistEmailHref = (classTitle: string) => {
  const subject = `Waitlist request: ${classTitle}`
  const body = `Please let me know when a place is available in ${classTitle}.`
  return `mailto:support@coursesharp.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
