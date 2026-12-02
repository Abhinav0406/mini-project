/**
 * IMAGINE THAT — Smooth Scroll Setup
 * // Stolen from: olivier-parallax-lenis → src/app/page.js
 *   Adapted for: Vite + React 18 (not Next.js)
 *   Pattern used: single Lenis instance + GSAP ScrollTrigger sync via RAF loop
 *
 * Usage:
 *   import { initScroll, destroyScroll } from '../lib/scroll'
 *   initScroll()   — call once in main.jsx (after React renders)
 *   destroyScroll() — called automatically on HMR in dev
 *
 * GSAP ScrollTrigger is synced inside the RAF loop so scroll-driven
 * animations fire at the same interpolated position as the smooth scroll.
 */

import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenisInstance = null
let rafId = null

export function initScroll() {
    // Don't double-init
    if (lenisInstance) return lenisInstance

    lenisInstance = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // expo ease-out
        orientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2,
        infinite: false,
    })

    // Sync GSAP ScrollTrigger with Lenis so pinned sections
    // and scroll-driven animations work at the smooth-scroll position.
    lenisInstance.on('scroll', ScrollTrigger.update)

    // Drive Lenis through GSAP ticker for frame-perfect sync
    gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000)
    })
    gsap.ticker.lagSmoothing(0)

    return lenisInstance
}

export function destroyScroll() {
    if (lenisInstance) {
        lenisInstance.destroy()
        lenisInstance = null
    }
    if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = null
    }
    // Remove GSAP ticker listener
    gsap.ticker.remove((time) => lenisInstance?.raf(time * 1000))
}

/**
 * getLenis() — get the active Lenis instance from any component.
 * Useful for programmatic scroll: getLenis()?.scrollTo('#section', { offset: -80 })
 */
export function getLenis() {
    return lenisInstance
}
