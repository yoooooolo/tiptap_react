/**
 * @file request.ts
 * @description 基于 Axios 封装的 HTTP 请求工具模块
 *
 * 设计约定：
 * - 开发环境通过 Vite proxy 将 `/api` 代理到后端服务
 * - 生产环境由 nginx 等反向代理将 `/api` 转发到后端，无需额外环境变量
 * - 请求头自动携带 `Authorization: Bearer <token>`（token 存于 localStorage）
 * - 当服务端返回 401 时，自动清除本地 token 并跳转 `/login`
 */

import axios from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios'

const instance: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

/**
 * 请求拦截器
 * 若 localStorage 中存在 `token`，则在请求头中自动附加 `Authorization: Bearer <token>`
 */
instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

/**
 * 响应拦截器
 * - 正常响应：直接返回 `response.data`，省去每次手动取 `.data` 的操作
 * - 401 未授权：清除本地 token 并重定向到登录页
 */
instance.interceptors.response.use(
  (response: AxiosResponse) => response.data,
  (error) => {
    const { response } = error
    if (response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

/**
 * 发起 GET 请求
 * @template T 响应数据类型
 * @param url    请求路径（相对于 baseURL）
 * @param config 可选的 Axios 请求配置
 * @returns      解析后的响应数据
 * @example
 * const user = await get<User>('/users/1')
 */
export const get = <T>(url: string, config?: AxiosRequestConfig): Promise<T> =>
  instance.get(url, config)

/**
 * 发起 POST 请求
 * @template T 响应数据类型
 * @param url    请求路径（相对于 baseURL）
 * @param data   请求体数据
 * @param config 可选的 Axios 请求配置
 * @returns      解析后的响应数据
 * @example
 * const result = await post<LoginResponse>('/auth/login', { username, password })
 */
export const post = <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> =>
  instance.post(url, data, config)

/**
 * 发起 PUT 请求
 * @template T 响应数据类型
 * @param url    请求路径（相对于 baseURL）
 * @param data   请求体数据
 * @param config 可选的 Axios 请求配置
 * @returns      解析后的响应数据
 * @example
 * const updated = await put<User>('/users/1', { name: 'Alice' })
 */
export const put = <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> =>
  instance.put(url, data, config)

/**
 * 发起 DELETE 请求
 * @template T 响应数据类型
 * @param url    请求路径（相对于 baseURL）
 * @param config 可选的 Axios 请求配置
 * @returns      解析后的响应数据
 * @example
 * await del<void>('/users/1')
 */
export const del = <T>(url: string, config?: AxiosRequestConfig): Promise<T> =>
  instance.delete(url, config)

export default instance
