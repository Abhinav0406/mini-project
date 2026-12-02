import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import '../App.css'

const API = 'http://localhost:3000'

function Register() {
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    async function handleRegister() {
        setError("")
        setLoading(true)
        try {
            await axios.post(`${API}/api/auth/register`, { username, email, password })
            navigate('/login')
        }
        catch (err) {
            console.log(err)
            setError(err.response?.data?.mes || "registration failed")
        }
        setLoading(false)
    }

    return (
        <div className="auth-page">
            <div className="auth-visual">
                <div className="auth-brand">IMAGINE <span>THAT</span></div>
                <div className="auth-visual-copy">
                    <h2>FROM IDEA TO <em>IMAGE</em></h2>
                    <p>Generate brand-ready jewelry visuals in a few clicks — then scale to bulk.</p>
                </div>
            </div>

            <div className="auth-panel">
                <div className="auth-box">
                    <div className="eyebrow">Get started</div>
                    <h1>CREATE ACCOUNT</h1>
                    <p>Set up your Imagine That workspace</p>

                    {error && <div className="error-msg">{error}</div>}

                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            placeholder="choose a username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            placeholder="enter email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            placeholder="choose a password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleRegister()}
                        />
                    </div>

                    <button className="btn-primary full" onClick={handleRegister} disabled={loading}>
                        {loading ? "Creating account..." : "Create account"}
                    </button>

                    <div className="auth-link">
                        Already have an account? <a onClick={() => navigate('/login')}>Sign in</a>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Register
