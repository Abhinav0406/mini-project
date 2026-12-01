const express = require('express')
const Router = express.Router()
const multer = require('multer')
const authMiddleware = require('../middleware/auth.middleware')
const upload = require('../controllers/upload.controller')

const storage = multer.memoryStorage()
const uploadMiddleware = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } }) // 10mb limit

Router.post('/', authMiddleware, uploadMiddleware.single('image'), upload.uploadImage)

module.exports = Router
