import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import axios from 'axios'
import gsap from 'gsap'
import { API, authHeaders } from '../lib/api'

function Settings() {
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [currentPassword, setCurrentPassword] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [message, setMessage] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const rootRef = useRef(null)

    useEffect(() => {
        loadProfile()
    }, [])

    async function loadProfile() {
        setLoading(true)
        try {
            const res = await axios.get(`${API}/api/auth/me`, { headers: authHeaders() })
            setUsername(res.data.user.username || "")
            setEmail(res.data.user.email || "")
        }
        catch (err) {
            console.log(err)
            const local = JSON.parse(localStorage.getItem('user') || '{}')
            setUsername(local.username || "")
            setEmail(local.email || "")
        }
        setLoading(false)
    }

    async function handleSaveProfile() {
        setSaving(true)
        setError("")
        setMessage("")
        try {
            const res = await axios.put(`${API}/api/auth/profile`, {
                username,
                email
            }, { headers: authHeaders() })
            localStorage.setItem('user', JSON.stringify(res.data.user))
            setMessage("Profile updated")
        }
        catch (err) {
            console.log(err)
            setError(err.response?.data?.mes || "profile update failed")
        }
        setSaving(false)
    }

    async function handleChangePassword() {
        setSaving(true)
        setError("")
        setMessage("")
        try {
            await axios.put(`${API}/api/auth/password`, {
                currentPassword,
                newPassword
            }, { headers: authHeaders() })
            setCurrentPassword("")
            setNewPassword("")
            setMessage("Password updated")
        }
        catch (err) {
            console.log(err)
            setError(err.response?.data?.mes || "password update failed")
        }
        setSaving(false)
    }

    // GSAP: staggered panel entrance (runs after loading resolves)
    useLayoutEffect(() => {
        if (loading) return
        const ctx = gsap.context(() => {
            gsap.from('.workspace-header', {
                y: 20, opacity: 0, duration: 0.55, ease: 'power3.out', delay: 0.05,
            })
            gsap.from('.panel-card', {
                y: 28, opacity: 0, duration: 0.6, ease: 'power3.out',
                stagger: 0.1, delay: 0.15,
            })
        }, rootRef)
        return () => ctx.revert()
    }, [loading])

    if (loading) return <div className="loading-line">Loading settings...</div>

    return (
        <div ref={rootRef}>
            <div className="workspace-header">
                <div>
                    <h1>SETTINGS</h1>
                    <p>Account and preferences</p>
                </div>
            </div>

            {error && <div className="error-msg">{error}</div>}
            {message && <div className="success-msg">{message}</div>}

            <div className="panel-card">
                <h3>Profile</h3>
                <div className="form-group">
                    <label>Username</label>
                    <input value={username} onChange={(e) => setUsername(e.target.value)} />
                </div>
                <div className="form-group">
                    <label>Email</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <button className="btn-primary" onClick={handleSaveProfile} disabled={saving}>
                    Save profile
                </button>
            </div>

            <div className="panel-card">
                <h3>Password</h3>
                <div className="form-group">
                    <label>Current password</label>
                    <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label>New password</label>
                    <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                    />
                </div>
                <button className="btn-primary" onClick={handleChangePassword} disabled={saving}>
                    Update password
                </button>
            </div>
        </div>
    )
}

export default Settings
