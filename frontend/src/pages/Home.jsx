import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import JSZip from 'jszip'
import gsap from 'gsap'
import { API, authHeaders } from '../lib/api'

function Home() {
    const [designs, setDesigns] = useState([])
    const [projects, setProjects] = useState([])
    const [loading, setLoading] = useState(true)
    const [selected, setSelected] = useState([])
    const [compareDesign, setCompareDesign] = useState(null)
    const [busy, setBusy] = useState(false)
    const navigate = useNavigate()
    const rootRef = useRef(null)

    useEffect(() => {
        fetchAll()
    }, [])

    // GSAP: staggered entrance for workspace-header + stat cards
    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from('.workspace-header', {
                y: 20, opacity: 0, duration: 0.6, ease: 'power3.out', delay: 0.05,
            })
            gsap.from('.stat-card', {
                y: 24, opacity: 0, duration: 0.55, ease: 'power3.out',
                stagger: 0.07, delay: 0.15,
            })
        }, rootRef)
        return () => ctx.revert()
    }, [])

    async function fetchAll() {
        setLoading(true)
        try {
            const headers = authHeaders()
            const [designRes, projectRes] = await Promise.all([
                axios.get(`${API}/api/designs`, { headers }),
                axios.get(`${API}/api/projects`, { headers }).catch(() => ({ data: { projects: [] } }))
            ])
            setDesigns(designRes.data.designs || [])
            setProjects(projectRes.data.projects || [])
        }
        catch (err) {
            console.log(err)
        }
        setLoading(false)
    }

    // Animate design tiles in after data loads
    useEffect(() => {
        if (loading) return
        gsap.from('.design-tile', {
            y: 28, opacity: 0, duration: 0.5, ease: 'power3.out',
            stagger: 0.05, delay: 0.1,
            clearProps: 'all',
        })
        gsap.from('.section-head', {
            y: 16, opacity: 0, duration: 0.45, ease: 'power3.out', delay: 0.05,
        })
    }, [loading])

    const completed = designs.filter(d => d.status === 'completed')
    const processing = designs.filter(d => d.status === 'processing')
    const failed = designs.filter(d => d.status === 'failed')
    const recent = designs.slice(0, 8)

    function toggleSelect(id) {
        setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
    }

    function toggleSelectAll() {
        const ids = completed.map(d => d.id)
        if (selected.length === ids.length) setSelected([])
        else setSelected(ids)
    }

    async function handleDelete(id) {
        if (!confirm("Delete this design?")) return
        try {
            await axios.delete(`${API}/api/designs/${id}`, { headers: authHeaders() })
            setDesigns(designs.filter(d => d.id !== id))
            setSelected(selected.filter(x => x !== id))
        }
        catch (err) {
            console.log(err)
        }
    }

    async function handleBulkDelete() {
        if (!selected.length) return
        if (!confirm(`Delete ${selected.length} designs?`)) return
        setBusy(true)
        try {
            await axios.post(`${API}/api/designs/bulk-delete`, { ids: selected }, { headers: authHeaders() })
            setDesigns(designs.filter(d => !selected.includes(d.id)))
            setSelected([])
        }
        catch (err) {
            console.log(err)
            alert(err.response?.data?.mes || "bulk delete failed")
        }
        setBusy(false)
    }

    function handleDownload(url, id) {
        const a = document.createElement('a')
        a.href = url
        a.download = `imagine-that-${id}.png`
        a.target = '_blank'
        a.click()
    }

    async function handleBulkDownload() {
        const items = designs.filter(d => selected.includes(d.id) && d.output_url)
        if (!items.length) return
        setBusy(true)
        try {
            const zip = new JSZip()
            for (const item of items) {
                const res = await fetch(item.output_url)
                const blob = await res.blob()
                zip.file(`imagine-that-${item.id}.png`, blob)
            }
            const content = await zip.generateAsync({ type: 'blob' })
            const url = URL.createObjectURL(content)
            const a = document.createElement('a')
            a.href = url
            a.download = 'imagine-that-designs.zip'
            a.click()
            URL.revokeObjectURL(url)
        }
        catch (err) {
            console.log(err)
            alert("bulk download failed — try individual downloads if CORS blocks zip")
        }
        setBusy(false)
    }

    async function assignToProject(designId, projectId) {
        try {
            await axios.put(`${API}/api/designs/${designId}/project`, {
                project_id: projectId || null
            }, { headers: authHeaders() })
            setDesigns(designs.map(d => d.id === designId ? { ...d, project_id: projectId || null } : d))
        }
        catch (err) {
            console.log(err)
            alert(err.response?.data?.mes || "could not assign project")
        }
    }

    function statusChip(status) {
        if (status === 'completed') return 'chip ok'
        if (status === 'failed') return 'chip bad'
        return 'chip wait'
    }

    return (
        <div ref={rootRef}>
            <div className="workspace-header">
                <div>
                    <h1>HOME</h1>
                    <p>Overview and recent activity</p>
                </div>
                <button className="btn-primary" onClick={() => navigate('/generate')}>
                    + New generation
                </button>
            </div>

            <div className="stat-row">
                <div className="stat-card">
                    <span>Total</span>
                    <strong>{designs.length}</strong>
                </div>
                <div className="stat-card">
                    <span>Completed</span>
                    <strong>{completed.length}</strong>
                </div>
                <div className="stat-card">
                    <span>Processing</span>
                    <strong>{processing.length}</strong>
                </div>
                <div className="stat-card">
                    <span>Failed</span>
                    <strong>{failed.length}</strong>
                </div>
                <div className="stat-card">
                    <span>Projects</span>
                    <strong>{projects.length}</strong>
                </div>
            </div>

            {selected.length > 0 && (
                <div className="bulk-bar">
                    <span>{selected.length} selected</span>
                    <button className="btn-secondary" disabled={busy} onClick={handleBulkDownload}>
                        Bulk download
                    </button>
                    <button className="btn-danger" disabled={busy} onClick={handleBulkDelete}>
                        Delete selected
                    </button>
                    <button className="btn-ghost" onClick={() => setSelected([])}>Clear</button>
                </div>
            )}

            {loading && <div className="loading-line">Loading activity...</div>}

            {!loading && designs.length === 0 && (
                <div className="empty-state">
                    <div className="empty-mark">iT</div>
                    <h3>No activity yet</h3>
                    <p>Generate your first image to fill this workspace</p>
                    <button className="btn-primary" onClick={() => navigate('/generate')}>
                        Start generating
                    </button>
                </div>
            )}

            {!loading && designs.length > 0 && (
                <>
                    <div className="section-head">
                        <h2>Recent activity</h2>
                        {completed.length > 0 && (
                            <button className="btn-ghost" onClick={toggleSelectAll}>
                                {selected.length === completed.length ? 'Deselect all' : 'Select completed'}
                            </button>
                        )}
                    </div>

                    <div className="design-grid">
                        {recent.map(design => (
                            <article key={design.id} className={`design-tile${selected.includes(design.id) ? ' selected' : ''}`}>
                                <div className="design-tile-top">
                                    {design.status === 'completed' && (
                                        <label className="select-box" onClick={(e) => e.stopPropagation()}>
                                            <input
                                                type="checkbox"
                                                checked={selected.includes(design.id)}
                                                onChange={() => toggleSelect(design.id)}
                                            />
                                        </label>
                                    )}
                                    {design.output_url ? (
                                        <img src={design.output_url} alt="generated" />
                                    ) : (
                                        <div className={`design-tile-placeholder${design.status === 'failed' ? ' failed' : ''}`}>
                                            {design.status === 'processing' && 'Generating...'}
                                            {design.status === 'failed' && (design.error_message || 'Failed')}
                                        </div>
                                    )}
                                </div>

                                <div className="design-tile-body">
                                    <p className="prompt">{design.prompt}</p>

                                    <div className="design-meta">
                                        <span className="chip">{design.ai_model}</span>
                                        {design.generation_mode && (
                                            <span className="chip">{design.generation_mode}</span>
                                        )}
                                        <span className={statusChip(design.status)}>{design.status}</span>
                                    </div>

                                    {projects.length > 0 && (
                                        <select
                                            className="mini-select"
                                            value={design.project_id || ''}
                                            onChange={(e) => assignToProject(design.id, e.target.value)}
                                        >
                                            <option value="">No project</option>
                                            {projects.map(p => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                        </select>
                                    )}

                                    <div className="design-actions">
                                        {design.output_url && (
                                            <button
                                                className="btn-primary"
                                                onClick={() => handleDownload(design.output_url, design.id)}
                                            >
                                                Download
                                            </button>
                                        )}
                                        {design.output_url && design.input_image_url && (
                                            <button className="btn-secondary" onClick={() => setCompareDesign(design)}>
                                                Compare
                                            </button>
                                        )}
                                        <button
                                            className="btn-secondary"
                                            onClick={() => navigate('/generate', { state: { regenerate: design } })}
                                        >
                                            Regen
                                        </button>
                                        <button className="btn-danger" onClick={() => handleDelete(design.id)}>
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </>
            )}

            {compareDesign && (
                <div className="modal-backdrop" onClick={() => setCompareDesign(null)}>
                    <div className="modal-panel compare-panel" onClick={(e) => e.stopPropagation()}>
                        <div className="section-head">
                            <h2>Compare</h2>
                            <button className="btn-ghost" onClick={() => setCompareDesign(null)}>Close</button>
                        </div>
                        <div className="compare-grid">
                            <div>
                                <p className="field-label">Original</p>
                                <img src={compareDesign.input_image_url} alt="original" />
                            </div>
                            <div>
                                <p className="field-label">Generated</p>
                                <img src={compareDesign.output_url} alt="generated" />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Home
