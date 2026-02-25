/**
 * @file main.tsx
 * @description 应用入口文件
 *
 * 使用 React 18 的 `createRoot` API 挂载应用，
 * 并通过 `RouterProvider` 注入路由配置。
 * `StrictMode` 在开发环境下启用额外检查，不影响生产构建。
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import router from './router'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
