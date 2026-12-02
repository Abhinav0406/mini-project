const supabase = require('../db/supabase')

async function getMyDesigns(req, res) {
    const userId = req.user.id
    const { project_id } = req.query

    let query = supabase
        .from('generation_jobs')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

    if (project_id) {
        query = query.eq('project_id', project_id)
    }

    const { data, error } = await query

    if (error) {
        return res.status(400).json({ mes: error.message })
    }

    res.status(200).json({ mes: "ok", designs: data })
}

async function deleteDesign(req, res) {
    const { id } = req.params
    const userId = req.user.id

    const { error } = await supabase
        .from('generation_jobs')
        .delete()
        .eq('id', id)
        .eq('user_id', userId)

    if (error) {
        return res.status(400).json({ mes: error.message })
    }

    res.status(200).json({ mes: "deleted successfully" })
}

async function assignProject(req, res) {
    const userId = req.user.id
    const { id } = req.params
    const { project_id } = req.body

    const { data, error } = await supabase
        .from('generation_jobs')
        .update({ project_id: project_id || null })
        .eq('id', id)
        .eq('user_id', userId)
        .select()
        .single()

    if (error) {
        return res.status(400).json({ mes: error.message })
    }

    res.status(200).json({ mes: "design updated", design: data })
}

async function bulkDelete(req, res) {
    const userId = req.user.id
    const { ids } = req.body

    if (!ids || !ids.length) {
        return res.status(400).json({ mes: "ids required" })
    }

    const { error } = await supabase
        .from('generation_jobs')
        .delete()
        .eq('user_id', userId)
        .in('id', ids)

    if (error) {
        return res.status(400).json({ mes: error.message })
    }

    res.status(200).json({ mes: "deleted" })
}

module.exports = { getMyDesigns, deleteDesign, assignProject, bulkDelete }
