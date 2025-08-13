const express = require('express');
const router = express.Router();
router.post('/', (req,res) => {
    // clear token cookie from browser
    res.clearCookie("token", {
        httpOnly: true,
        sameSite: "Strict",
        secure: process.env.NODE_ENV === "production"
    });
    console.log("JWT cookie cleared");
    return res.status(200).json({message: "Logged out successfully"})
});

module.exports = router;