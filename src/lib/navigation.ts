export const navigateTo = (path: string, replace = false) => {
  const method = replace ? 'replaceState' : 'pushState'
  window.history[method]({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

export const completeSignOut = async (signOut: () => Promise<void>, notify: (message: { title: string; description: string; type: 'success' }) => void) => {
  await signOut()
  navigateTo('/', true)
  notify({ title: 'Signed out', description: 'You have been signed out.', type: 'success' })
}
