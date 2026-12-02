import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import '../App.css'

const API = 'http://localhost:3000'

function Login() {
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    async function handleLogin() {
        setError("")
        setLoading(true)
        try {
            const res = await axios.post(`${API}/api/auth/login`, { username, password })
            localStorage.setItem('token', res.data.token)
            localStorage.setItem('user', JSON.stringify(res.data.user))
            navigate('/home')
        }
        catch (err) {
            console.log(err)
            setError(err.response?.data?.mes || "login failed")
        }
        setLoading(false)
    }

    return (
        <div className="auth-page">
            <div className="auth-visual">
                <div className="auth-brand">IMAGINE <span>THAT</span></div>
                <div className="auth-visual-copy">
                    <h2>CREATE VISUALS THAT <em>SELL</em></h2>
                    <p>AI visual creation for jewelry brands — fast, brand-ready, and built for production.</p>
                </div>
            </div>

            <div className="auth-panel">
                <div className="auth-box">
                    <div className="eyebrow">Welcome back</div>
                    <h1>SIGN IN</h1>
                    <p>Access your Imagine That workspace</p>

                    {error && <div className="error-msg">{error}</div>}

                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            placeholder="enter username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            placeholder="enter password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                        />
                    </div>

                    <button className="btn-primary full" onClick={handleLogin} disabled={loading}>
                        {loading ? "Signing in..." : "Sign in"}
                    </button>

                    <div className="auth-link">
                        Don't have an account? <a onClick={() => navigate('/register')}>Register</a>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login
