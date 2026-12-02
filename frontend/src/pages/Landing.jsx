import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import logo from '../assets/imagine-that-logo.png'
import pianoAmbient from '../assets/audio/piano-ambient.mp3'
import LandingContent from './LandingContent'
import './Landing.css'

gsap.registerPlugin(ScrollTrigger)

function Landing() {
    const navigate = useNavigate()
    const token = localStorage.getItem('token')
    const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const [introLeaving, setIntroLeaving] = useState(false)
    const [introGone, setIntroGone] = useState(false)
    const [navScrolled, setNavScrolled] = useState(false)
    const [secretOpen, setSecretOpen] = useState(false)
    const [toastMsg, setToastMsg] = useState('')
    const [inverted, setInverted] = useState(false)
    const [theme, setTheme] = useState(() => localStorage.getItem('landing-theme') || 'dark')
    const [soundOn, setSoundOn] = useState(false)

    const rootRef = useRef(null)
    const progressRef = useRef(null)
    const heroRef = useRef(null)
    const heroTitleRef = useRef(null)
    const toastTimerRef = useRef(null)
    const cursorDot = useRef(null)
    const cursorRing = useRef(null)
    const cursorLabel = useRef(null)
    const cursorBubble = useRef(null)
    const ringPos = useRef({ x: 0, y: 0 })
    const audioRef = useRef(null)

    function showToast(message) {
        setToastMsg(message)
        clearTimeout(toastTimerRef.current)
        toastTimerRef.current = setTimeout(() => setToastMsg(''), 2600)
    }

    function scrollToId(id) {
        document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
    }

    useEffect(() => { localStorage.setItem('landing-theme', theme) }, [theme])

    // Intro splash.
    useEffect(() => {
        if (reduceMotion) { setIntroGone(true); return }
        document.body.style.overflow = 'hidden'
        const leaveTimer = setTimeout(() => setIntroLeaving(true), 1400)
        const goneTimer = setTimeout(() => { setIntroGone(true); document.body.style.overflow = ''; ScrollTrigger.refresh() }, 2300)
        return () => { clearTimeout(leaveTimer); clearTimeout(goneTimer); document.body.style.overflow = '' }
    }, [])

    function skipIntro() {
        setIntroLeaving(true)
        setTimeout(() => { setIntroGone(true); document.body.style.overflow = ''; ScrollTrigger.refresh() }, 500)
    }

    // Scroll progress + nav background.
    useEffect(() => {
        let queued = false
        function update() {
            const scrollable = document.documentElement.scrollHeight - window.innerHeight
            const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0
            if (progressRef.current) progressRef.current.style.width = `${Math.min(100, Math.max(0, pct))}%`
            setNavScrolled(heroRef.current ? heroRef.current.getBoundingClientRect().bottom < 72 : window.scrollY > 100)
            queued = false
        }
        function onScroll() { if (!queued) { queued = true; requestAnimationFrame(update) } }
        update()
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    // GSAP: hero entrance timeline + ScrollTrigger-driven reveals + parallax.
    // gsap.context() scopes every tween/trigger to this component so ctx.revert()
    // cleans all of it up on unmount — the pattern GSAP's own React guide calls for.
    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            if (reduceMotion) {
                gsap.set('.reveal', { opacity: 1, y: 0 })
                return
            }

            // Word-by-word clip reveal on h1
            // Stolen from: elegant-cologne-gsap → RevealText.tsx
            // Technique: each word wrapped in overflow:hidden span, child slides up from 115%
            const heroTl = gsap.timeline({ delay: 0.15 })
            heroTl
                .from('.landing-hero-kicker', { y: 16, opacity: 0, duration: .7, ease: 'power3.out' })
                .from('.hero-word-inner', {
                    yPercent: 115, duration: 1.1, stagger: .08, ease: 'power4.out',
                }, '-=.4')
                .from('.landing-hero-sub, .landing-hero-actions', { y: 18, opacity: 0, duration: .7, stagger: .08, ease: 'power3.out' }, '-=.5')
                .from('.landing-hero-scrolldown', { opacity: 0, duration: .6 }, '-=.3')

            gsap.to('.landing-hero-bg', {
                yPercent: 12,
                ease: 'none',
                scrollTrigger: { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: true },
            })

            gsap.utils.toArray('.reveal').forEach((el, i) => {
                const group = el.closest('.landing-cap-grid')
                gsap.to(el, {
                    opacity: 1, y: 0, duration: .85, ease: 'power3.out',
                    delay: group ? (i % 3) * .07 : 0,
                    scrollTrigger: { trigger: el, start: 'top 88%' },
                })
            })

        }, rootRef)

        return () => ctx.revert()
    }, [])

    // Custom cursor: dot + trailing ring + elastic bubble on hover
    // Stolen from: truus-elastic-cursor → CursorBubble.jsx
    // Upgraded: GSAP quickTo for dot/ring, elastic.out(1,0.4) bubble scale on interactive targets
    useEffect(() => {
        const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
        if (!hasFinePointer) return

        const dot = cursorDot.current
        const ring = cursorRing.current
        const label = cursorLabel.current
        const bubble = cursorBubble.current
        if (!dot || !ring) return

        // GSAP quickTo — smooth, frame-rate independent, no RAF loop needed
        const xDot = gsap.quickTo(dot, 'x', { duration: 0.15, ease: 'power3' })
        const yDot = gsap.quickTo(dot, 'y', { duration: 0.15, ease: 'power3' })
        const xRing = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' })
        const yRing = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' })
        let bubbleActive = false
        gsap.set([dot, ring], { opacity: 0, xPercent: -50, yPercent: -50 })
        if (bubble) gsap.set(bubble, { scale: 0, rotation: -30 })

        function onMove(e) {
            xDot(e.clientX); yDot(e.clientY)
            xRing(e.clientX); yRing(e.clientY)
            gsap.set([dot, ring], { opacity: 1 })
            if (bubble) {
                gsap.set(bubble, { x: e.clientX + 14, y: e.clientY - 44 })
            }
            if (label) label.style.transform = `translate(${e.clientX + 20}px,${e.clientY + 20}px)`
        }

        function onEnter(e) {
            ring.classList.add('is-active')
            const custom = e.currentTarget.dataset.cursor
            if (custom && label) { label.textContent = custom; label.style.opacity = '1' }
            // Elastic bubble — the truus signature move
            if (bubble && !bubbleActive) {
                bubbleActive = true
                bubble.textContent = custom || 'click'
                gsap.killTweensOf(bubble, 'opacity,scale,rotation')
                gsap.to(bubble, { opacity: 1, scale: 1, rotation: 0, duration: 1.7, delay: 0.08, ease: 'elastic.out(1, 0.4)' })
            }
        }
        function onLeave() {
            ring.classList.remove('is-active')
            if (label) label.style.opacity = '0'
            if (bubble && bubbleActive) {
                bubbleActive = false
                gsap.killTweensOf(bubble, 'opacity,scale,rotation')
                gsap.to(bubble, { opacity: 0, scale: 0, rotation: -30, duration: 0.3, ease: 'sine.inOut' })
            }
        }

        window.addEventListener('pointermove', onMove, { passive: true })
        const targets = Array.from(document.querySelectorAll('.landing-page a, .landing-page button, .landing-page [data-cursor]'))
        targets.forEach((el) => { el.addEventListener('pointerenter', onEnter); el.addEventListener('pointerleave', onLeave) })

        return () => {
            window.removeEventListener('pointermove', onMove)
            targets.forEach((el) => { el.removeEventListener('pointerenter', onEnter); el.removeEventListener('pointerleave', onLeave) })
        }
    }, [])

    // Magnetic buttons.
    useEffect(() => {
        const magnets = Array.from(document.querySelectorAll('.landing-page [data-magnetic]'))
        function onMove(e) {
            const rect = e.currentTarget.getBoundingClientRect()
            const dx = (e.clientX - rect.left - rect.width / 2) * 0.12
            const dy = (e.clientY - rect.top - rect.height / 2) * 0.18
            e.currentTarget.style.transform = `translate(${dx}px,${dy}px)`
        }
        function onLeave(e) { e.currentTarget.style.transform = '' }
        magnets.forEach((el) => { el.addEventListener('pointermove', onMove); el.addEventListener('pointerleave', onLeave) })
        return () => magnets.forEach((el) => { el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave) })
    }, [])

    // Soft piano bed — opt-in only, loops at 30% volume.
    useEffect(() => {
        const audio = audioRef.current?.el || new Audio(pianoAmbient)
        audio.loop = true
        audio.preload = 'auto'
        audio.volume = 0.3
        audioRef.current = { el: audio }

        if (!soundOn) {
            audio.pause()
            return undefined
        }

        const play = audio.play()
        if (play?.catch) play.catch(() => { /* autoplay blocked until next click */ })

        return () => {
            audio.pause()
        }
    }, [soundOn])

    // Easter eggs: press I to shift the visual field, triple-click the hero title, Konami code.
    useEffect(() => {
        console.log('%cIMAGINE THAT %c/ visual creation platform', 'font-family:Impact,sans-serif;font-size:20px;color:#D40000;', 'font-size:11px;color:#6B6B6B;')
        console.log('%cLooking under the hood? Press ↑↑↓↓←→←→BA for a surprise.', 'font-size:11px;color:#0B0B0B;')

        const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
        let progress = 0
        function spawnBurst() {
            if (reduceMotion) { showToast('Konami unlocked. Thinking bigger.'); return }
            const burst = document.createElement('div')
            burst.className = 'shard-burst'
            for (let i = 0; i < 16; i += 1) {
                const shard = document.createElement('span')
                const size = 16 + Math.random() * 42
                shard.style.setProperty('--x', `${Math.random() * 100}vw`)
                shard.style.setProperty('--delay', `${Math.random() * 0.4}s`)
                shard.style.setProperty('--duration', `${2 + Math.random() * 1.3}s`)
                shard.style.setProperty('--rotate', `${(Math.random() - 0.5) * 500}deg`)
                shard.style.width = `${size}px`
                shard.style.height = `${size * 1.3}px`
                burst.appendChild(shard)
            }
            document.body.appendChild(burst)
            showToast('Konami unlocked. Thinking bigger.')
            setTimeout(() => burst.remove(), 3800)
        }
        function onKeydown(e) {
            const tag = document.activeElement?.tagName
            if (['INPUT', 'TEXTAREA'].includes(tag)) return
            if (e.key.toLowerCase() === 'i') {
                setInverted((v) => { showToast(!v ? 'Visual field shifted.' : 'Original visual field restored.'); return !v })
            }
            const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
            if (key === seq[progress]) {
                progress += 1
                if (progress === seq.length) { progress = 0; spawnBurst() }
            } else progress = key === seq[0] ? 1 : 0
        }
        window.addEventListener('keydown', onKeydown)
        return () => window.removeEventListener('keydown', onKeydown)
    }, [])

    let titleClicks = 0
    function onTitleClick() {
        titleClicks += 1
        setTimeout(() => { titleClicks = 0 }, 650)
        if (titleClicks >= 3) {
            titleClicks = 0
            heroTitleRef.current?.classList.add('title-glitch')
            setTimeout(() => heroTitleRef.current?.classList.remove('title-glitch'), 650)
        }
    }

    const rootClassName = [
        'landing-page',
        theme === 'light' ? 'theme-light' : '',
        inverted ? 'is-inverted' : '',
    ].filter(Boolean).join(' ')

    return (
        <div id="top" className={rootClassName} ref={rootRef} style={inverted ? { filter: 'hue-rotate(150deg) saturate(.9)' } : undefined}>
            {!introGone && (
                <div className={`landing-intro${introLeaving ? ' is-leaving' : ''}`} aria-hidden="true">
                    <div className="landing-intro-top"><span>INDEPENDENT VISUAL SYSTEMS</span><span>EST. 2026 / INDIA</span></div>
                    <div className="landing-intro-center">
                        <div className="landing-intro-word">IMAGINE<br /><i style={{ fontStyle: 'normal' }}>THAT.</i></div>
                        <p>YOUR IDEA IS THE INPUT.</p>
                    </div>
                    <div className="landing-intro-bottom">
                        <span>LOADING THE POSSIBLE</span>
                        <div className="landing-intro-track"><span style={{ width: introLeaving ? '100%' : '0%', transition: 'width 1.3s linear' }} /></div>
                        <button className="landing-intro-skip" type="button" onClick={skipIntro}>SKIP INTRO ↗</button>
                    </div>
                </div>
            )}

            <div className="scroll-progress"><span ref={progressRef} /></div>
            <div className="cursor-dot" ref={cursorDot} />
            <div className="cursor-ring" ref={cursorRing} />
            <div className="cursor-label" ref={cursorLabel} />
            {/* Elastic bubble — Stolen from: truus-elastic-cursor → CursorBubble.jsx */}
            <div className="cursor-bubble" ref={cursorBubble} aria-hidden="true">click</div>

            <header className={`landing-nav${navScrolled ? ' is-scrolled' : ''}`}>
                <button className="landing-nav-brand" onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })} style={{ background: 'none', border: 0, cursor: 'pointer' }}>
                    <img src={logo} alt="" />
                    <span>IMAGINE THAT</span>
                </button>
                <nav className="landing-nav-links">
                    <button onClick={() => scrollToId('approach')}>Approach</button>
                    <button onClick={() => scrollToId('process')}>Process</button>
                    <button onClick={() => scrollToId('capabilities')}>Capabilities</button>
                    <button onClick={() => scrollToId('studio')}>Studio</button>
                </nav>
                <div className="landing-nav-actions">
                    <button className={`landing-icon-btn${soundOn ? ' is-on' : ''}`} onClick={() => setSoundOn((v) => !v)} aria-label={soundOn ? 'Mute piano' : 'Play piano'} title={soundOn ? 'Mute piano' : 'Play piano · 30%'}>
                        {soundOn ? '♪' : '♪̸'}
                    </button>
                    <button className="landing-icon-btn" onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))} aria-label="Toggle theme" title="Toggle light / dark">
                        {theme === 'light' ? '☾' : '☀'}
                    </button>
                    {token ? (
                        <button className="landing-solid-btn" data-magnetic onClick={() => navigate('/home')}><span>Go to workspace</span><b>↗</b></button>
                    ) : (
                        <>
                            <button className="landing-ghost-btn" onClick={() => navigate('/login')}>Sign in</button>
                            <button className="landing-solid-btn" data-magnetic onClick={() => navigate('/register')}><span>Start creating</span><b>↗</b></button>
                        </>
                    )}
                </div>
            </header>

            <section className="landing-hero" ref={heroRef}>
                <div className="landing-hero-bg" aria-hidden="true" />
                <p className="landing-hero-kicker"><span /> AI VISUAL CREATION PLATFORM</p>
                {/* Word-clip reveal — Stolen from: elegant-cologne-gsap → RevealText.tsx */}
                <h1 ref={heroTitleRef} onClick={onTitleClick}>
                    <span className="hero-word-wrap"><span className="hero-word-inner">IMAGINE</span></span>
                    <span className="hero-word-wrap line-2"><span className="hero-word-inner">THAT.</span></span>
                </h1>
                <p className="landing-hero-sub">From a single jewellery product photograph to a world of campaign-ready visuals. Your creative direction, accelerated by AI.</p>
                <div className="landing-hero-actions">
                    <button className="landing-solid-btn" data-magnetic onClick={() => navigate('/register')}><span>Start creating</span><b>↗</b></button>
                    <button className="landing-ghost-btn" onClick={() => navigate('/login')}>Sign in</button>
                </div>
                <button className="landing-hero-scrolldown" onClick={() => scrollToId('approach')} data-cursor="EXPLORE">SCROLL TO EXPLORE <b>↓</b></button>
            </section>

            {/* Sections 01 → footer from IMAGINE_THAT_Content_Sections_Only.html */}
            <LandingContent theme={theme} />

            <div className={`landing-toast${toastMsg ? ' show' : ''}`} role="status" aria-live="polite">{toastMsg}</div>

            <div className={`landing-secret${secretOpen ? ' open' : ''}`} aria-hidden={!secretOpen}>
                <button className="landing-secret-close" onClick={() => setSecretOpen(false)} aria-label="Close">×</button>
                <span>YOU FOUND THE EXTRA FRAME.</span>
                <strong>THINK BIGGER.<br />MAKE IT REAL.</strong>
                <p>A little surprise for the ones who look closer.</p>
                <small>IMAGINE THAT® / SECRET 001</small>
            </div>
        </div>
    )
}

export default Landing
