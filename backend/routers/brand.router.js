const express = require('express')
const Router = express.Router()
const authMiddleware = require('../middleware/auth.middleware')
const brand = require('../controllers/brand.controller')

Router.get('/', authMiddleware, brand.listAssets)
Router.post('/', authMiddleware, brand.createAsset)
Router.delete('/:id', authMiddleware, brand.deleteAsset)

module.exports = Router
