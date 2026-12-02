const express = require('express')
const Router = express.Router()
const authMiddleware = require('../middleware/auth.middleware')
const design = require('../controllers/design.controller')

Router.get('/', authMiddleware, design.getMyDesigns)
Router.delete('/:id', authMiddleware, design.deleteDesign)
Router.put('/:id/project', authMiddleware, design.assignProject)
Router.post('/bulk-delete', authMiddleware, design.bulkDelete)

module.exports = Router
