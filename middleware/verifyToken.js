const jwt = require('jsonwebtoken');

const verifyToken = (req,res,next) => {
    const authHeader = req.headers['authorization'];
    if(!authHeader){
        return res.status(401).json({
            error:"Token is Missing"
        })
    }

    const token = authHeader.split(" ")[1];

    jwt.verify(token,process.env.JWT_ACCESS_SECRET,(err,user) =>{
        if(err){
            return res.status(403).json({
                error:"Token is Invalid"
            })
        }
        req.user = user;
        next();
    })
};

module.exports = verifyToken;