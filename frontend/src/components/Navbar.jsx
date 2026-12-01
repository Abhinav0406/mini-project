import { useNavigate } from 'react-router-dom'

function Navbar() {
    const navigate = useNavigate()
    const user = JSON.parse(localStorage.getItem('user') || '{}')

    function handleLogout() {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login')
    }

    return (
        <nav style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 0',
            borderBottom: '1px solid #2a2a2a',
            marginBottom: '32px'
        }}>
            <span
                onClick={() => navigate('/')}
                style={{ fontSize: '20px', fontWeight: '700', cursor: 'pointer', color: '#6c63ff' }}
            >
                ImageGen
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span style={{ fontSize: '14px', color: '#888' }}>
                    {user.username || ''}
                </span>
                <button
                    onClick={() => navigate('/generate')}
                    style={{
                        padding: '8px 16px',
                        background: '#6c63ff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: '600'
                    }}
                >
                    + Generate
                </button>
                <button
                    onClick={handleLogout}
                    style={{
                        padding: '8px 16px',
                        background: 'transparent',
                        color: '#888',
                        border: '1px solid #333',
                        borderRadius: '8px',
                        fontSize: '13px'
                    }}
                >
                    Logout
                </button>
            </div>
        </nav>
    )
}

export default Navbar
