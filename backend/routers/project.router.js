const express = require('express')
const Router = express.Router()
const authMiddleware = require('../middleware/auth.middleware')
const project = require('../controllers/project.controller')

Router.get('/', authMiddleware, project.listProjects)
Router.post('/', authMiddleware, project.createProject)
Router.put('/:id', authMiddleware, project.updateProject)
Router.delete('/:id', authMiddleware, project.deleteProject)

module.exports = Router
