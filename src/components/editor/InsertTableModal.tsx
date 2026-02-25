import React, { useState } from 'react'

interface InsertTableModalProps {
  onInsert: (rows: number, cols: number) => void
  onClose: () => void
}

export const InsertTableModal: React.FC<InsertTableModalProps> = ({ onInsert, onClose }) => {
  const [hoveredRow, setHoveredRow] = useState(0)
  const [hoveredCol, setHoveredCol] = useState(0)
  const MAX = 10

  const handleInsert = () => {
    if (hoveredRow > 0 && hoveredCol > 0) {
      onInsert(hoveredRow, hoveredCol)
      onClose()
    }
  }

  return (
    <div className="insert-table-modal" onMouseLeave={() => { setHoveredRow(0); setHoveredCol(0) }}>
      <div className="insert-table-grid">
        {Array.from({ length: MAX }).map((_, r) =>
          Array.from({ length: MAX }).map((_, c) => (
            <div
              key={`${r}-${c}`}
              className={`grid-cell ${r < hoveredRow && c < hoveredCol ? 'active' : ''}`}
              onMouseEnter={() => { setHoveredRow(r + 1); setHoveredCol(c + 1) }}
              onClick={handleInsert}
            />
          ))
        )}
      </div>
      <div className="insert-table-label">
        {hoveredRow > 0 && hoveredCol > 0
          ? `${hoveredRow} × ${hoveredCol}`
          : '悬停选择行列数'}
      </div>
    </div>
  )
}
