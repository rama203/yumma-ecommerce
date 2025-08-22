import jwt from 'jsonwebtoken'
import User from '../models/user.model.js' // attention au .js à la fin

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token manquant ou invalide' })
  }

  const token = authHeader.split(' ')[1]

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const user = await User.findById(decoded.id)
    if (!user) {
      return res.status(401).json({ message: 'Utilisateur non trouvé.' })
    }

    req.user = user
    next()
  } catch (error) {
    return res.status(403).json({ message: 'Token invalide ou expiré' })
  }
}

export default authMiddleware