import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Editor } from '@tiptap/react'

interface TableControlsProps {
  editor: Editor
}

interface ColInfo {
  left: number   // 相对 overlay 的 left
  width: number
  index: number
}

interface RowInfo {
  top: number    // 相对 overlay 的 top
  height: number
  index: number
}

interface GapInfo {
  pos: number    // 相对 overlay，列间 = left px，行间 = top px
  index: number  // 在第 index 列/行之后插入
}

interface TableData {
  tableEl: HTMLElement
  top: number
  left: number
  width: number
  height: number
  cols: ColInfo[]
  rows: RowInfo[]
  colGaps: GapInfo[]
  rowGaps: GapInfo[]
}

function getEditorDom(editor: Editor): HTMLElement | null {
  try {
    if (editor.isDestroyed) return null
    return editor.view?.dom ?? null
  } catch {
    return null
  }
}

/** 解析表格的行列位置信息 */
function parseTableLayout(tableEl: HTMLElement, layerRect: DOMRect): TableData {
  const tableRect = tableEl.getBoundingClientRect()
  const top = tableRect.top - layerRect.top
  const left = tableRect.left - layerRect.left

  // 取第一行的所有单元格来计算列宽
  const firstRow = tableEl.querySelector('tr')
  const cols: ColInfo[] = []
  const colGaps: GapInfo[] = []

  if (firstRow) {
    const cells = Array.from(firstRow.querySelectorAll('th, td')) as HTMLElement[]
    cells.forEach((cell, i) => {
      const r = cell.getBoundingClientRect()
      const cellLeft = r.left - tableRect.left
      cols.push({ left: cellLeft, width: r.width, index: i })
      if (i < cells.length - 1) {
        // 列间隙：在这一列右边缘
        colGaps.push({ pos: cellLeft + r.width, index: i })
      }
    })
  }

  // 行
  const rows: RowInfo[] = []
  const rowGaps: GapInfo[] = []
  const allRows = Array.from(tableEl.querySelectorAll('tr')) as HTMLElement[]
  allRows.forEach((row, i) => {
    const r = row.getBoundingClientRect()
    const rowTop = r.top - tableRect.top
    rows.push({ top: rowTop, height: r.height, index: i })
    if (i < allRows.length - 1) {
      rowGaps.push({ pos: rowTop + r.height, index: i })
    }
  })

  return { tableEl, top, left, width: tableRect.width, height: tableRect.height, cols, rows, colGaps, rowGaps }
}

/** 聚焦到指定列的第一个单元格 */
function focusCell(editor: Editor, tableEl: HTMLElement, rowIndex: number, colIndex: number) {
  try {
    const rows = tableEl.querySelectorAll('tr')
    const row = rows[Math.min(rowIndex, rows.length - 1)]
    if (!row) return
    const cells = row.querySelectorAll('th, td')
    const cell = cells[Math.min(colIndex, cells.length - 1)]
    if (!cell) return
    const pos = editor.view.posAtDOM(cell, 0)
    editor.chain().setTextSelection(pos + 1).run()
  } catch { /* ignore */ }
}

const COL_HEADER_H = 16  // 列头高度
const ROW_HEADER_W = 16  // 行头宽度

