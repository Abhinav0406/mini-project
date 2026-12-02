const supabase = require('../db/supabase')

async function listProjects(req, res) {
    const userId = req.user.id

    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

    if (error) {
        return res.status(400).json({ mes: error.message })
    }

    res.status(200).json({ mes: "ok", projects: data })
}

async function createProject(req, res) {
    const userId = req.user.id
    const { name, description } = req.body

    if (!name || !name.trim()) {
        return res.status(400).json({ mes: "project name is required" })
    }

    const { data, error } = await supabase
        .from('projects')
        .insert([{
            user_id: userId,
            name: name.trim(),
            description: description || ''
        }])
        .select()
        .single()

    if (error) {
        return res.status(400).json({ mes: error.message })
    }

    res.status(200).json({ mes: "project created", project: data })
}

async function updateProject(req, res) {
    const userId = req.user.id
    const { id } = req.params
    const { name, description } = req.body

    const patch = {}
    if (name !== undefined) patch.name = name.trim()
    if (description !== undefined) patch.description = description

    const { data, error } = await supabase
        .from('projects')
        .update(patch)
        .eq('id', id)
        .eq('user_id', userId)
        .select()
        .single()

    if (error) {
        return res.status(400).json({ mes: error.message })
    }

    res.status(200).json({ mes: "project updated", project: data })
}

async function deleteProject(req, res) {
    const userId = req.user.id
    const { id } = req.params

    const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id)
        .eq('user_id', userId)

    if (error) {
        return res.status(400).json({ mes: error.message })
    }

    res.status(200).json({ mes: "project deleted" })
}

module.exports = { listProjects, createProject, updateProject, deleteProject }
