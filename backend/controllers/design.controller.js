const supabase = require('../db/supabase')

async function getMyDesigns(req, res) {
    const userId = req.user.id

    const { data, error } = await supabase
        .from('generation_jobs')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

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

module.exports = { getMyDesigns, deleteDesign }
