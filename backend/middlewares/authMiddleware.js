import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
    try {
        const token = req.cookies.token;
        // const authHeader = req.headers.authorization;

        // if(!authHeader || !authHeader.startsWith("Bearer ")){
        //     return res.status(401).json({
        //         message: "User not loggedIn"
        //     });
        // }

        if (!token) {
            return res.status(401).json({
                message: "User not logged in"
            });
        }
        
        // const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;
        next();

    } catch (err) {
        console.error("Not Authorized", err);
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}

export default authMiddleware;