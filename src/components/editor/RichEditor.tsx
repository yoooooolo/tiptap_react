import React, { useEffect, useRef, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Table, TableRow, TableHeader, TableCell } from '@tiptap/extension-table'
import TextAlign from '@tiptap/extension-text-align'
import Underline from '@tiptap/extension-underline'
import Highlight from '@tiptap/extension-highlight'
import { TableControlsExtension } from '../../extensions/TableControlsExtension'
import { Toolbar } from './Toolbar'
import { TableControls } from './TableControls'
import { TableMergeBar } from './TableMergeBar'
import './editor.css'

export const RichEditor: React.FC = () => {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [editorMounted, setEditorMounted] = useState(false)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // 不使用 StarterKit 内置的 heading，保持默认
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Underline,
      Highlight,
      TableControlsExtension,
    ],
    content: `
      <h2>欢迎使用富文本编辑器</h2>
      <p>这是一个基于 <strong>Tiptap</strong> 的富文本编辑器，支持表格、格式化等功能。</p>
      <p>点击工具栏中的 <strong>⊞ 表格</strong> 按钮，悬停选择行列数来插入表格。</p>
    `,
    onUpdate: () => setEditorMounted(true),
    onCreate: () => setEditorMounted(true),
  })

  // 点击编辑器外部时关闭可能的弹窗（不影响表格控制）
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
