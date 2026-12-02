import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import gsap from 'gsap'
import { API, authHeaders } from '../lib/api'
import { clearDraft, loadDraft, saveDraft } from '../lib/draft'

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
    { id: 'workers-ai', label: 'Cloudflare Workers AI', desc: 'Free daily Flux Schnell · same Cloudflare as R2' },
    { id: 'fal-ai', label: 'fal.ai', desc: 'Fast, high quality (Flux Dev)' },
    { id: 'replicate', label: 'Replicate', desc: 'Wide model selection (Flux Schnell)' },
    { id: 'stability-ai', label: 'Stability AI', desc: 'Stable Diffusion XL' },
    { id: 'dall-e', label: 'DALL-E 3', desc: 'OpenAI, great for creative prompts' },
]

const generationModes = [
    { id: 'on-model', label: 'On Model', desc: 'Product worn on a model' },
    { id: 'background-change', label: 'Background Change', desc: 'Replace the scene background' },
    { id: 'edit-angle', label: 'Edit Angle', desc: 'New camera angle, same product' },
    { id: 'remove-objects', label: 'Remove Objects', desc: 'Clean unwanted objects' },
    { id: 'add-brand-logo', label: 'Add Brand Logo', desc: 'Place logo in composition' },
    { id: 'universal-prompt', label: 'Universal Prompt', desc: 'Freeform generation' },
]

const progressStages = [
    'Queued',
    'Uploading context',
    'Running model',
    'Saving output',
]

