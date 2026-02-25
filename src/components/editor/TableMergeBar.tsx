import React, { useEffect, useState } from 'react'
import { Editor } from '@tiptap/react'
import { CellSelection } from '@tiptap/pm/tables'

interface BarState {
  visible: boolean
  x: number
  y: number
  canMerge: boolean
  canSplit: boolean
  /** 单格拆分模式：光标在合并格内，显示更小的拆分徽标 */
  splitOnly: boolean
}

function getEditorDom(editor: Editor): HTMLElement | null {
  try {
    if (editor.isDestroyed) return null
    return editor.view?.dom ?? null
  } catch {
    return null
  }
}

/** 获取光标所在的 td/th 元素 */
function getCurrentCellEl(editor: Editor): HTMLElement | null {
  try {
    const { $from } = editor.state.selection
    for (let d = $from.depth; d >= 0; d--) {
      const node = $from.node(d)
      if (node.type.name === 'tableCell' || node.type.name === 'tableHeader') {
        return editor.view.nodeDOM($from.before(d)) as HTMLElement | null
      }
    }
  } catch { /* ignore */ }
  return null
}

export const TableMergeBar: React.FC<{ editor: Editor }> = ({ editor }) => {
  const [bar, setBar] = useState<BarState>({
    visible: false, x: 0, y: 0, canMerge: false, canSplit: false, splitOnly: false,
  })

  useEffect(() => {
    if (!editor) return

    const update = () => {
      const editorDom = getEditorDom(editor)
      if (!editorDom) return

      const wrapperEl = editorDom.closest('.editor-wrapper') as HTMLElement
      const wrapperRect = wrapperEl?.getBoundingClientRect() ?? { top: 0, left: 0 }

      const { selection } = editor.state
      const isCellSel = selection instanceof CellSelection

      // ── 情况 A：CellSelection（框选了多个格子）──
      if (isCellSel) {
        const cellSel = selection as CellSelection
        const cells: Element[] = []
        cellSel.forEachCell((_, pos) => {
          const dom = editor.view.nodeDOM(pos)
          if (dom) cells.push(dom as Element)
        })

        if (cells.length < 1) { setBar(b => ({ ...b, visible: false })); return }

        const canMerge = editor.can().mergeCells()
        const canSplit = editor.can().splitCell()

        if (!canMerge && !canSplit) { setBar(b => ({ ...b, visible: false })); return }

        // 工具条挂在最后一个格右上角
        const anchor = cells[cells.length - 1]
        const rect = anchor.getBoundingClientRect()
        setBar({
          visible: true,
          x: rect.right - wrapperRect.left + 8,
          y: rect.top - wrapperRect.top,
          canMerge,
          canSplit,
          splitOnly: false,
        })
        return
      }

      // ── 情况 B：普通光标，检查当前格是否是合并格 ──
      const canSplit = editor.can().splitCell()
      if (canSplit) {
        const cellEl = getCurrentCellEl(editor)
        if (cellEl) {
          const rect = cellEl.getBoundingClientRect()
          setBar({
            visible: true,
            // 小徽标贴在单元格右上角内侧
            x: rect.right - wrapperRect.left - 28,
            y: rect.top - wrapperRect.top + 4,
            canMerge: false,
            canSplit: true,
            splitOnly: true,
          })
          return
        }
      }

      setBar(b => ({ ...b, visible: false }))
    }

    editor.on('selectionUpdate', update)
    editor.on('update', update)

    return () => {
      editor.off('selectionUpdate', update)
      editor.off('update', update)
    }
  }, [editor])

  if (!bar.visible) return null

  // 单格拆分：只显示一个小图标徽标，不显示文字
  if (bar.splitOnly) {
    return (
      <button
        className="tc-split-badge"
        style={{ left: bar.x, top: bar.y }}
        title="拆分合并的单元格"
        onMouseDown={e => e.preventDefault()}
        onClick={() => editor.chain().focus().splitCell().run()}
      >
        <SplitIcon />
      </button>
    )
  }

  return (
    <div
      className="tc-merge-bar"
      style={{ left: bar.x, top: bar.y }}
      onMouseDown={e => e.preventDefault()}
    >
      {bar.canMerge && (
        <button
          className="tc-merge-btn"
          title="合并选中单元格"
          onClick={() => editor.chain().focus().mergeCells().run()}
        >
          <MergeIcon /> 合并单元格
        </button>
      )}
      {bar.canSplit && (
        <button
          className="tc-merge-btn"
          title="拆分单元格"
          onClick={() => editor.chain().focus().splitCell().run()}
        >
          <SplitIcon /> 拆分单元格
        </button>
      )}
    </div>
  )
}

const MergeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
    <rect x="1" y="1" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4"/>
    <rect x="8" y="1" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4"/>
    <rect x="1" y="8" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4"/>
    <rect x="8" y="8" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4"/>
    <path d="M5.5 3.5H8.5M5.5 10.5H8.5M3.5 5.5V8.5M10.5 5.5V8.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
  </svg>
)

const SplitIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
    <rect x="1" y="1" width="12" height="12" rx="1" stroke="currentColor" strokeWidth="1.4"/>
    <path d="M7 2V12M2 7H12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
  </svg>
)
