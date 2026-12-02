const supabase = require('../db/supabase')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

async function register(req, res) {
    const { username, email, password } = req.body

    if (!username || !email || !password) {
        return res.status(400).json({ mes: "all fields are required" })
    }

    const secret = await bcrypt.hash(password, 10)

    const { data, error } = await supabase
        .from('users')
        .insert([{ username: username, email: email, password: secret }])
        .select()

    if (error) {
        return res.status(400).json({ mes: error.message })
    }

    res.status(200).json({ mes: "registration successful" })
}

async function login(req, res) {
    const { username, password } = req.body

    if (!username || !password) {
        return res.status(400).json({ mes: "username and password required" })
    }

    const { data: result, error } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .single()

    if (error || !result) {
        return res.status(404).json({ mes: "user not found" })
    }

    const isMatch = await bcrypt.compare(password, result.password)
    if (!isMatch) {
        return res.status(400).json({ mes: "incorrect password" })
    }

    const token = jwt.sign(
        { id: result.id, username: result.username },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    )

    return res.status(200).json({
        mes: "successfully login",
        token,
        user: { id: result.id, username: result.username, email: result.email }
    })
}

function profile(req, res) {
    res.status(200).json({
        mes: "welcome to dashboard",
        user: req.user
    })
}

async function updateProfile(req, res) {
    const userId = req.user.id
    const { username, email } = req.body

    if (!username && !email) {
        return res.status(400).json({ mes: "nothing to update" })
    }

    const patch = {}
    if (username) patch.username = username.trim()
    if (email) patch.email = email.trim()

    const { data, error } = await supabase
        .from('users')
        .update(patch)
        .eq('id', userId)
        .select('id, username, email')
        .single()

    if (error) {
        return res.status(400).json({ mes: error.message })
    }

    res.status(200).json({ mes: "profile updated", user: data })
}

async function changePassword(req, res) {
    const userId = req.user.id
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ mes: "current and new password required" })
    }

    const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

    if (error || !user) {
        return res.status(404).json({ mes: "user not found" })
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password)
    if (!isMatch) {
        return res.status(400).json({ mes: "current password is incorrect" })
    }

    const hashed = await bcrypt.hash(newPassword, 10)
    const { error: updateError } = await supabase
        .from('users')
        .update({ password: hashed })
        .eq('id', userId)

    if (updateError) {
        return res.status(400).json({ mes: updateError.message })
    }

    res.status(200).json({ mes: "password updated" })
}

async function getMe(req, res) {
    const userId = req.user.id

    const { data, error } = await supabase
        .from('users')
        .select('id, username, email, created_at')
        .eq('id', userId)
        .single()

    if (error || !data) {
        return res.status(404).json({ mes: "user not found" })
    }

    res.status(200).json({ mes: "ok", user: data })
}

module.exports = { register, login, profile, updateProfile, changePassword, getMe }
