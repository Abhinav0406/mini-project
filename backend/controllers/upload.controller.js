const { uploadToR2 } = require('../lib/r2')
const { v4: uuidv4 } = require('uuid')

async function uploadImage(req, res) {
    if (!req.file) {
        return res.status(400).json({ mes: "no file uploaded" })
    }

    const userId = req.user.id
    const ext = req.file.originalname.split('.').pop()
    const key = `uploads/${userId}/${uuidv4()}.${ext}`

    try {
        const url = await uploadToR2(req.file.buffer, key, req.file.mimetype)
        res.status(200).json({ mes: "upload successful", url })
    }
    catch (err) {
        console.log(err)
        res.status(500).json({ mes: "upload failed" })
    }
}

module.exports = { uploadImage }
