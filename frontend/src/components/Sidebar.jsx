import { useLocation, useNavigate } from 'react-router-dom'
import logo from '../assets/imagine-that-logo.png'

function IconHome() {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
        </svg>
    )
}

function IconCreate() {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 5v14M5 12h14" />
        </svg>
    )
}

function IconProjects() {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M4 8h16v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8Z" />
            <path d="M8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
    )
}

function IconBrand() {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="4" y="4" width="16" height="16" rx="3" />
            <path d="M8 14l2.5-3 2 2.5L15.5 10 16 14" />
        </svg>
    )
}

function IconSettings() {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10 1.4 1.4m0-12.8-1.4 1.4m-10 10-1.4 1.4" />
        </svg>
    )
}

function Sidebar() {
    const navigate = useNavigate()
    const location = useLocation()
    const user = JSON.parse(localStorage.getItem('user') || '{}')

    function handleLogout() {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login')
    }

    const links = [
        { path: '/home', label: 'Home', icon: <IconHome /> },
        { path: '/generate', label: 'Create', icon: <IconCreate /> },
        { path: '/projects', label: 'Projects', icon: <IconProjects /> },
        { path: '/brand-kit', label: 'Brand Kit', icon: <IconBrand /> },
        { path: '/settings', label: 'Settings', icon: <IconSettings /> },
    ]

    return (
        <aside className="sidebar">
            <div className="sidebar-brand" onClick={() => navigate('/home')}>
                <img className="sidebar-logo" src={logo} alt="Imagine That" />
                <div className="sidebar-wordmark">
                    <span>IMAGINE</span>
                    <span>THAT</span>
                </div>
            </div>

            <nav className="sidebar-nav">
                {links.map((link) => (
                    <button
                        key={link.path}
                        className={`sidebar-link${location.pathname === link.path ? ' active' : ''}`}
                        onClick={() => navigate(link.path)}
                    >
                        {link.icon}
                        <span className="label">{link.label}</span>
                    </button>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-user">
                    <span>{user.username || 'Account'}</span>
                </div>
                <button className="sidebar-link" onClick={handleLogout}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M10 7V5a2 2 0 0 1 2-2h7v18h-7a2 2 0 0 1-2-2v-2" />
                        <path d="M15 12H3m0 0 3-3m-3 3 3 3" />
                    </svg>
                    <span className="label">Logout</span>
                </button>
            </div>
        </aside>
    )
}

export default Sidebar
