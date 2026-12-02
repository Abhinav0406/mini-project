const express = require('express')
const Router = express.Router()
const auth = require('../controllers/auth.controller')
const authMiddleware = require('../middleware/auth.middleware')

Router.post('/register', auth.register)
Router.post('/login', auth.login)
Router.get('/profile', authMiddleware, auth.profile)
Router.get('/me', authMiddleware, auth.getMe)
Router.put('/profile', authMiddleware, auth.updateProfile)
Router.put('/password', authMiddleware, auth.changePassword)

module.exports = Router
