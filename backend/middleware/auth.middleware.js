const jwt = require('jsonwebtoken')

function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization

    if (!authHeader) {
        return res.status(401).json({ mes: "token not found" })
    }

    const token = authHeader.split(" ")[1]

    try {
        const decode = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decode
        next()
    }
    catch (err) {
        console.log(err)
        return res.status(401).json({ mes: "invalid token" })
    }
}

module.exports = authMiddleware
