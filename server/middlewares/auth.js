export const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const token = authHeader.split(' ')[1];
    
    if (!token || token === 'null' || token === 'undefined') {
      return res.status(401).json({ success: false, message: "Invalid authentication token" });
    }

    req.token = token;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error.message);
    res.status(401).json({ success: false, message: "Authentication failed" });
  }
};
