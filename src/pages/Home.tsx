/**
 * @file pages/Home.tsx
 * @description 首页 - 富文本编辑器
 */

import { RichEditor } from '../components/editor/RichEditor'

export default function Home() {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Tiptap 富文本编辑器</h1>
        <p>支持表格插入与行列管理，悬停表格可显示控制按钮</p>
      </header>
      <main className="app-main">
        <RichEditor />
      </main>
    </div>
  )
}
