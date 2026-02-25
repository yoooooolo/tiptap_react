import React, { useEffect, useRef, useState } from 'react'
import type { HocuspocusProvider, onStatusParameters, onUnsyncedChangesParameters } from '@hocuspocus/provider'
import type { CollabUser } from '../../hooks/useCollabUser'

const COLORS = [
  '#958DF1', '#F98181', '#FBBC88',
  '#70CFF8', '#94FADB', '#B9F18D', '#F9A8D4',
]

interface CollaborationStatusProps {
  provider: HocuspocusProvider
  user: CollabUser
  onUserChange: (name: string, color?: string) => void
}

export const CollaborationStatus: React.FC<CollaborationStatusProps> = ({
  provider,
  user,
  onUserChange,
}) => {
  const [socketStatus, setSocketStatus] = useState<string>(
    provider.configuration.websocketProvider.status
  )
  const [unsyncedChanges, setUnsyncedChanges] = useState(0)
  const [editing, setEditing] = useState(false)
  const [nameInput, setNameInput] = useState(user.name)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleStatus = (data: onStatusParameters) => setSocketStatus(data.status)
    const handleUnsynced = (data: onUnsyncedChangesParameters) => setUnsyncedChanges(data.number)

    provider.configuration.websocketProvider.on('status', handleStatus)
    provider.on('unsyncedChanges', handleUnsynced)

    return () => {
      provider.configuration.websocketProvider.off('status', handleStatus)
      provider.off('unsyncedChanges', handleUnsynced)
    }
  }, [provider])

  useEffect(() => {
    if (editing) {
      setNameInput(user.name)
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editing, user.name])

  const commitName = () => {
    onUserChange(nameInput)
    setEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') commitName()
    if (e.key === 'Escape') setEditing(false)
  }

  const statusDot: Record<string, string> = {
    connected: '#16a34a',
    connecting: '#d97706',
    disconnected: '#dc2626',
  }
  const statusText: Record<string, string> = {
    connected: '已连接',
    connecting: '连接中',
    disconnected: '已断开',
  }
  const dotColor = statusDot[socketStatus] ?? '#9ca3af'

  return (
    <div className="collab-status-bar">
      {/* 左侧：用户身份 */}
      <div className="collab-user-area">
        {/* 颜色选择器 */}
        <div className="collab-color-picker">
          <div
            className="collab-user-avatar"
            style={{ background: user.color }}
            title="点击换颜色"
          >
            {user.name.slice(0, 1)}
          </div>
          <div className="collab-color-palette">
            {COLORS.map(c => (
              <button
                key={c}
                className={`collab-color-dot ${c === user.color ? 'active' : ''}`}
                style={{ background: c }}
                onClick={() => onUserChange(user.name, c)}
              />
            ))}
          </div>
        </div>

        {/* 用户名（点击编辑） */}
        {editing ? (
          <input
            ref={inputRef}
            className="collab-name-input"
            value={nameInput}
            onChange={e => setNameInput(e.target.value)}
            onBlur={commitName}
            onKeyDown={handleKeyDown}
            maxLength={20}
          />
        ) : (
          <span
            className="collab-user-name"
            onClick={() => setEditing(true)}
            title="点击修改昵称"
          >
            {user.name}
            <span className="collab-edit-icon">✎</span>
          </span>
        )}
      </div>

      {/* 中间：连接状态 */}
      <div className="collab-status-left">
        <span className="collab-status-dot" style={{ background: dotColor }} />
        <span className="collab-status-label" style={{ color: dotColor }}>
          {statusText[socketStatus] ?? socketStatus}
        </span>
        {unsyncedChanges > 0 && (
          <>
            <span className="collab-status-sep">·</span>
            <span className="collab-status-unsynced">{unsyncedChanges} 条未同步</span>
          </>
        )}
      </div>

      {/* 右侧：连接控制 */}
      <div className="collab-status-actions">
        <button
          className="collab-btn collab-btn-danger"
          onClick={() => provider.configuration.websocketProvider.disconnect()}
          disabled={socketStatus === 'disconnected'}
        >
          断开
        </button>
        <button
          className="collab-btn collab-btn-success"
          onClick={() => provider.configuration.websocketProvider.connect()}
          disabled={socketStatus === 'connected'}
        >
          连接
        </button>
      </div>
    </div>
  )
}
