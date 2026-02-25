# Tiptap 实时协作富文本编辑器

基于 **Tiptap v3** 构建的富文本编辑器，支持多人实时协作、表格操作、丰富的文本格式化功能，使用 **Hocuspocus** 作为协作后端。

## 技术栈

| 类别 | 技术 |
|------|------|
| 前端框架 | React 19 + TypeScript |
| 构建工具 | Vite 7 |
| 富文本编辑器 | Tiptap v3 |
| 实时协作 | Hocuspocus Provider + Yjs (CRDT) |
| 路由 | React Router v7 |
| HTTP 请求 | Axios |

## 功能特性

### 编辑器功能

- **文本格式化**：加粗、斜体、下划线、删除线、高亮、行内代码
- **标题**：H1 / H2 / H3
- **段落对齐**：左对齐、居中、右对齐
- **列表**：无序列表、有序列表、引用块、代码块
- **撤销 / 重做**

### 表格功能

- 悬停选择行列数，可视化插入表格
- 行 / 列的增删控制（通过自定义 `TableControlsExtension`）
- 单元格合并与拆分（`TableMergeBar`）
- 可拖拽调整列宽

### 实时协作

- 基于 **Yjs CRDT** 的无冲突实时同步
- 多人光标实时显示（`CollaborationCaret`）
- 连接状态展示：已连接 / 连接中 / 已断开
- 未同步变更计数提示
- 一键断开 / 重连

### 用户身份

- 随机生成中文昵称（形容词 + 动物，如「快乐的熊猫」）
- 随机分配协作光标颜色
- 支持点击昵称在线修改
- 支持调色板切换颜色
- 身份信息持久化至 `localStorage`

## 项目结构

```
src/
├── api/
│   └── request.ts                   # Axios 封装，含请求/响应拦截器
├── components/editor/
│   ├── RichEditor.tsx               # 编辑器主组件，集成协作扩展
│   ├── Toolbar.tsx                  # 工具栏（格式化 + 插入表格）
│   ├── InsertTableModal.tsx         # 悬停选择行列数的表格插入弹窗
│   ├── TableControls.tsx            # 表格行列增删控制层
│   ├── TableMergeBar.tsx            # 单元格合并/拆分操作栏
│   ├── CollaborationStatus.tsx      # 协作状态栏（连接状态 + 用户身份）
│   └── editor.css                   # 编辑器全部样式
├── extensions/
│   └── TableControlsExtension.ts   # 自定义 ProseMirror 插件，为表格注入控制按钮
├── hooks/
│   ├── index.ts                     # hooks 统一导出
│   ├── useCollabUser.ts             # 协作用户身份管理
│   ├── useRequest.ts                # 通用异步请求 hook
│   ├── useLocalStorage.ts           # localStorage 读写 hook
│   └── useDebounce.ts               # 防抖 hook
├── pages/
│   ├── Home.tsx                     # 首页，初始化 WebSocket / Provider / 编辑器
│   ├── About.tsx                    # 关于页
│   └── NotFound.tsx                 # 404 页面
├── router/
│   └── index.tsx                    # 路由配置
├── main.tsx                         # 应用入口
└── index.css                        # 全局样式
```

## 快速开始

### 前置条件

需要本地运行一个 Hocuspocus 协作服务器，监听 `ws://localhost:8000`。

可使用本仓库配套的 [hocuspocus-main](../hocuspocus-main) 项目启动后端：

```bash
cd ../hocuspocus-main/playground/backend
pnpm install
pnpm start
```

### 安装依赖

```bash
pnpm install
```

### 启动开发服务器

```bash
pnpm dev
```

访问 [http://localhost:5173](http://localhost:5173) 即可。**打开多个标签页**可体验实时协作效果。

### 构建生产版本

```bash
pnpm build
```

### 预览构建产物

```bash
pnpm preview
```

## 协作服务器配置

协作服务器地址在 `src/pages/Home.tsx` 顶部定义：

```ts
const HOCUSPOCUS_URL = 'ws://localhost:8000'
const DOCUMENT_NAME = 'default'
```

修改 `HOCUSPOCUS_URL` 即可切换到远程服务器，无需其他改动。

## 核心架构说明

### 协作初始化流程

`Home.tsx` 中按以下顺序初始化协作链路：

1. **创建 WebSocket 连接**（`HocuspocusProviderWebsocket`）
2. **创建文档 Provider**（`HocuspocusProvider`），绑定到共享文档
3. **传入 `RichEditor`**，由编辑器内部注册 `Collaboration` 和 `CollaborationCaret` 扩展

### 自定义表格控制扩展

`TableControlsExtension` 基于 ProseMirror 的 `Decoration` API，在表格节点上注入 `table-with-controls` class 和 `data-table-pos` 属性，配合 `TableControls` 组件实现行列增删的悬浮控制层，不侵入编辑器核心逻辑。

### 用户身份同步

`useCollabUser` hook 管理本地用户信息，修改昵称或颜色时通过 `provider.awareness.setLocalStateField('user', user)` 实时广播给所有在线协作者，无需重新建立连接。

## 路径别名

项目配置了 `@` 指向 `src/` 目录：

```ts
import { useCollabUser } from '@/hooks/useCollabUser'
import { get } from '@/api/request'
```
