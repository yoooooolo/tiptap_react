import { useState, useCallback } from 'react'

export interface CollabUser {
  name: string
  color: string
}

const COLORS = [
  '#958DF1', '#F98181', '#FBBC88',
  '#70CFF8', '#94FADB', '#B9F18D', '#F9A8D4',
]

const ADJECTIVES = ['快乐的', '聪明的', '勤劳的', '活泼的', '冷静的', '勇敢的', '温柔的']
const ANIMALS = ['熊猫', '狐狸', '老虎', '企鹅', '猫咪', '兔子', '海豚']

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function createGuestUser(): CollabUser {
  return {
    name: `${randomItem(ADJECTIVES)}${randomItem(ANIMALS)}`,
    color: randomItem(COLORS),
  }
}

function loadUser(): CollabUser {
  try {
    const raw = localStorage.getItem('collab-user')
    if (raw) {
      const parsed = JSON.parse(raw) as CollabUser
      if (parsed.name && parsed.color) return parsed
    }
  } catch {
    // ignore
  }
  const guest = createGuestUser()
  localStorage.setItem('collab-user', JSON.stringify(guest))
  return guest
}

export function useCollabUser() {
  const [user, setUserState] = useState<CollabUser>(loadUser)

  const setUser = useCallback((name: string, color?: string) => {
    const updated: CollabUser = { name: name.trim() || user.name, color: color ?? user.color }
    localStorage.setItem('collab-user', JSON.stringify(updated))
    setUserState(updated)
  }, [user.name, user.color])

  const setColor = useCallback((color: string) => {
    const updated: CollabUser = { ...user, color }
    localStorage.setItem('collab-user', JSON.stringify(updated))
    setUserState(updated)
  }, [user])

  return { user, setUser, setColor }
}
