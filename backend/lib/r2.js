const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3')
const axios = require('axios')
require('dotenv').config()

const r2 = new S3Client({
    region: 'auto',
    endpoint: process.env.R2_ENDPOINT,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    }
})

function publicUrlForKey(key) {
    const base = (process.env.R2_PUBLIC_URL || '').replace(/\/+$/, '')
    const cleanKey = String(key).replace(/^\/+/, '')
    return `${base}/${cleanKey}`
}

async function uploadToR2(buffer, key, contentType) {
    await r2.send(new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: contentType
    }))
    return publicUrlForKey(key)
}

// download image from a url then upload to r2
async function downloadAndUploadToR2(imageUrl, key) {
    const response = await axios.get(imageUrl, { responseType: 'arraybuffer' })
    const buffer = Buffer.from(response.data)
    return await uploadToR2(buffer, key, 'image/png')
}

// for Workers AI / Stability which return base64 (jpeg or png)
async function base64ToR2(base64String, key, contentType = 'image/png') {
    const buffer = Buffer.from(base64String, 'base64')
    return await uploadToR2(buffer, key, contentType)
}

module.exports = { uploadToR2, downloadAndUploadToR2, base64ToR2 }
