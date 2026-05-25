import jwt from 'jsonwebtoken'

// Xác thực JWT từ cookie httpOnly hoặc Authorization header Bearer
export default function auth(req, res, next) {
  let token = req.cookies?.token

  if (!token) {
    const header = req.headers.authorization
    if (header && header.startsWith('Bearer ')) {
      token = header.split(' ')[1]
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'No token provided' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()
  } catch {
    return res.status(401).json({ message: 'Invalid token' })
  }
}
