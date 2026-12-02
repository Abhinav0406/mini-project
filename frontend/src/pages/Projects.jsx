import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import axios from 'axios'
import gsap from 'gsap'
import { API, authHeaders } from '../lib/api'

function Projects() {
    const [projects, setProjects] = useState([])
    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [saving, setSaving] = useState(false)
    const rootRef = useRef(null)

    useEffect(() => {
        fetchProjects()
    }, [])

    // GSAP: header + create panel entrance
    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from('.workspace-header', {
                y: 20, opacity: 0, duration: 0.6, ease: 'power3.out', delay: 0.05,
            })
            gsap.from('.panel-card', {
                y: 26, opacity: 0, duration: 0.6, ease: 'power3.out', delay: 0.15,
            })
        }, rootRef)
        return () => ctx.revert()
    }, [])

    // Animate list rows in after data loads
    useEffect(() => {
        if (loading) return
        gsap.from('.list-row', {
            y: 20, opacity: 0, duration: 0.45, ease: 'power3.out',
            stagger: 0.06, delay: 0.05, clearProps: 'all',
        })
    }, [loading])

    async function fetchProjects() {
        setLoading(true)
        setError("")
        try {
            const res = await axios.get(`${API}/api/projects`, { headers: authHeaders() })
            setProjects(res.data.projects || [])
        }
        catch (err) {
            console.log(err)
            setError(err.response?.data?.mes || "Could not load projects. Run db/migrate.sql in Supabase if tables are missing.")
        }
        setLoading(false)
    }

    async function handleCreate() {
        if (!name.trim()) return
        setSaving(true)
        setError("")
        try {
            const res = await axios.post(`${API}/api/projects`, {
                name: name.trim(),
                description: description.trim()
            }, { headers: authHeaders() })
            setProjects([res.data.project, ...projects])
            setName("")
            setDescription("")
        }
        catch (err) {
            console.log(err)
            setError(err.response?.data?.mes || "create failed")
        }
        setSaving(false)
    }

    async function handleDelete(id) {
        if (!confirm("Delete this project?")) return
        try {
            await axios.delete(`${API}/api/projects/${id}`, { headers: authHeaders() })
            setProjects(projects.filter(p => p.id !== id))
        }
        catch (err) {
            console.log(err)
            alert(err.response?.data?.mes || "delete failed")
        }
    }

    return (
        <div ref={rootRef}>
            <div className="workspace-header">
                <div>
                    <h1>PROJECTS</h1>
                    <p>Group generations into saved projects</p>
                </div>
            </div>

            <div className="panel-card">
                <h3>Create project</h3>
                {error && <div className="error-msg">{error}</div>}
                <div className="form-row">
                    <div className="form-group" style={{ flex: 1 }}>
                        <label>Name</label>
                        <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Campaign spring lookbook"
                        />
                    </div>
                    <div className="form-group" style={{ flex: 2 }}>
                        <label>Description</label>
                        <input
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="optional"
                        />
                    </div>
                    <button className="btn-primary" onClick={handleCreate} disabled={saving}>
                        {saving ? 'Saving...' : 'Create'}
                    </button>
                </div>
            </div>

            {loading && <div className="loading-line">Loading projects...</div>}

            {!loading && projects.length === 0 && (
                <div className="empty-state">
                    <div className="empty-mark">P</div>
                    <h3>No projects yet</h3>
                    <p>Create a project, then assign designs from Home</p>
                </div>
            )}

            <div className="list-stack">
                {projects.map(project => (
                    <div key={project.id} className="list-row">
                        <div>
                            <strong>{project.name}</strong>
                            <p>{project.description || 'No description'}</p>
                        </div>
                        <button className="btn-danger" onClick={() => handleDelete(project.id)}>
                            Delete
                        </button>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Projects
