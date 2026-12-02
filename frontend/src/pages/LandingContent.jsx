/**
 * Content sections 01 → footer from IMAGINE_THAT_Content_Sections_Only.html
 * Splash, navbar, and hero remain in Landing.jsx.
 * Theme: data-theme="light|dark" on this root drives LandingContent.css palettes.
 */
import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import sectionsHtml from './landing-content/sections.html?raw'
import { initLandingContent } from './landing-content/initLandingContent'
import './landing-content/LandingContent.css'

function LandingContent({ theme = 'dark' }) {
    const rootRef = useRef(null)
    const navigate = useNavigate()
    const themeValue = theme === 'light' ? 'light' : 'dark'

    // Mount HTML once + wire interactions once
    useEffect(() => {
        const root = rootRef.current
        if (!root) return undefined
        root.dataset.theme = themeValue
        const cleanup = initLandingContent(root, {
            onGenerate: () => navigate('/register'),
        })
        return cleanup
        // eslint-disable-next-line react-hooks/exhaustive-deps -- init once on mount
    }, [navigate])

    // Sync light/dark without remounting sections
    useEffect(() => {
        const root = rootRef.current
        if (!root) return
        root.dataset.theme = themeValue
    }, [themeValue])

    return (
        <div
            className="landing-content-v7"
            ref={rootRef}
            data-theme={themeValue}
            dangerouslySetInnerHTML={{ __html: sectionsHtml }}
        />
    )
}

export default LandingContent
