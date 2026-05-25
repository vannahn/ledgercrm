// Hook tiện lợi để truy cập AuthContext
import { useContext } from 'react'
import { AuthContext } from '../contexts/AuthContext'

export default function useAuth() {
  return useContext(AuthContext)
}
