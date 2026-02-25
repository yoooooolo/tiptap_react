# React 18 + TypeScript + Vite 项目模板

基于 Vite 构建的 React 18 项目，集成了路由管理、HTTP 请求工具和常用 Hooks。

## 技术栈

- **React 18** - 前端框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具，支持热模块替换（HMR）
- **React Router v7** - 客户端路由管理
- **Axios** - HTTP 请求封装

## 项目结构

```
src/
├── api/
│   └── request.ts          # Axios 封装，含请求/响应拦截器
├── hooks/
│   ├── index.ts            # hooks 统一导出
│   ├── useRequest.ts       # 通用异步请求 hook
│   ├── useLocalStorage.ts  # localStorage 读写 hook
│   └── useDebounce.ts      # 防抖 hook
├── pages/
│   ├── Home.tsx            # 首页
│   ├── About.tsx           # 关于页
│   └── NotFound.tsx        # 404 页面
├── router/
│   └── index.tsx           # 路由配置
├── components/             # 公共组件目录
├── main.tsx                # 应用入口
└── index.css               # 全局样式
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览构建结果

```bash
npm run preview
```

## 代理配置

项目采用**代理模式**，无需任何环境变量，开发和生产均通过统一的 `/api` 前缀路由。

### 开发环境

Vite 内置代理已在 `vite.config.ts` 中配置，将 `/api/*` 转发到本地后端：

```ts
// vite.config.ts
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8080',  // 修改为实际后端地址
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
    },
  },
}
```

### 生产环境

构建产物部署后，只需在 **Nginx / 网关** 层将 `/api` 反向代理到后端，前端代码无需任何改动：

```nginx
location /api/ {
    proxy_pass http://your-backend-server/;
    proxy_set_header Host $host;
}
```

无论部署到哪个环境，只需改代理目标地址，前端零配置。

## 请求工具使用

`src/api/request.ts` 封装了 Axios，统一使用 `/api` 作为基础路径：

```ts
import { get, post } from '@/api/request'

// GET 请求
const data = await get<User[]>('/users')

// POST 请求
const result = await post<LoginResponse>('/login', { username, password })
```

**内置功能：**
- 自动注入 `Authorization` Token（从 `localStorage` 读取）
- 401 时自动跳转 `/login`
- 统一 10 秒超时

## Hooks 使用

### useRequest — 异步请求状态管理

```ts
import { useRequest } from '@/hooks'
import { get } from '@/api/request'

const fetchUsers = () => get<User[]>('/users')

function UserList() {
  const { data, loading, error, run } = useRequest(fetchUsers)

  useEffect(() => { run() }, [])

  if (loading) return <div>加载中...</div>
  if (error) return <div>出错了：{error.message}</div>
  return <ul>{data?.map(u => <li key={u.id}>{u.name}</li>)}</ul>
}
```

### useLocalStorage — 本地存储

```ts
import { useLocalStorage } from '@/hooks'

const [token, setToken, removeToken] = useLocalStorage('token', '')
```

### useDebounce — 防抖

```ts
import { useDebounce } from '@/hooks'

const [keyword, setKeyword] = useState('')
const debouncedKeyword = useDebounce(keyword, 500)

// debouncedKeyword 在用户停止输入 500ms 后才更新
```

## 路由配置

路由统一在 `src/router/index.tsx` 中管理：

```ts
import { createBrowserRouter } from 'react-router-dom'

const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/about', element: <About /> },
  { path: '*', element: <NotFound /> },
])
```

## 路径别名

项目配置了 `@` 指向 `src/` 目录，可直接使用：

```ts
import { useRequest } from '@/hooks'
import { get } from '@/api/request'
```
