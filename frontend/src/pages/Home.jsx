import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import Navbar from '../components/Navbar'

const API = 'http://localhost:3000'

function Home() {
    const [designs, setDesigns] = useState([])
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()

    useEffect(() => {
        fetchDesigns()
    }, [])

    async function fetchDesigns() {
        setLoading(true)
        try {
            const token = localStorage.getItem('token')
            const res = await axios.get(`${API}/api/designs`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            setDesigns(res.data.designs)
        }
        catch (err) {
            console.log(err)
        }
        setLoading(false)
    }

    async function handleDelete(id) {
        if (!confirm("delete this design?")) return
        try {
            const token = localStorage.getItem('token')
            await axios.delete(`${API}/api/designs/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            setDesigns(designs.filter(d => d.id !== id))
        }
        catch (err) {
            console.log(err)
        }
    }

    function handleDownload(url, id) {
        const a = document.createElement('a')
        a.href = url
        a.download = `imagegen-${id}.png`
        a.target = '_blank'
        a.click()
    }

    return (
        <div className="page">
            <Navbar />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <h2 style={{ fontSize: '22px', fontWeight: '700' }}>My Designs</h2>
                    <p style={{ color: '#666', fontSize: '14px', marginTop: '4px' }}>
                        {designs.length} generation{designs.length !== 1 ? 's' : ''}
                    </p>
                </div>
                <button
                    onClick={() => navigate('/generate')}
                    style={{
                        padding: '10px 20px',
                        background: '#6c63ff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: '600'
                    }}
                >
                    + New Generation
                </button>
            </div>

            {loading && (
                <div style={{ textAlign: 'center', color: '#666', padding: '60px 0' }}>
                    loading...
                </div>
            )}

            {!loading && designs.length === 0 && (
                <div style={{ textAlign: 'center', padding: '80px 0' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎨</div>
                    <p style={{ color: '#666', fontSize: '16px' }}>No designs yet</p>
                    <p style={{ color: '#444', fontSize: '14px', marginTop: '8px' }}>Generate your first image to get started</p>
                    <button
                        onClick={() => navigate('/generate')}
                        style={{
                            marginTop: '20px',
                            padding: '10px 24px',
                            background: '#6c63ff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontWeight: '600'
                        }}
                    >
                        Start Generating
                    </button>
                </div>
            )}

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '20px'
            }}>
                {designs.map(design => (
                    <div key={design.id} style={{
                        background: '#1a1a1a',
                        border: '1px solid #2a2a2a',
                        borderRadius: '12px',
                        overflow: 'hidden'
                    }}>
                        {/* output image */}
                        {design.output_url ? (
                            <img
                                src={design.output_url}
                                alt="generated"
                                style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' }}
                            />
                        ) : (
                            <div style={{
                                width: '100%',
                                aspectRatio: '1',
                                background: '#111',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexDirection: 'column',
                                gap: '8px'
                            }}>
                                {design.status === 'processing' && (
                                    <>
                                        <div style={{ color: '#6c63ff', fontSize: '13px' }}>generating...</div>
                                    </>
                                )}
                                {design.status === 'failed' && (
                                    <div style={{ color: '#ff6b6b', fontSize: '13px' }}>failed</div>
                                )}
                            </div>
                        )}

                        {/* info */}
                        <div style={{ padding: '14px' }}>
                            <p style={{
                                fontSize: '13px',
                                color: '#ccc',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                marginBottom: '8px'
                            }}>
                                {design.prompt}
                            </p>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                                <span style={{
                                    fontSize: '11px',
                                    padding: '2px 8px',
                                    background: '#2a2a2a',
                                    borderRadius: '4px',
                                    color: '#888'
                                }}>
                                    {design.ai_model}
                                </span>
                                <span style={{
                                    fontSize: '11px',
                                    padding: '2px 8px',
                                    background: design.status === 'completed' ? '#1a2a1a' : design.status === 'failed' ? '#2a1a1a' : '#1a1a2a',
                                    borderRadius: '4px',
                                    color: design.status === 'completed' ? '#4caf50' : design.status === 'failed' ? '#ff6b6b' : '#6c63ff'
                                }}>
                                    {design.status}
                                </span>
                            </div>

                            <div style={{ display: 'flex', gap: '8px' }}>
                                {design.output_url && (
                                    <button
                                        onClick={() => handleDownload(design.output_url, design.id)}
                                        style={{
                                            flex: 1,
                                            padding: '7px',
                                            background: '#6c63ff',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '6px',
                                            fontSize: '12px',
                                            fontWeight: '600'
                                        }}
                                    >
                                        Download
                                    </button>
                                )}
                                <button
                                    onClick={() => handleDelete(design.id)}
                                    style={{
                                        padding: '7px 12px',
                                        background: 'transparent',
                                        color: '#ff6b6b',
                                        border: '1px solid #3a1a1a',
                                        borderRadius: '6px',
                                        fontSize: '12px'
                                    }}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Home
