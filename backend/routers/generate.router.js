const express = require('express')
const Router = express.Router()
const authMiddleware = require('../middleware/auth.middleware')
const generate = require('../controllers/generate.controller')

Router.post('/start', authMiddleware, generate.startGeneration)
Router.get('/status/:jobId', authMiddleware, generate.getStatus)

module.exports = Router
