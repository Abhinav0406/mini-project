const express = require('express')
const cors = require('cors')
const app = express()

const authRouter = require('../routers/auth.router')
const uploadRouter = require('../routers/upload.router')
const generateRouter = require('../routers/generate.router')
const designRouter = require('../routers/design.router')

app.use(express.json())
app.use(cors())

app.use('/api/auth', authRouter)
app.use('/api/upload', uploadRouter)
app.use('/api/generate', generateRouter)
app.use('/api/designs', designRouter)

module.exports = app
