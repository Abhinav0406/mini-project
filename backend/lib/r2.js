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

async function uploadToR2(buffer, key, contentType) {
    await r2.send(new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: contentType
    }))
    return `${process.env.R2_PUBLIC_URL}/${key}`
}

// download image from a url then upload to r2
async function downloadAndUploadToR2(imageUrl, key) {
    const response = await axios.get(imageUrl, { responseType: 'arraybuffer' })
    const buffer = Buffer.from(response.data)
    return await uploadToR2(buffer, key, 'image/png')
}

// for stability ai which returns base64
async function base64ToR2(base64String, key) {
    const buffer = Buffer.from(base64String, 'base64')
    return await uploadToR2(buffer, key, 'image/png')
}

module.exports = { uploadToR2, downloadAndUploadToR2, base64ToR2 }
