const supabase = require('../db/supabase')
const axios = require('axios')
const { v4: uuidv4 } = require('uuid')
const { downloadAndUploadToR2, base64ToR2 } = require('../lib/r2')

// style modifiers appended to prompt
const stylePrompts = {
    "photorealistic": "photorealistic, 8k, highly detailed, sharp focus",
    "anime": "anime style, vibrant colors, manga illustration",
    "oil-painting": "oil painting, artistic, textured brushstrokes, fine art",
    "sketch": "pencil sketch, black and white drawing, hand drawn",
    "3d-render": "3D render, CGI, octane render, studio lighting",
    "watercolor": "watercolor painting, soft colors, artistic, flowing",
    "cinematic": "cinematic, movie still, dramatic lighting, anamorphic lens"
}

// UI mode presets — prompt guidance only (not full pipelines)
const modePrompts = {
    "on-model": "jewelry product worn on a model, natural pose, realistic skin, studio beauty lighting",
    "background-change": "same jewelry product, replace background cleanly, preserve subject edges",
    "edit-angle": "same jewelry product from a new camera angle, consistent materials and proportions",
    "remove-objects": "remove unwanted objects from the scene, keep the jewelry subject intact",
    "add-brand-logo": "tastefully add brand logo placement, premium advertising composition",
    "universal-prompt": ""
}

async function startGeneration(req, res) {
    const {
        prompt,
        style,
        ai_model,
        input_image_url,
        reference_image_url,
        generation_mode,
        project_id
    } = req.body
    const userId = req.user.id

    if (!prompt || !ai_model) {
        return res.status(400).json({ mes: "prompt and ai_model are required" })
    }

    const mode = generation_mode || "universal-prompt"
    const modeModifier = modePrompts[mode] || ""
    const styleModifier = stylePrompts[style] || ""
    const parts = [prompt, modeModifier, styleModifier].filter(Boolean)
    const finalPrompt = parts.join(", ")

    const { data: job, error } = await supabase
        .from('generation_jobs')
        .insert([{
            user_id: userId,
            project_id: project_id || null,
            prompt: prompt,
            style: style || "none",
            generation_mode: mode,
            ai_model: ai_model,
            input_image_url: input_image_url || null,
            reference_image_url: reference_image_url || null,
            status: 'processing'
        }])
        .select()
        .single()

    if (error) {
        return res.status(400).json({ mes: error.message })
    }

    // respond immediately — don't make the user wait
    res.status(200).json({ mes: "generation started", jobId: job.id })

    // run in background
    runGeneration(job.id, finalPrompt, ai_model, input_image_url, userId).catch(console.log)
}

async function runGeneration(jobId, prompt, aiModel, inputImageUrl, userId) {
    try {
        let permanentUrl = ""

        // Cloudflare Workers AI returns base64 JPEG — upload once to R2
        if (aiModel === "workers-ai") {
            const base64 = await callWorkersAI(prompt)
            permanentUrl = await base64ToR2(base64, `outputs/${userId}/${jobId}.jpg`, 'image/jpeg')
        }
        else {
            let outputUrl = ""

            if (aiModel === "fal-ai") {
                outputUrl = await callFalAI(prompt, inputImageUrl)
            }
            else if (aiModel === "replicate") {
                outputUrl = await callReplicate(prompt, inputImageUrl)
            }
            else if (aiModel === "stability-ai") {
                outputUrl = await callStabilityAI(prompt)
            }
            else if (aiModel === "dall-e") {
                outputUrl = await callDallE(prompt)
            }
            else {
                throw new Error("unknown ai model: " + aiModel)
            }

            permanentUrl = await downloadAndUploadToR2(outputUrl, `outputs/${userId}/${jobId}.png`)
        }

        await supabase
            .from('generation_jobs')
            .update({ status: 'completed', output_url: permanentUrl })
            .eq('id', jobId)
    }
    catch (err) {
        console.log("generation failed:", err.message)
        await supabase
            .from('generation_jobs')
            .update({ status: 'failed', error_message: err.message })
            .eq('id', jobId)
    }
}

