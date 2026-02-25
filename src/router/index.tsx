/**
 * @file router/index.tsx
 * @description 应用路由配置
 *
 * 路由表：
 * | 路径     | 组件       | 说明         |
 * |----------|------------|--------------|
 * | `/`      | Home       | 首页         |
 * | `/about` | About      | 关于页       |
 * | `*`      | NotFound   | 404 兜底页   |
 */

import { createBrowserRouter } from 'react-router-dom'
import Home from '../pages/Home'
import About from '../pages/About'
import NotFound from '../pages/NotFound'

const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/about',
    element: <About />,
  },
  {
    /** 兜底路由，匹配所有未定义路径，展示 404 页面 */
    path: '*',
    element: <NotFound />,
  },
])

export default router
