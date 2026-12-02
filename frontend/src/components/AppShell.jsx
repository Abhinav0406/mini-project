import Sidebar from './Sidebar'
import '../App.css'

function AppShell({ children }) {
    return (
        <div className="app-shell">
            <Sidebar />
            <main className="workspace">
                {children}
            </main>
        </div>
    )
}

export default AppShell
