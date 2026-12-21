export const colorModes = ['dark', 'light', 'system'] as const
export type ColorMode = (typeof colorModes)[number]

export const useThemeTransition = () => {
  const colorMode = useColorMode()

  const nextThemeFor = (mode: ColorMode): 'dark' | 'light' =>
    mode === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode

  let transitionId = 0

  // Vue-rendered theme classes update after the color-mode plugin's own freeze,
  // so hold every transition until the new snapshot has captured final colours.
  const applyColorMode = async (mode: ColorMode) => {
    const freeze = document.createElement('style')
    freeze.textContent = '*,*::before,*::after{transition:none!important}'
    document.head.append(freeze)
    colorMode.preference = mode
    await nextTick()
    await nextTick()
    void document.documentElement.offsetWidth
    freeze.remove()
  }

  const setColorMode = (mode: ColorMode) => {
    if (colorMode.preference === mode) return

    const canReveal =
      import.meta.client &&
      typeof document.startViewTransition === 'function' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      nextThemeFor(mode) !== colorMode.value

    if (!canReveal) {
      void applyColorMode(mode)
      return
    }

    const token = String(++transitionId)
    document.documentElement.dataset.themeTransition = token
    const transition = document.startViewTransition(() => applyColorMode(mode))
    transition.finished
      .catch(() => {})
      .finally(() => {
        if (document.documentElement.dataset.themeTransition === token) {
          delete document.documentElement.dataset.themeTransition
        }
      })
  }

  return { setColorMode }
}
