/**
 * @file pages/About.tsx
 * @description 关于页组件，展示项目技术栈信息
 */

import { Link } from 'react-router-dom'

/**
 * 关于页
 *
 * 介绍项目所使用的核心技术栈：Vite、React 18、TypeScript、React Router v6、Axios。
 */
export default function About() {
  return (
    <div style={{ padding: '40px', textAlign: 'center' }}>
      <h1>关于页面</h1>
      <p>这是一个使用 Vite + React 18 + TypeScript 构建的项目</p>
      <p>路由使用 React Router v6，请求工具使用 Axios</p>
      <nav style={{ marginTop: '20px', display: 'flex', gap: '16px', justifyContent: 'center' }}>
        <Link to="/">首页</Link>
        <Link to="/about">关于</Link>
      </nav>
    </div>
  )
}
