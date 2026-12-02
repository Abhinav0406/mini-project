import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import axios from 'axios'
import gsap from 'gsap'
import { API, authHeaders } from '../lib/api'

function BrandKit() {
    const [assets, setAssets] = useState([])
    const [name, setName] = useState("")
    const [loading, setLoading] = useState(true)
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState("")
    const [preview, setPreview] = useState(null)
    const [file, setFile] = useState(null)
    const fileRef = useRef()
    const rootRef = useRef(null)

    useEffect(() => {
        fetchAssets()
    }, [])

    // GSAP: header + upload panel entrance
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

    // Animate asset tiles in after load
    useEffect(() => {
        if (loading) return
        gsap.from('.design-tile', {
            y: 24, opacity: 0, duration: 0.5, ease: 'power3.out',
            stagger: 0.06, delay: 0.05, clearProps: 'all',
        })
    }, [loading])

    async function fetchAssets() {
        setLoading(true)
        setError("")
        try {
            const res = await axios.get(`${API}/api/brand`, { headers: authHeaders() })
            setAssets(res.data.assets || [])
        }
        catch (err) {
            console.log(err)
            setError(err.response?.data?.mes || "Could not load brand kit. Run db/migrate.sql if needed.")
        }
        setLoading(false)
    }

    function handleFile(e) {
        const f = e.target.files[0]
        if (!f) return
        setFile(f)
        setPreview(URL.createObjectURL(f))
        if (!name) setName(f.name.replace(/\.[^.]+$/, ''))
    }

    async function handleUpload() {
        if (!file) {
            alert("choose a logo or asset first")
            return
        }
        setUploading(true)
        setError("")
        try {
            const formData = new FormData()
            formData.append('image', file)
            const uploadRes = await axios.post(`${API}/api/upload`, formData, {
                headers: { ...authHeaders(), 'Content-Type': 'multipart/form-data' }
            })

            const res = await axios.post(`${API}/api/brand`, {
                name: name.trim() || 'Logo',
                url: uploadRes.data.url,
                asset_type: 'logo'
            }, { headers: authHeaders() })

            setAssets([res.data.asset, ...assets])
            setFile(null)
            setPreview(null)
            setName("")
            if (fileRef.current) fileRef.current.value = ''
        }
        catch (err) {
            console.log(err)
            setError(err.response?.data?.mes || "upload failed")
        }
        setUploading(false)
    }

    async function handleDelete(id) {
        if (!confirm("Delete this asset?")) return
        try {
            await axios.delete(`${API}/api/brand/${id}`, { headers: authHeaders() })
            setAssets(assets.filter(a => a.id !== id))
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
                    <h1>BRAND KIT</h1>
                    <p>Logos and brand assets for your generations</p>
                </div>
            </div>

            <div className="panel-card">
                <h3>Upload asset</h3>
                {error && <div className="error-msg">{error}</div>}

                <div
                    className="dropzone"
                    onClick={() => fileRef.current.click()}
                >
                    {preview ? (
                        <img src={preview} alt="preview" />
                    ) : (
                        <>
                            <div className="dropzone-icon">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                    <path d="M12 16V4m0 0 4 4m-4-4L8 8" />
                                    <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
                                </svg>
                            </div>
                            <p>Upload logo or brand asset</p>
                            <p className="hint">PNG, JPG, WEBP</p>
                        </>
                    )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFile} />

                <div className="form-row">
                    <div className="form-group" style={{ flex: 1 }}>
                        <label>Asset name</label>
                        <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Primary logo"
                        />
                    </div>
                    <button className="btn-primary" onClick={handleUpload} disabled={uploading}>
                        {uploading ? 'Uploading...' : 'Save to brand kit'}
                    </button>
                </div>
            </div>

            {loading && <div className="loading-line">Loading assets...</div>}

            {!loading && assets.length === 0 && (
                <div className="empty-state">
                    <div className="empty-mark">BK</div>
                    <h3>No brand assets yet</h3>
                    <p>Upload logos to keep them ready for Create</p>
                </div>
            )}

            <div className="design-grid">
                {assets.map(asset => (
                    <article key={asset.id} className="design-tile">
                        <img src={asset.url} alt={asset.name} />
                        <div className="design-tile-body">
                            <p className="prompt">{asset.name}</p>
                            <div className="design-meta">
                                <span className="chip">{asset.asset_type}</span>
                            </div>
                            <div className="design-actions">
                                <button className="btn-danger" onClick={() => handleDelete(asset.id)}>
                                    Delete
                                </button>
                            </div>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    )
}

export default BrandKit
