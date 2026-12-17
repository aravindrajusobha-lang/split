import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { io } from 'socket.io-client'
import { api } from '../services/api'

export default function RealtimeSync() {
  const dispatch = useDispatch()

  useEffect(() => {
    if (import.meta.env.VITE_USE_MOCKS === 'true') return undefined

    const socketUrl = import.meta.env.VITE_SOCKET_URL || undefined
    const socket = io(socketUrl, { reconnection: true })
    socket.on('household:updated', ({ householdId }) => {
      dispatch(api.util.invalidateTags([
        'Households',
        { type: 'Household', id: householdId },
        { type: 'Bills', id: householdId },
        { type: 'Payments', id: householdId },
        { type: 'Reports', id: householdId },
      ]))
    })

    return () => socket.disconnect()
  }, [dispatch])

  return null
}
