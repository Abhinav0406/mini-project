import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import Navbar from '../components/Navbar'

const API = 'http://localhost:3000'

const styles = [
    { id: 'photorealistic', label: 'Photorealistic' },
    { id: 'anime', label: 'Anime' },
    { id: 'oil-painting', label: 'Oil Painting' },
    { id: 'sketch', label: 'Sketch' },
    { id: '3d-render', label: '3D Render' },
    { id: 'watercolor', label: 'Watercolor' },
    { id: 'cinematic', label: 'Cinematic' },
]

const aiModels = [
    { id: 'fal-ai', label: 'fal.ai', desc: 'Fast, high quality (Flux)' },
    { id: 'replicate', label: 'Replicate', desc: 'Wide model selection (Flux Schnell)' },
    { id: 'stability-ai', label: 'Stability AI', desc: 'Stable Diffusion XL' },
    { id: 'dall-e', label: 'DALL-E 3', desc: 'OpenAI, great for creative prompts' },
]

function Generate() {
    const [step, setStep] = useState(1)

    // step 1
    const [imageFile, setImageFile] = useState(null)
    const [imagePreview, setImagePreview] = useState(null)
    const [uploadedUrl, setUploadedUrl] = useState(null)
    const [uploading, setUploading] = useState(false)
    const fileInputRef = useRef()

    // step 2
    const [prompt, setPrompt] = useState("")
    const [selectedStyle, setSelectedStyle] = useState("photorealistic")
    const [selectedModel, setSelectedModel] = useState("fal-ai")

    // step 3
    const [jobId, setJobId] = useState(null)
    const [pollInterval, setPollInterval] = useState(null)

    // step 4
    const [outputUrl, setOutputUrl] = useState(null)
    const [genError, setGenError] = useState("")

    const navigate = useNavigate()

    function handleFileSelect(e) {
        const file = e.target.files[0]
        if (!file) return
        setImageFile(file)
        setImagePreview(URL.createObjectURL(file))
    }

    function handleDrop(e) {
        e.preventDefault()
        const file = e.dataTransfer.files[0]
        if (!file) return
        setImageFile(file)
        setImagePreview(URL.createObjectURL(file))
    }

    async function handleUploadAndNext() {
        if (!imageFile) {
            // skip upload — no reference image
            setStep(2)
            return
        }

        setUploading(true)
        try {
            const token = localStorage.getItem('token')
            const formData = new FormData()
            formData.append('image', imageFile)

            const res = await axios.post(`${API}/api/upload`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            })
            setUploadedUrl(res.data.url)
            setStep(2)
        }
        catch (err) {
            console.log(err)
            alert("upload failed: " + (err.response?.data?.mes || err.message))
        }
        setUploading(false)
    }

    async function handleGenerate() {
        if (!prompt.trim()) {
            alert("please enter a prompt")
            return
        }

        setStep(3)
        setGenError("")

        try {
            const token = localStorage.getItem('token')
            const res = await axios.post(`${API}/api/generate/start`, {
                prompt: prompt.trim(),
                style: selectedStyle,
                ai_model: selectedModel,
                input_image_url: uploadedUrl || null
            }, {
                headers: { Authorization: `Bearer ${token}` }
            })

            const id = res.data.jobId
            setJobId(id)
            startPolling(id)
        }
        catch (err) {
            console.log(err)
            setGenError(err.response?.data?.mes || "generation failed to start")
        }
    }

    function startPolling(id) {
        const interval = setInterval(async () => {
            try {
                const token = localStorage.getItem('token')
                const res = await axios.get(`${API}/api/generate/status/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                })

                const job = res.data.job

                if (job.status === 'completed') {
                    clearInterval(interval)
                    setOutputUrl(job.output_url)
                    setStep(4)
                }
                else if (job.status === 'failed') {
                    clearInterval(interval)
                    setGenError(job.error_message || "generation failed")
                }
            }
            catch (err) {
                console.log(err)
            }
        }, 3000)

        setPollInterval(interval)
    }

    function handleDownload() {
        const a = document.createElement('a')
        a.href = outputUrl
        a.download = `imagegen-${jobId}.png`
        a.target = '_blank'
        a.click()
    }

    function handleReset() {
        setStep(1)
        setImageFile(null)
        setImagePreview(null)
        setUploadedUrl(null)
        setPrompt("")
        setSelectedStyle("photorealistic")
        setSelectedModel("fal-ai")
        setJobId(null)
        setOutputUrl(null)
        setGenError("")
        if (pollInterval) clearInterval(pollInterval)
    }

    return (
        <div className="page">
            <Navbar />

            {/* step indicator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '32px' }}>
                {[1, 2, 3, 4].map(s => (
                    <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            background: step >= s ? '#6c63ff' : '#2a2a2a',
                            color: step >= s ? 'white' : '#555',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '13px',
                            fontWeight: '600'
                        }}>
                            {s}
                        </div>
                        {s < 4 && <div style={{ width: '40px', height: '1px', background: step > s ? '#6c63ff' : '#2a2a2a' }} />}
                    </div>
                ))}
                <span style={{ marginLeft: '8px', color: '#888', fontSize: '13px' }}>
                    {step === 1 && "Upload Reference"}
                    {step === 2 && "Prompt & Settings"}
                    {step === 3 && "Generating"}
                    {step === 4 && "Result"}
                </span>
            </div>

            {/* step 1 — upload */}
            {step === 1 && (
                <div style={{ maxWidth: '560px' }}>
                    <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Upload a reference image</h2>
                    <p style={{ color: '#666', fontSize: '14px', marginBottom: '24px' }}>
                        Optional — skip if you want to generate from text only
                    </p>

                    <div
                        onClick={() => fileInputRef.current.click()}
                        onDrop={handleDrop}
                        onDragOver={(e) => e.preventDefault()}
                        style={{
                            border: '2px dashed #333',
                            borderRadius: '12px',
                            padding: '40px',
                            textAlign: 'center',
                            cursor: 'pointer',
                            background: '#111',
                            marginBottom: '20px'
                        }}
                    >
                        {imagePreview ? (
                            <img src={imagePreview} alt="preview" style={{ maxHeight: '240px', maxWidth: '100%', borderRadius: '8px' }} />
                        ) : (
                            <>
                                <div style={{ fontSize: '36px', marginBottom: '12px' }}>📁</div>
                                <p style={{ color: '#888', fontSize: '14px' }}>Click to upload or drag & drop</p>
                                <p style={{ color: '#555', fontSize: '12px', marginTop: '4px' }}>PNG, JPG, WEBP up to 10MB</p>
                            </>
                        )}
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                    />

                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                            onClick={() => { setImageFile(null); setImagePreview(null); setStep(2) }}
                            style={{
                                flex: 1,
                                padding: '11px',
                                background: 'transparent',
                                color: '#888',
                                border: '1px solid #333',
                                borderRadius: '8px',
                                fontSize: '14px'
                            }}
                        >
                            Skip
                        </button>
                        <button
                            onClick={handleUploadAndNext}
                            disabled={uploading}
                            style={{
                                flex: 2,
                                padding: '11px',
                                background: '#6c63ff',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '14px',
                                fontWeight: '600'
                            }}
                        >
                            {uploading ? "uploading..." : imageFile ? "Upload & Continue" : "Continue"}
                        </button>
                    </div>
                </div>
            )}

            {/* step 2 — prompt + settings */}
            {step === 2 && (
                <div style={{ maxWidth: '640px' }}>
                    <h2 style={{ fontSize: '20px', marginBottom: '24px' }}>Describe your image</h2>

                    <div style={{ marginBottom: '28px' }}>
                        <label style={{ display: 'block', fontSize: '13px', color: '#aaa', marginBottom: '8px' }}>Prompt</label>
                        <textarea
                            placeholder="a futuristic city at night with neon lights..."
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            rows={4}
                            style={{
                                width: '100%',
                                padding: '12px 14px',
                                background: '#111',
                                border: '1px solid #333',
                                borderRadius: '8px',
                                color: '#f0f0f0',
                                fontSize: '14px',
                                resize: 'vertical',
                                outline: 'none'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '28px' }}>
                        <label style={{ display: 'block', fontSize: '13px', color: '#aaa', marginBottom: '12px' }}>Style</label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {styles.map(s => (
                                <button
                                    key={s.id}
                                    onClick={() => setSelectedStyle(s.id)}
                                    style={{
                                        padding: '7px 16px',
                                        border: `1px solid ${selectedStyle === s.id ? '#6c63ff' : '#333'}`,
                                        borderRadius: '999px',
                                        background: selectedStyle === s.id ? '#1a1a3a' : 'transparent',
                                        color: selectedStyle === s.id ? '#6c63ff' : '#888',
                                        fontSize: '13px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ marginBottom: '32px' }}>
                        <label style={{ display: 'block', fontSize: '13px', color: '#aaa', marginBottom: '12px' }}>AI Model</label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {aiModels.map(m => (
                                <div
                                    key={m.id}
                                    onClick={() => setSelectedModel(m.id)}
                                    style={{
                                        padding: '14px 16px',
                                        border: `1px solid ${selectedModel === m.id ? '#6c63ff' : '#2a2a2a'}`,
                                        borderRadius: '10px',
                                        background: selectedModel === m.id ? '#13132a' : '#111',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px'
                                    }}
                                >
                                    <div style={{
                                        width: '16px',
                                        height: '16px',
                                        borderRadius: '50%',
                                        border: `2px solid ${selectedModel === m.id ? '#6c63ff' : '#444'}`,
                                        background: selectedModel === m.id ? '#6c63ff' : 'transparent',
                                        flexShrink: 0
                                    }} />
                                    <div>
                                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#f0f0f0' }}>{m.label}</div>
                                        <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>{m.desc}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                            onClick={() => setStep(1)}
                            style={{
                                padding: '11px 20px',
                                background: 'transparent',
                                color: '#888',
                                border: '1px solid #333',
                                borderRadius: '8px',
                                fontSize: '14px'
                            }}
                        >
                            Back
                        </button>
                        <button
                            onClick={handleGenerate}
                            style={{
                                flex: 1,
                                padding: '11px',
                                background: '#6c63ff',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '14px',
                                fontWeight: '600'
                            }}
                        >
                            Generate Image
                        </button>
                    </div>
                </div>
            )}

            {/* step 3 — generating */}
            {step === 3 && (
                <div style={{ maxWidth: '480px', textAlign: 'center', paddingTop: '60px' }}>
                    <div style={{
                        width: '64px',
                        height: '64px',
                        border: '3px solid #2a2a2a',
                        borderTop: '3px solid #6c63ff',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                        margin: '0 auto 24px'
                    }} />

                    <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>

                    <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Generating your image</h2>
                    <p style={{ color: '#666', fontSize: '14px' }}>
                        This usually takes 15–60 seconds depending on the model
                    </p>

                    {genError && (
                        <div style={{
                            marginTop: '24px',
                            background: '#2a1a1a',
                            border: '1px solid #5a2020',
                            color: '#ff6b6b',
                            padding: '12px 16px',
                            borderRadius: '8px',
                            fontSize: '13px'
                        }}>
                            {genError}
                            <button
                                onClick={handleReset}
                                style={{ display: 'block', margin: '10px auto 0', color: '#ff6b6b', background: 'none', border: 'none', fontSize: '13px', textDecoration: 'underline', cursor: 'pointer' }}
                            >
                                Try again
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* step 4 — result */}
            {step === 4 && (
                <div style={{ maxWidth: '640px' }}>
                    <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Your image is ready</h2>
                    <p style={{ color: '#666', fontSize: '14px', marginBottom: '24px' }}>
                        Saved to My Designs automatically
                    </p>

                    {outputUrl && (
                        <img
                            src={outputUrl}
                            alt="generated"
                            style={{ width: '100%', borderRadius: '12px', display: 'block', marginBottom: '20px' }}
                        />
                    )}

                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                            onClick={handleDownload}
                            style={{
                                flex: 1,
                                padding: '11px',
                                background: '#6c63ff',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '14px',
                                fontWeight: '600'
                            }}
                        >
                            Download
                        </button>
                        <button
                            onClick={handleReset}
                            style={{
                                flex: 1,
                                padding: '11px',
                                background: 'transparent',
                                color: '#888',
                                border: '1px solid #333',
                                borderRadius: '8px',
                                fontSize: '14px'
                            }}
                        >
                            Generate Again
                        </button>
                        <button
                            onClick={() => navigate('/')}
                            style={{
                                flex: 1,
                                padding: '11px',
                                background: 'transparent',
                                color: '#888',
                                border: '1px solid #333',
                                borderRadius: '8px',
                                fontSize: '14px'
                            }}
                        >
                            My Designs
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Generate
