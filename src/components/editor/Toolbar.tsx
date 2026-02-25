import React, { useRef, useState } from 'react'
import { Editor } from '@tiptap/react'
import { InsertTableModal } from './InsertTableModal'

interface ToolbarProps {
  editor: Editor | null
}

export const Toolbar: React.FC<ToolbarProps> = ({ editor }) => {
  const [showTablePicker, setShowTablePicker] = useState(false)
  const tablePickerRef = useRef<HTMLDivElement>(null)

  if (!editor) return null

  const insertTable = (rows: number, cols: number) => {
    editor.chain().focus().insertTable({ rows, cols, withHeaderRow: true }).run()
  }

  const btn = (active: boolean, disabled: boolean, onClick: () => void, title: string, children: React.ReactNode) => (
    <button
      className={`toolbar-btn ${active ? 'active' : ''}`}
      disabled={disabled}
      onClick={onClick}
      title={title}
    >
      {children}
    </button>
  )

  return (
    <div className="toolbar">
      {/* 撤销/重做 */}
      {btn(false, !editor.can().undo(), () => editor.chain().focus().undo().run(), '撤销', '↩')}
      {btn(false, !editor.can().redo(), () => editor.chain().focus().redo().run(), '重做', '↪')}

      <div className="toolbar-divider" />

      {/* 标题 */}
      {([1, 2, 3] as const).map(level => (
        <button
          key={level}
          className={`toolbar-btn ${editor.isActive('heading', { level }) ? 'active' : ''}`}
          onClick={() => editor.chain().focus().toggleHeading({ level }).run()}
          title={`标题${level}`}
        >
          H{level}
        </button>
      ))}

      <div className="toolbar-divider" />

      {/* 文字格式 */}
      {btn(editor.isActive('bold'), false, () => editor.chain().focus().toggleBold().run(), '加粗', <b>B</b>)}
      {btn(editor.isActive('italic'), false, () => editor.chain().focus().toggleItalic().run(), '斜体', <i>I</i>)}
      {btn(editor.isActive('underline'), false, () => editor.chain().focus().toggleUnderline().run(), '下划线', <u>U</u>)}
      {btn(editor.isActive('strike'), false, () => editor.chain().focus().toggleStrike().run(), '删除线', <s>S</s>)}
      {btn(editor.isActive('highlight'), false, () => editor.chain().focus().toggleHighlight().run(), '高亮', '🖊')}
      {btn(editor.isActive('code'), false, () => editor.chain().focus().toggleCode().run(), '行内代码', <code>{'<>'}</code>)}

      <div className="toolbar-divider" />

      {/* 对齐 */}
      {btn(editor.isActive({ textAlign: 'left' }), false, () => editor.chain().focus().setTextAlign('left').run(), '左对齐', '≡')}
      {btn(editor.isActive({ textAlign: 'center' }), false, () => editor.chain().focus().setTextAlign('center').run(), '居中', '≡')}
      {btn(editor.isActive({ textAlign: 'right' }), false, () => editor.chain().focus().setTextAlign('right').run(), '右对齐', '≡')}

      <div className="toolbar-divider" />

      {/* 列表 */}
      {btn(editor.isActive('bulletList'), false, () => editor.chain().focus().toggleBulletList().run(), '无序列表', '• ≡')}
      {btn(editor.isActive('orderedList'), false, () => editor.chain().focus().toggleOrderedList().run(), '有序列表', '1. ≡')}
      {btn(editor.isActive('blockquote'), false, () => editor.chain().focus().toggleBlockquote().run(), '引用', '❝')}
      {btn(editor.isActive('codeBlock'), false, () => editor.chain().focus().toggleCodeBlock().run(), '代码块', '{ }')}

      <div className="toolbar-divider" />

      {/* 表格插入按钮 */}
      <div className="toolbar-table-wrapper" ref={tablePickerRef}>
        <button
          className={`toolbar-btn ${showTablePicker ? 'active' : ''}`}
          title="插入表格"
          onClick={() => setShowTablePicker(v => !v)}
        >
          ⊞ 表格
        </button>
        {showTablePicker && (
          <InsertTableModal
            onInsert={insertTable}
            onClose={() => setShowTablePicker(false)}
          />
        )}
      </div>
    </div>
  )
}
