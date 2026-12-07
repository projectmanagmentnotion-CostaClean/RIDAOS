import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

type KillableTimeline = { kill: () => void }

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function useNavigationMotion(currentHashRoute: string) {
  const [desktopOpen, setDesktopOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion)
  const navRootRef = useRef<HTMLDivElement | null>(null)
  const desktopTriggerRef = useRef<HTMLButtonElement | null>(null)
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null)
  const mobileCloseRef = useRef<HTMLButtonElement | null>(null)
  const desktopBackdropRef = useRef<HTMLDivElement | null>(null)
  const desktopPanelRef = useRef<HTMLDivElement | null>(null)
  const mobileBackdropRef = useRef<HTMLDivElement | null>(null)
  const mobileDrawerRef = useRef<HTMLElement | null>(null)
  const desktopTimelineRef = useRef<KillableTimeline | null>(null)
  const desktopWasOpenedRef = useRef(false)
  const scrollLockRef = useRef({
    scrollY: 0,
    overflow: '',
    position: '',
    top: '',
    left: '',
    right: '',
    width: '',
  })

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncPreference = () => setReducedMotion(preference.matches)
    syncPreference()
    preference.addEventListener('change', syncPreference)

    return () => preference.removeEventListener('change', syncPreference)
  }, [])

  const closeDesktop = useCallback((restoreFocus = false) => {
    setDesktopOpen(false)

    if (restoreFocus) {
      requestAnimationFrame(() => desktopTriggerRef.current?.focus())
    }
  }, [])

  const closeMobile = useCallback((restoreFocus = false) => {
    setMobileOpen(false)

    if (restoreFocus) {
      requestAnimationFrame(() => mobileTriggerRef.current?.focus())
    }
  }, [])

  const toggleDesktop = useCallback(() => {
    setDesktopOpen((current) => !current)
    setMobileOpen(false)
  }, [])

  const openMobile = useCallback(() => {
    setDesktopOpen(false)
    setMobileOpen(true)
  }, [])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setDesktopOpen(false)
      setMobileOpen(false)
    })

    return () => window.cancelAnimationFrame(frame)
  }, [currentHashRoute])

  useEffect(() => {
    if (!mobileOpen) {
      document.body.removeAttribute('data-mobile-nav-open')
      return
    }

    const { style } = document.body
    scrollLockRef.current = {
      scrollY: window.scrollY,
      overflow: style.overflow,
      position: style.position,
      top: style.top,
      left: style.left,
      right: style.right,
      width: style.width,
    }

    document.body.setAttribute('data-mobile-nav-open', 'true')
    style.overflow = 'hidden'
    style.position = 'fixed'
    style.top = `-${scrollLockRef.current.scrollY}px`
    style.left = '0'
    style.right = '0'
    style.width = '100%'

    return () => {
      const lockedScroll = scrollLockRef.current.scrollY
      document.body.removeAttribute('data-mobile-nav-open')
      style.overflow = scrollLockRef.current.overflow
      style.position = scrollLockRef.current.position
      style.top = scrollLockRef.current.top
      style.left = scrollLockRef.current.left
      style.right = scrollLockRef.current.right
      style.width = scrollLockRef.current.width
      window.scrollTo({ top: lockedScroll, behavior: 'auto' })
    }
  }, [mobileOpen])

  useEffect(() => {
    if (!desktopOpen && !mobileOpen) {
      return
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return
      }

      if (mobileOpen) {
        event.preventDefault()
        closeMobile(true)
        return
      }

      if (desktopOpen) {
        event.preventDefault()
        closeDesktop(true)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [closeDesktop, closeMobile, desktopOpen, mobileOpen])

  useEffect(() => {
    if (!desktopOpen) {
      return
    }

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null
      const root = navRootRef.current

      if (!target || !root) {
        return
      }

      if (root.contains(target)) {
        return
      }

      closeDesktop(true)
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [closeDesktop, desktopOpen])

  useEffect(() => {
    const backdrop = desktopBackdropRef.current
    const panel = desktopPanelRef.current

    if (!backdrop || !panel || (!desktopOpen && !desktopWasOpenedRef.current)) {
      return
    }

    if (desktopOpen) desktopWasOpenedRef.current = true
    let cancelled = false
    let timeline: KillableTimeline | null = null

    void import('gsap').then(({ default: gsap }) => {
      if (cancelled) return

      const items = Array.from(panel.querySelectorAll<HTMLElement>('[data-nav-item]'))
      const accents = Array.from(panel.querySelectorAll<HTMLElement>('.ridaos-nav__accent-line'))
      const glow = panel.querySelector<HTMLElement>('.ridaos-nav__featured-glow')

      desktopTimelineRef.current?.kill()

      if (reducedMotion) {
        const visibility = desktopOpen ? 1 : 0
        gsap.set([backdrop, panel], {
          display: desktopOpen ? 'block' : 'none',
          pointerEvents: desktopOpen ? 'auto' : 'none',
          autoAlpha: visibility,
          y: 0,
          scale: 1,
        })
        gsap.set(items, { autoAlpha: visibility, y: 0 })
        gsap.set(accents, { scaleX: visibility, transformOrigin: 'left center' })
        if (glow) gsap.set(glow, { autoAlpha: visibility })
        return
      }

      if (desktopOpen) {
        gsap.set([backdrop, panel], { display: 'block', pointerEvents: 'auto' })

        const nextTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } })
        nextTimeline
          .fromTo(backdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.28 }, 0)
          .fromTo(
            panel,
            { autoAlpha: 0, y: -16, scale: 0.985 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.42 },
            0,
          )
          .fromTo(
            items,
            { autoAlpha: 0, y: 14 },
            { autoAlpha: 1, y: 0, duration: 0.28, stagger: 0.04 },
            0.06,
          )
          .fromTo(
            accents,
            { scaleX: 0, transformOrigin: 'left center' },
            { scaleX: 1, duration: 0.24, stagger: 0.02 },
            0.08,
          )

        if (glow) {
          nextTimeline.fromTo(glow, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0.1)
        }

        timeline = nextTimeline
        desktopTimelineRef.current = nextTimeline
        return
      }

      const nextTimeline = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        onComplete: () => gsap.set([backdrop, panel], { clearProps: 'all', display: 'none', pointerEvents: 'none' }),
      })
      nextTimeline
        .to(items, { autoAlpha: 0, y: -6, duration: 0.14, stagger: 0.015 }, 0)
        .to(panel, { autoAlpha: 0, y: -10, scale: 0.985, duration: 0.22 }, 0.02)
        .to(backdrop, { autoAlpha: 0, duration: 0.2 }, 0.04)

      timeline = nextTimeline
      desktopTimelineRef.current = nextTimeline
    }).catch(() => {
      if (cancelled) return
      const isVisible = desktopOpen
      ;[backdrop, panel].forEach((element) => {
        element.style.display = isVisible ? 'block' : 'none'
        element.style.pointerEvents = isVisible ? 'auto' : 'none'
        element.style.opacity = isVisible ? '1' : '0'
      })
    })

    return () => {
      cancelled = true
      timeline?.kill()
    }
  }, [desktopOpen, reducedMotion])

  useEffect(() => {
    if (!mobileOpen) return
    const frame = window.requestAnimationFrame(() => mobileCloseRef.current?.focus())
    return () => {
      window.cancelAnimationFrame(frame)
    }
  }, [mobileOpen])

  useEffect(() => {
    if (!mobileOpen) return
    const drawer = mobileDrawerRef.current
    if (!drawer) return

    const trapTab = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return
      const focusable = Array.from(drawer.querySelectorAll<HTMLElement>(
        'a[href]:not([tabindex="-1"]), button:not(:disabled):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])',
      )).filter((element) => element.offsetWidth > 0 || element.offsetHeight > 0)
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (event.shiftKey && (active === first || !drawer.contains(active))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !drawer.contains(active))) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', trapTab)
    return () => document.removeEventListener('keydown', trapTab)
  }, [mobileOpen])

  return useMemo(
    () => ({
      desktopOpen,
      mobileOpen,
      navRootRef,
      desktopTriggerRef,
      mobileTriggerRef,
      mobileCloseRef,
      desktopBackdropRef,
      desktopPanelRef,
      mobileBackdropRef,
      mobileDrawerRef,
      closeDesktop,
      closeMobile,
      toggleDesktop,
      openMobile,
    }),
    [closeDesktop, closeMobile, desktopOpen, mobileOpen, openMobile, toggleDesktop],
  )
}
