import React, { useEffect, useRef, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Table, TableRow, TableHeader, TableCell } from '@tiptap/extension-table'
import TextAlign from '@tiptap/extension-text-align'
import Highlight from '@tiptap/extension-highlight'
import { Collaboration } from '@tiptap/extension-collaboration'
import { CollaborationCaret } from '@tiptap/extension-collaboration-caret'
import type { HocuspocusProvider } from '@hocuspocus/provider'
import type { CollabUser } from '../../hooks/useCollabUser'
import { TableControlsExtension } from '../../extensions/TableControlsExtension'
import { Toolbar } from './Toolbar'
import { TableControls } from './TableControls'
import { TableMergeBar } from './TableMergeBar'
import './editor.css'

interface RichEditorProps {
  provider?: HocuspocusProvider
  user?: CollabUser
}

export const RichEditor: React.FC<RichEditorProps> = ({ provider, user }) => {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [editorMounted, setEditorMounted] = useState(false)

  const collaborationExtensions = provider && user
    ? [
        Collaboration.configure({ document: provider.document }),
        // user 在初始化时写入 awareness，后续改名/换色通过 awareness 实时同步
        CollaborationCaret.configure({ provider, user }),
      ]
    : []

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        undoRedo: provider ? false : undefined,
      }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Highlight,
      TableControlsExtension,
      ...collaborationExtensions,
    ],
    content: provider
      ? undefined
      : `
      <h2>欢迎使用富文本编辑器</h2>
      <p>这是一个基于 <strong>Tiptap</strong> 的富文本编辑器，支持表格、格式化等功能。</p>
      <p>点击工具栏中的 <strong>⊞ 表格</strong> 按钮，悬停选择行列数来插入表格。</p>
    `,
    onUpdate: () => setEditorMounted(true),
    onCreate: () => setEditorMounted(true),
  })

  // 用户信息变化时实时同步到 awareness，其他协作者立即看到新名字/颜色
  useEffect(() => {
    if (!provider || !user) return
    provider.awareness?.setLocalStateField('user', user)
  }, [provider, user])

  useEffect(() => {
    return () => {
      editor?.destroy()
    }
  }, [editor])

  return (
    <div className="rich-editor-container">
      <Toolbar editor={editor} />
      <div className="editor-wrapper" ref={wrapperRef}>
        <EditorContent editor={editor} className="editor-content" />
        {editor && editorMounted && <TableControls editor={editor} />}
        {editor && editorMounted && <TableMergeBar editor={editor} />}
      </div>
    </div>
  )
}