export const TableControls: React.FC<TableControlsProps> = ({ editor }) => {
  const [tables, setTables] = useState<TableData[]>([])
  const layerRef = useRef<HTMLDivElement>(null)
  const resizeObRef = useRef<ResizeObserver | null>(null)

  // 每个表格各自的悬停列/行索引
  const [hoveredCol, setHoveredCol] = useState<Record<number, number>>({})
  const [hoveredRow, setHoveredRow] = useState<Record<number, number>>({})
  const [activeColMenu, setActiveColMenu] = useState<{ tIdx: number; colIdx: number } | null>(null)
  const [activeRowMenu, setActiveRowMenu] = useState<{ tIdx: number; rowIdx: number } | null>(null)

  const updatePositions = useCallback(() => {
    const editorDom = getEditorDom(editor)
    if (!editorDom || !layerRef.current) return
    const layerRect = layerRef.current.getBoundingClientRect()
    const tableEls = editorDom.querySelectorAll('table')
    const result: TableData[] = []
    tableEls.forEach(el => result.push(parseTableLayout(el as HTMLElement, layerRect)))
    setTables(result)
  }, [editor])

  useEffect(() => {
    if (!editor) return
    editor.on('update', updatePositions)
    editor.on('selectionUpdate', updatePositions)
    editor.on('focus', updatePositions)
    editor.on('blur', updatePositions)

    const timer = setTimeout(() => {
      updatePositions()
      const editorDom = getEditorDom(editor)
      if (editorDom) {
        resizeObRef.current = new ResizeObserver(updatePositions)
        resizeObRef.current.observe(editorDom)
      }
    }, 100)

    return () => {
      clearTimeout(timer)
      editor.off('update', updatePositions)
      editor.off('selectionUpdate', updatePositions)
      editor.off('focus', updatePositions)
      editor.off('blur', updatePositions)
      resizeObRef.current?.disconnect()
    }
  }, [editor, updatePositions])

  // 关闭菜单
  useEffect(() => {
    const close = () => { setActiveColMenu(null); setActiveRowMenu(null) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const run = (tableEl: HTMLElement, rowIdx: number, colIdx: number, action: () => void) => {
    focusCell(editor, tableEl, rowIdx, colIdx)
    setTimeout(() => { action(); setTimeout(updatePositions, 50) }, 10)
  }

  return (
    <div ref={layerRef} className="tc-layer">
      {tables.map((t, tIdx) => (
        <div
          key={tIdx}
          className="tc-overlay"
          style={{ left: t.left, top: t.top, width: t.width, height: t.height }}
        >

          {/* ── 列头区（表格上方一条细带） ── */}
          {t.cols.map(col => {
            const isHover = hoveredCol[tIdx] === col.index
            const menuOpen = activeColMenu?.tIdx === tIdx && activeColMenu.colIdx === col.index
            return (
              <div
                key={col.index}
                className={`tc-col-header ${isHover || menuOpen ? 'hovered' : ''}`}
                style={{ left: col.left, width: col.width, top: -COL_HEADER_H, height: COL_HEADER_H }}
                onMouseEnter={() => setHoveredCol(p => ({ ...p, [tIdx]: col.index }))}
                onMouseLeave={() => setHoveredCol(p => { const n = { ...p }; delete n[tIdx]; return n })}
                onClick={e => { e.stopPropagation(); setActiveColMenu({ tIdx, colIdx: col.index }); setActiveRowMenu(null) }}
              >
                <span className="tc-col-header-dot" />
                {/* 列操作菜单 */}
                {menuOpen && (
                  <div className="tc-menu" onMouseDown={e => e.stopPropagation()}>
                    <button onMouseDown={() => { run(t.tableEl, 0, col.index, () => editor.chain().focus().addColumnBefore().run()); setActiveColMenu(null) }}>
                      ← 左侧插入列
                    </button>
                    <button onMouseDown={() => { run(t.tableEl, 0, col.index, () => editor.chain().focus().addColumnAfter().run()); setActiveColMenu(null) }}>
                      右侧插入列 →
                    </button>
                    <div className="tc-menu-divider" />
                    <button onMouseDown={() => {
                      // 选中整列后合并
                      run(t.tableEl, 0, col.index, () => {
                        editor.chain().focus().selectColumn().mergeCells().run()
                      })
                      setActiveColMenu(null)
                    }}>
                      ⊞ 合并整列单元格
                    </button>
                    <div className="tc-menu-divider" />
                    <button className="danger" onMouseDown={() => { run(t.tableEl, 0, col.index, () => editor.chain().focus().deleteColumn().run()); setActiveColMenu(null) }}>
                      删除此列
                    </button>
                  </div>
                )}
              </div>
            )
          })}

          {/* ── 行头区（表格左侧一条细带） ── */}
          {t.rows.map(row => {
            const isHover = hoveredRow[tIdx] === row.index
            const menuOpen = activeRowMenu?.tIdx === tIdx && activeRowMenu.rowIdx === row.index
            return (
              <div
                key={row.index}
                className={`tc-row-header ${isHover || menuOpen ? 'hovered' : ''}`}
                style={{ top: row.top, height: row.height, left: -ROW_HEADER_W, width: ROW_HEADER_W }}
                onMouseEnter={() => setHoveredRow(p => ({ ...p, [tIdx]: row.index }))}
                onMouseLeave={() => setHoveredRow(p => { const n = { ...p }; delete n[tIdx]; return n })}
                onClick={e => { e.stopPropagation(); setActiveRowMenu({ tIdx, rowIdx: row.index }); setActiveColMenu(null) }}
              >
                <span className="tc-row-header-dot" />
                {/* 行操作菜单 */}
                {menuOpen && (
                  <div className="tc-menu tc-menu-row" onMouseDown={e => e.stopPropagation()}>
                    <button onMouseDown={() => { run(t.tableEl, row.index, 0, () => editor.chain().focus().addRowBefore().run()); setActiveRowMenu(null) }}>
                      ↑ 上方插入行
                    </button>
                    <button onMouseDown={() => { run(t.tableEl, row.index, 0, () => editor.chain().focus().addRowAfter().run()); setActiveRowMenu(null) }}>
                      ↓ 下方插入行
                    </button>
                    <div className="tc-menu-divider" />
                    <button onMouseDown={() => {
                      run(t.tableEl, row.index, 0, () => {
                        editor.chain().focus().selectRow().mergeCells().run()
                      })
                      setActiveRowMenu(null)
                    }}>
                      ⊞ 合并整行单元格
                    </button>
                    <div className="tc-menu-divider" />
                    <button className="danger" onMouseDown={() => { run(t.tableEl, row.index, 0, () => editor.chain().focus().deleteRow().run()); setActiveRowMenu(null) }}>
                      删除此行
                    </button>
                  </div>
                )}
              </div>
            )
          })}

          {/* ── 列间插入线 ── */}
          {t.colGaps.map(gap => (
            <div
              key={gap.index}
              className="tc-col-gap"
              style={{ left: gap.pos - 1, top: 0, height: t.height }}
              onClick={e => {
                e.stopPropagation()
                run(t.tableEl, 0, gap.index, () => editor.chain().focus().addColumnAfter().run())
              }}
            >
              <div className="tc-gap-line" />
              <button className="tc-gap-btn" title="插入列">+</button>
            </div>
          ))}

          {/* ── 行间插入线 ── */}
          {t.rowGaps.map(gap => (
            <div
              key={gap.index}
              className="tc-row-gap"
              style={{ top: gap.pos - 1, left: 0, width: t.width }}
              onClick={e => {
                e.stopPropagation()
                run(t.tableEl, gap.index, 0, () => editor.chain().focus().addRowAfter().run())
              }}
            >
              <div className="tc-gap-line" />
              <button className="tc-gap-btn" title="插入行">+</button>
            </div>
          ))}

          {/* ── 右侧末尾加列 ── */}
          <div
            className="tc-add-col"
            style={{ left: t.width, top: 0, height: t.height }}
            onClick={e => {
              e.stopPropagation()
              run(t.tableEl, 0, t.cols.length - 1, () => editor.chain().focus().addColumnAfter().run())
            }}
          >
            <button className="tc-add-btn" title="添加列">+</button>
          </div>

          {/* ── 底部末尾加行 ── */}
          <div
            className="tc-add-row"
            style={{ top: t.height, left: 0, width: t.width }}
            onClick={e => {
              e.stopPropagation()
              run(t.tableEl, t.rows.length - 1, 0, () => editor.chain().focus().addRowAfter().run())
            }}
          >
            <button className="tc-add-btn" title="添加行">+</button>
          </div>

          {/* ── 右上角删除表格 ── */}
          <button
            className="tc-delete-table"
            title="删除表格"
            onMouseDown={e => e.stopPropagation()}
            onClick={e => {
              e.stopPropagation()
              run(t.tableEl, 0, 0, () => editor.chain().focus().deleteTable().run())
            }}
          >✕</button>
        </div>
      ))}
    </div>
  )
}