async function getStatus(req, res) {
    const { jobId } = req.params

    const { data: job, error } = await supabase
        .from('generation_jobs')
        .select('id, status, output_url, error_message, created_at')
        .eq('id', jobId)
        .single()

    if (error || !job) {
        return res.status(404).json({ mes: "job not found" })
    }

    res.status(200).json({ mes: "ok", job })
}

// --- AI callers ---

/**
 * Cloudflare Workers AI — Flux.1 Schnell (free tier: ~10k Neurons/day)
 * REST: POST /accounts/{id}/ai/run/@cf/black-forest-labs/flux-1-schnell
 * Body: { prompt, steps? } — seed is rejected by the live schema; max steps = 8
 * Returns: base64 JPEG string
 * Note: text-to-image only — input product photos steer the prompt, not img2img
 */
async function callWorkersAI(prompt) {
    const accountId = process.env.CF_ACCOUNT_ID
    const token = process.env.CF_API_TOKEN

    if (!accountId || !token || token.includes('paste_your')) {
        throw new Error('CF_ACCOUNT_ID and CF_API_TOKEN required for Workers AI — create a token with Workers AI Edit permission')
    }

    // Cloudflare schema: prompt maxLength 2048
    const safePrompt = String(prompt).slice(0, 2048)

    const response = await axios.post(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
        { prompt: safePrompt, steps: 8 },
        {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            timeout: 120000
        }
    )

    const image = response.data?.result?.image
    if (!image) {
        const errMsg = response.data?.errors?.[0]?.message || 'Workers AI returned no image'
        throw new Error(errMsg)
    }

    return image
}

async function callFalAI(prompt, inputImageUrl) {
    const body = { prompt, num_images: 1 }
    if (inputImageUrl) body.image_url = inputImageUrl

    const response = await axios.post(
        'https://fal.run/fal-ai/flux/dev',
        body,
        { headers: { 'Authorization': `Key ${process.env.FAL_API_KEY}` } }
    )
    return response.data.images[0].url
}

async function callReplicate(prompt, inputImageUrl) {
    const input = { prompt }
    if (inputImageUrl) input.image = inputImageUrl

    const create = await axios.post(
        'https://api.replicate.com/v1/models/black-forest-labs/flux-schnell/predictions',
        { input },
        { headers: { 'Authorization': `Bearer ${process.env.REPLICATE_API_TOKEN}`, 'Content-Type': 'application/json' } }
    )

    const predictionId = create.data.id

    // poll for result
    while (true) {
        await new Promise(r => setTimeout(r, 2000))

        const status = await axios.get(
            `https://api.replicate.com/v1/predictions/${predictionId}`,
            { headers: { 'Authorization': `Bearer ${process.env.REPLICATE_API_TOKEN}` } }
        )

        if (status.data.status === 'succeeded') return status.data.output[0]
        if (status.data.status === 'failed') throw new Error('replicate generation failed')
    }
}

async function callStabilityAI(prompt) {
    const response = await axios.post(
        'https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image',
        {
            text_prompts: [{ text: prompt, weight: 1 }],
            cfg_scale: 7,
            height: 1024,
            width: 1024,
            samples: 1,
            steps: 30,
        },
        {
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${process.env.STABILITY_API_KEY}`
            }
        }
    )

    const base64 = response.data.artifacts[0].base64
    // stability returns base64 — convert and upload separately
    const { base64ToR2 } = require('../lib/r2')
    const { v4: uuidv4 } = require('uuid')
    const tempKey = `temp/${uuidv4()}.png`
    return await base64ToR2(base64, tempKey)
}

async function callDallE(prompt) {
    const OpenAI = require('openai')
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

    const response = await openai.images.generate({
        model: 'dall-e-3',
        prompt,
        n: 1,
        size: '1024x1024'
    })

    return response.data[0].url
}

module.exports = { startGeneration, getStatus }
