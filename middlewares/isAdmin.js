// middlewares/isAdmin.js

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: "Accès réservé à l'administrateur" });
  }
};

// ✅ Export ESM
export default isAdmin;