/**
 * @file pages/Home.tsx
 * @description 首页 - 富文本编辑器（支持实时协作）
 */

import { useEffect, useState } from 'react'
import { HocuspocusProvider, HocuspocusProviderWebsocket } from '@hocuspocus/provider'
import { RichEditor } from '../components/editor/RichEditor'
import { CollaborationStatus } from '../components/editor/CollaborationStatus'
import { useCollabUser } from '../hooks/useCollabUser'

const HOCUSPOCUS_URL = 'ws://localhost:8000'
const DOCUMENT_NAME = 'default'

export default function Home() {
  const [socket, setSocket] = useState<HocuspocusProviderWebsocket | null>(null)
  const [provider, setProvider] = useState<HocuspocusProvider | null>(null)
  const { user, setUser } = useCollabUser()

  // 第一步：创建 socket（与 hocuspocus demo 保持一致，在 effect 内创建并清理）
  useEffect(() => {
    const ws = new HocuspocusProviderWebsocket({ url: HOCUSPOCUS_URL })
    setSocket(ws)
    return () => {
      ws.destroy()
    }
  }, [])

  // 第二步：socket 就绪后创建 provider
  useEffect(() => {
    if (!socket) return
    const p = new HocuspocusProvider({
      websocketProvider: socket,
      name: DOCUMENT_NAME,
    })
    p.attach()
    setProvider(p)
    return () => {
      p.destroy()
    }
  }, [socket])

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Tiptap 富文本编辑器</h1>
        <p>实时协作编辑 · 连接至 {HOCUSPOCUS_URL}</p>
      </header>
      <main className="app-main">
        {provider ? (
          <>
            <CollaborationStatus
              provider={provider}
              user={user}
              onUserChange={setUser}
            />
            <RichEditor provider={provider} user={user} />
          </>
        ) : (
          <div className="collab-connecting">正在连接协作服务器...</div>
        )}
      </main>
    </div>
  )
}
