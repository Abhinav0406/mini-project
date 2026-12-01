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

module.exports = { register, login, profile }
