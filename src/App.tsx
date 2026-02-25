import { useEffect, useState } from 'react'
import { HocuspocusProvider, HocuspocusProviderWebsocket } from '@hocuspocus/provider'
import './App.css'
import { RichEditor } from './components/editor/RichEditor'
import { CollaborationStatus } from './components/editor/CollaborationStatus'

const HOCUSPOCUS_URL = 'ws://localhost:1234'
const DOCUMENT_NAME = 'default'

const socket = new HocuspocusProviderWebsocket({ url: HOCUSPOCUS_URL })

function App() {
  const [provider, setProvider] = useState<HocuspocusProvider | null>(null)

  useEffect(() => {
    const p = new HocuspocusProvider({
      websocketProvider: socket,
      name: DOCUMENT_NAME,
    })
    p.attach()
    setProvider(p)

    return () => {
      p.destroy()
    }
  }, [])

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Tiptap 富文本编辑器</h1>
        <p>实时协作编辑 · 连接至 {HOCUSPOCUS_URL}</p>
      </header>
      <main className="app-main">
        {provider ? (
          <>
            <CollaborationStatus provider={provider} />
            <RichEditor provider={provider} />
          </>
        ) : (
          <div className="collab-connecting">正在连接协作服务器...</div>
        )}
      </main>
    </div>
  )
}

export default App
