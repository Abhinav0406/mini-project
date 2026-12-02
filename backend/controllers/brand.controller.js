const supabase = require('../db/supabase')

async function listAssets(req, res) {
    const userId = req.user.id

    const { data, error } = await supabase
        .from('brand_assets')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

    if (error) {
        return res.status(400).json({ mes: error.message })
    }

    res.status(200).json({ mes: "ok", assets: data })
}

async function createAsset(req, res) {
    const userId = req.user.id
    const { name, url, asset_type } = req.body

    if (!name || !url) {
        return res.status(400).json({ mes: "name and url are required" })
    }

    const { data, error } = await supabase
        .from('brand_assets')
        .insert([{
            user_id: userId,
            name: name.trim(),
            url,
            asset_type: asset_type || 'logo'
        }])
        .select()
        .single()

    if (error) {
        return res.status(400).json({ mes: error.message })
    }

    res.status(200).json({ mes: "asset saved", asset: data })
}

async function deleteAsset(req, res) {
    const userId = req.user.id
    const { id } = req.params

    const { error } = await supabase
        .from('brand_assets')
        .delete()
        .eq('id', id)
        .eq('user_id', userId)

    if (error) {
        return res.status(400).json({ mes: error.message })
    }

    res.status(200).json({ mes: "asset deleted" })
}

module.exports = { listAssets, createAsset, deleteAsset }
