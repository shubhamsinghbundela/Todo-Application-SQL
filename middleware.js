const jwt = require("jsonwebtoken");
const {pool} = require("./models.js")

async function authMiddleware(req, res, next) {
    const token = req.headers.token;
    const decode = jwt.verify(token, "shubham123")
    const userExist = await pool.query(
        "SELECT * FROM users WHERE id = $1",
        [decode.userId],
    );

    if(!userExist.rows[0]) {
        res.status(404).json({
            message: "User not found"
        })
        return;
    }

    console.log('19')

    req.userId = decode.userId;
    next()
}

module.exports = {
    authMiddleware: authMiddleware
}