const jwt = require("jsonwebtoken");

function autenticar(req, res, next) {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Token não fornecido" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, role }
    next();
  } catch (err) {
    res.status(403).json({ error: "Token inválido" });
  }
}

function autorizar(...allowedRoles) {
  return (req, res, next) => {
    const userRole = req.user.role || req.user.cargo; 
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ error: "Acesso negado" });
    }
    next();
  };
}



module.exports = { autenticar, autorizar };