function Generate() {
    const location = useLocation()
    const navigate = useNavigate()

    const [imageFile, setImageFile] = useState(null)
    const [imagePreview, setImagePreview] = useState(null)
    const [uploadedUrl, setUploadedUrl] = useState(null)

    const [refFile, setRefFile] = useState(null)
    const [refPreview, setRefPreview] = useState(null)
    const [refUploadedUrl, setRefUploadedUrl] = useState(null)

    const [prompt, setPrompt] = useState("")
    const [selectedStyle, setSelectedStyle] = useState("photorealistic")
    const [selectedModel, setSelectedModel] = useState("workers-ai")
    const [selectedMode, setSelectedMode] = useState("universal-prompt")
    const [projectId, setProjectId] = useState("")
    const [projects, setProjects] = useState([])
    const [brandAssets, setBrandAssets] = useState([])

    const [phase, setPhase] = useState('edit') // edit | generating | result
    const [progressIndex, setProgressIndex] = useState(0)
    const [jobId, setJobId] = useState(null)
    const [pollRef, setPollRef] = useState(null)
    const [outputUrl, setOutputUrl] = useState(null)
    const [genError, setGenError] = useState("")
    const [uploading, setUploading] = useState(false)
    const [draftRestored, setDraftRestored] = useState(false)

    const fileInputRef = useRef()
    const refInputRef = useRef()
    const rootRef = useRef(null)

    useEffect(() => {
        loadExtras()
        restoreDraftOrRegen()
        return () => {
            if (pollRef) clearInterval(pollRef)
        }
    }, [])

    // GSAP: header + create-layout panel entrance
    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from('.workspace-header', {
                y: 20, opacity: 0, duration: 0.6, ease: 'power3.out', delay: 0.05,
            })
            gsap.from('.create-layout > *', {
                y: 30, opacity: 0, duration: 0.65, ease: 'power3.out',
                stagger: 0.1, delay: 0.15,
            })
        }, rootRef)
        return () => ctx.revert()
    }, [])

    // Re-animate panels when phase changes (edit → result → edit)
    useEffect(() => {
        gsap.from('.panel-card', {
            y: 18, opacity: 0, duration: 0.45, ease: 'power3.out',
            stagger: 0.08, clearProps: 'all',
        })
    }, [phase])

    useEffect(() => {
        if (phase !== 'edit') return
        saveDraft({
            prompt,
            selectedStyle,
            selectedModel,
            selectedMode,
            projectId,
            uploadedUrl,
            refUploadedUrl,
            imagePreview: uploadedUrl ? imagePreview : null,
            refPreview: refUploadedUrl ? refPreview : null,
        })
    }, [prompt, selectedStyle, selectedModel, selectedMode, projectId, uploadedUrl, refUploadedUrl, imagePreview, refPreview, phase])

    useEffect(() => {
        if (phase !== 'generating') return
        setProgressIndex(0)
        const timer = setInterval(() => {
            setProgressIndex(i => (i < progressStages.length - 1 ? i + 1 : i))
        }, 4000)
        return () => clearInterval(timer)
    }, [phase, jobId])

    async function loadExtras() {
        try {
            const headers = authHeaders()
            const [p, b] = await Promise.all([
                axios.get(`${API}/api/projects`, { headers }).catch(() => ({ data: { projects: [] } })),
                axios.get(`${API}/api/brand`, { headers }).catch(() => ({ data: { assets: [] } })),
            ])
            setProjects(p.data.projects || [])
            setBrandAssets(b.data.assets || [])
        }
        catch (err) {
            console.log(err)
        }
    }

    function restoreDraftOrRegen() {
        const regen = location.state?.regenerate
        if (regen) {
            setPrompt(regen.prompt || "")
            setSelectedStyle(regen.style && regen.style !== 'none' ? regen.style : 'photorealistic')
            setSelectedModel(regen.ai_model || 'workers-ai')
            setSelectedMode(regen.generation_mode || 'universal-prompt')
            setProjectId(regen.project_id || "")
            setUploadedUrl(regen.input_image_url || null)
            setImagePreview(regen.input_image_url || null)
            setRefUploadedUrl(regen.reference_image_url || null)
            setRefPreview(regen.reference_image_url || null)
            setPhase('edit')
            setDraftRestored(true)
            return
        }

        const draft = loadDraft()
        if (!draft) return
        setPrompt(draft.prompt || "")
        setSelectedStyle(draft.selectedStyle || "photorealistic")
        setSelectedModel(draft.selectedModel || "workers-ai")
        setSelectedMode(draft.selectedMode || "universal-prompt")
        setProjectId(draft.projectId || "")
        setUploadedUrl(draft.uploadedUrl || null)
        setImagePreview(draft.imagePreview || draft.uploadedUrl || null)
        setRefUploadedUrl(draft.refUploadedUrl || null)
        setRefPreview(draft.refPreview || draft.refUploadedUrl || null)
        setDraftRestored(true)
    }

    function handleMainFile(file) {
        if (!file) return
        setImageFile(file)
        setImagePreview(URL.createObjectURL(file))
        setUploadedUrl(null)
    }

    function handleRefFile(file) {
        if (!file) return
        setRefFile(file)
        setRefPreview(URL.createObjectURL(file))
        setRefUploadedUrl(null)
    }

    async function ensureUploads() {
        const headers = { ...authHeaders(), 'Content-Type': 'multipart/form-data' }
        let mainUrl = uploadedUrl
        let referenceUrl = refUploadedUrl

        if (imageFile && !uploadedUrl) {
            const formData = new FormData()
            formData.append('image', imageFile)
            const res = await axios.post(`${API}/api/upload`, formData, { headers })
            mainUrl = res.data.url
            setUploadedUrl(mainUrl)
            setImagePreview(mainUrl)
        }

        if (refFile && !refUploadedUrl) {
            const formData = new FormData()
            formData.append('image', refFile)
            const res = await axios.post(`${API}/api/upload`, formData, { headers })
            referenceUrl = res.data.url
            setRefUploadedUrl(referenceUrl)
            setRefPreview(referenceUrl)
        }

        return { mainUrl, referenceUrl }
    }

    async function handleGenerate() {
        if (!prompt.trim()) {
            setGenError("Enter a prompt before generating")
            return
        }

        setGenError("")
        setUploading(true)
        setPhase('generating')
        setOutputUrl(null)

        try {
            const { mainUrl, referenceUrl } = await ensureUploads()
            setUploading(false)

            const res = await axios.post(`${API}/api/generate/start`, {
                prompt: prompt.trim(),
                style: selectedStyle,
                ai_model: selectedModel,
                generation_mode: selectedMode,
                project_id: projectId || null,
                input_image_url: mainUrl || null,
                reference_image_url: referenceUrl || null,
            }, { headers: authHeaders() })

            const id = res.data.jobId
            setJobId(id)
            startPolling(id)
        }
        catch (err) {
            console.log(err)
            setUploading(false)
            setGenError(err.response?.data?.mes || "Generation failed to start")
        }
    }

    function startPolling(id) {
        if (pollRef) clearInterval(pollRef)
        const interval = setInterval(async () => {
            try {
                const res = await axios.get(`${API}/api/generate/status/${id}`, {
                    headers: authHeaders()
                })
                const job = res.data.job

                if (job.status === 'completed') {
                    clearInterval(interval)
                    setPollRef(null)
                    setOutputUrl(job.output_url)
                    setProgressIndex(progressStages.length - 1)
                    setPhase('result')
                }
                else if (job.status === 'failed') {
                    clearInterval(interval)
                    setPollRef(null)
                    setGenError(job.error_message || "Generation failed")
                }
            }
            catch (err) {
                console.log(err)
            }
        }, 3000)
        setPollRef(interval)
    }

    function handleDownload() {
        const a = document.createElement('a')
        a.href = outputUrl
        a.download = `imagine-that-${jobId}.png`
        a.target = '_blank'
        a.click()
    }

    function handleRegenerate() {
        // keep all inputs — only clear result/error and run again
        setOutputUrl(null)
        setGenError("")
        setJobId(null)
        setPhase('edit')
    }

    function handleClearDraft() {
        clearDraft()
        setImageFile(null)
        setImagePreview(null)
        setUploadedUrl(null)
        setRefFile(null)
        setRefPreview(null)
        setRefUploadedUrl(null)
        setPrompt("")
        setSelectedStyle("photorealistic")
        setSelectedModel("workers-ai")
        setSelectedMode("universal-prompt")
        setProjectId("")
        setOutputUrl(null)
        setGenError("")
        setJobId(null)
        setPhase('edit')
        setDraftRestored(false)
    }

    function useBrandAsset(url) {
        setRefUploadedUrl(url)
        setRefPreview(url)
        setRefFile(null)
    }

    return (
        <div ref={rootRef}>
            <div className="workspace-header">
                <div>
                    <h1>CREATE</h1>
                    <p>Single image generation workspace</p>
                </div>
                <div className="header-actions">
                    {draftRestored && phase === 'edit' && (
                        <span className="draft-pill">Draft restored</span>
                    )}
                    <button className="btn-secondary" onClick={handleClearDraft}>Clear draft</button>
                </div>
            </div>

            {phase === 'edit' && (
                <div className="create-layout">
                    <section className="create-main">
                        <div className="panel-card">
                            <h3>1. Upload image</h3>
                            <div
                                className="dropzone"
                                onClick={() => fileInputRef.current.click()}
                                onDrop={(e) => { e.preventDefault(); handleMainFile(e.dataTransfer.files[0]) }}
                                onDragOver={(e) => e.preventDefault()}
                            >
                                {imagePreview ? (
                                    <img src={imagePreview} alt="upload preview" />
                                ) : (
                                    <>
                                        <div className="dropzone-icon">
                                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                                <path d="M12 16V4m0 0 4 4m-4-4L8 8" />
                                                <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
                                            </svg>
                                        </div>
                                        <p>Drop product image or click to upload</p>
                                        <p className="hint">PNG, JPG, WEBP up to 10MB</p>
                                    </>
                                )}
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={(e) => handleMainFile(e.target.files[0])}
                            />
                            {imagePreview && (
                                <button
                                    className="btn-ghost"
                                    onClick={() => {
                                        setImageFile(null)
                                        setImagePreview(null)
                                        setUploadedUrl(null)
                                    }}
                                >
                                    Remove upload
                                </button>
                            )}
                        </div>

                        <div className="panel-card">
                            <h3>2. Generation mode</h3>
                            <div className="mode-grid">
                                {generationModes.map(mode => (
                                    <button
                                        key={mode.id}
                                        className={`mode-card${selectedMode === mode.id ? ' selected' : ''}`}
                                        onClick={() => setSelectedMode(mode.id)}
                                    >
                                        <strong>{mode.label}</strong>
                                        <span>{mode.desc}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="panel-card">
                            <h3>3. Visual reference</h3>
                            <div
                                className="dropzone compact"
                                onClick={() => refInputRef.current.click()}
                                onDrop={(e) => { e.preventDefault(); handleRefFile(e.dataTransfer.files[0]) }}
                                onDragOver={(e) => e.preventDefault()}
                            >
                                {refPreview ? (
                                    <img src={refPreview} alt="reference" />
                                ) : (
                                    <>
                                        <p>Optional reference image</p>
                                        <p className="hint">Pose, lighting, or style guide</p>
                                    </>
                                )}
                            </div>
                            <input
                                ref={refInputRef}
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={(e) => handleRefFile(e.target.files[0])}
                            />

                            {brandAssets.length > 0 && (
                                <div className="brand-quick">
                                    <p className="field-label">Or use Brand Kit</p>
                                    <div className="brand-quick-row">
                                        {brandAssets.slice(0, 6).map(asset => (
                                            <button
                                                key={asset.id}
                                                className="brand-thumb"
                                                onClick={() => useBrandAsset(asset.url)}
                                                title={asset.name}
                                            >
                                                <img src={asset.url} alt={asset.name} />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>

                    <aside className="create-side">
                        <div className="panel-card sticky-panel">
                            <h3>4. Prompt & controls</h3>

                            <label className="field-label">Prompt</label>
                            <textarea
                                className="prompt-box"
                                rows={5}
                                placeholder="diamond tennis bracelet on marble, soft daylight..."
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                            />

                            <label className="field-label">Style</label>
                            <div className="style-row">
                                {styles.map(s => (
                                    <button
                                        key={s.id}
                                        className={`style-chip${selectedStyle === s.id ? ' selected' : ''}`}
                                        onClick={() => setSelectedStyle(s.id)}
                                    >
                                        {s.label}
                                    </button>
                                ))}
                            </div>

                            <label className="field-label">AI model</label>
                            <div className="model-list">
                                {aiModels.map(m => (
                                    <div
                                        key={m.id}
                                        className={`model-option${selectedModel === m.id ? ' selected' : ''}`}
                                        onClick={() => setSelectedModel(m.id)}
                                    >
                                        <div className="model-radio" />
                                        <div>
                                            <strong>{m.label}</strong>
                                            <span>{m.desc}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {projects.length > 0 && (
                                <>
                                    <label className="field-label">Project</label>
                                    <select
                                        className="mini-select full"
                                        value={projectId}
                                        onChange={(e) => setProjectId(e.target.value)}
                                    >
                                        <option value="">No project</option>
                                        {projects.map(p => (
                                            <option key={p.id} value={p.id}>{p.name}</option>
                                        ))}
                                    </select>
                                </>
                            )}

                            {genError && phase === 'edit' && (
                                <div className="error-msg">{genError}</div>
                            )}

                            <button className="btn-primary full" onClick={handleGenerate}>
                                Generate
                            </button>
                        </div>
                    </aside>
                </div>
            )}

            {phase === 'generating' && (
                <div className="generating wide">
                    <div className="spinner" />
                    <h2>GENERATING</h2>
                    <p>{uploading ? 'Uploading images...' : 'Working on your image'}</p>

                    <div className="progress-track">
                        {progressStages.map((stage, i) => (
                            <div key={stage} className={`progress-step${i <= progressIndex ? ' on' : ''}`}>
                                <span>{i + 1}</span>
                                {stage}
                            </div>
                        ))}
                    </div>

                    {(imagePreview || refPreview) && (
                        <div className="gen-previews">
                            {imagePreview && (
                                <div>
                                    <p className="field-label">Source kept</p>
                                    <img src={imagePreview} alt="source" />
                                </div>
                            )}
                            {refPreview && (
                                <div>
                                    <p className="field-label">Reference kept</p>
                                    <img src={refPreview} alt="reference" />
                                </div>
                            )}
                        </div>
                    )}

                    {genError && (
                        <div className="error-msg" style={{ marginTop: 24, textAlign: 'left', maxWidth: 520 }}>
                            {genError}
                            <div className="wizard-actions" style={{ marginTop: 12 }}>
                                <button className="btn-primary" onClick={handleGenerate}>Retry same settings</button>
                                <button className="btn-secondary" onClick={handleRegenerate}>Back to edit</button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {phase === 'result' && (
                <div className="create-layout">
                    <section className="create-main">
                        <div className="panel-card">
                            <h3>Generated result</h3>
                            {outputUrl && <img className="result-image" src={outputUrl} alt="generated" />}
                            <div className="wizard-actions">
                                <button className="btn-primary" onClick={handleDownload}>Download</button>
                                <button className="btn-secondary" onClick={handleGenerate}>Regenerate</button>
                                <button className="btn-secondary" onClick={handleRegenerate}>Edit settings</button>
                                <button className="btn-secondary" onClick={() => navigate('/')}>Home</button>
                            </div>
                        </div>
                    </section>
                    <aside className="create-side">
                        <div className="panel-card">
                            <h3>Compare</h3>
                            {imagePreview ? (
                                <div className="compare-grid stacked">
                                    <div>
                                        <p className="field-label">Original</p>
                                        <img src={imagePreview} alt="original" />
                                    </div>
                                    <div>
                                        <p className="field-label">Generated</p>
                                        <img src={outputUrl} alt="generated" />
                                    </div>
                                </div>
                            ) : (
                                <p className="lead">No original upload for comparison</p>
                            )}
                            <p className="lead" style={{ marginTop: 16 }}>
                                Mode: {selectedMode} · Model: {selectedModel}
                            </p>
                        </div>
                    </aside>
                </div>
            )}
        </div>
    )
}

export default Generate
