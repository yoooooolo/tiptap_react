/**
 * @file pages/NotFound.tsx
 * @description 404 页面组件，用于匹配所有未定义路由
 */

import { Link } from 'react-router-dom'

/**
 * 404 页面
 *
 * 当用户访问不存在的路径时展示，提供返回首页的链接。
 */
export default function NotFound() {
  return (
    <div style={{ padding: '40px', textAlign: 'center' }}>
      <h1>404</h1>
      <p>页面不存在</p>
      <Link to="/">返回首页</Link>
    </div>
  )
}
