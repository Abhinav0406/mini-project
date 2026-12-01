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
            <div className="auth-box">
                <h1>Create account</h1>
                <p>Start generating images with AI</p>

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

                <button className="btn-primary" onClick={handleRegister} disabled={loading}>
                    {loading ? "creating account..." : "Register"}
                </button>

                <div className="auth-link">
                    Already have an account? <a onClick={() => navigate('/login')}>Login</a>
                </div>
            </div>
        </div>
    )
}

export default Register
