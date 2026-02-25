/**
 * @file useRequest.ts
 * @description 异步请求状态管理 Hook，统一管理 loading / data / error 三态
 */

import { useState, useCallback } from 'react'

/**
 * 请求状态
 * @template T 响应数据类型
 */
interface RequestState<T> {
  /** 响应数据，请求成功后更新，初始及出错时为 null */
  data: T | null
  /** 请求是否正在进行中 */
  loading: boolean
  /** 请求失败时的错误对象，无错误时为 null */
  error: Error | null
}

/**
 * useRequest 返回值类型
 * @template T 响应数据类型
 * @template P 请求函数的参数类型（元组）
 */
interface UseRequestReturn<T, P extends unknown[]> extends RequestState<T> {
  /**
   * 手动触发请求
   * @param args 传递给原始请求函数的参数
   * @returns    请求成功时返回响应数据，失败时返回 null
   */
  run: (...args: P) => Promise<T | null>
}

/**
 * 封装异步请求，提供统一的 `loading` / `data` / `error` 状态管理
 *
 * @template T 响应数据类型
 * @template P 请求函数参数类型（元组），默认 `[]`
 * @param requestFn 异步请求函数
 * @returns         `{ data, loading, error, run }`
 *
 * @example
 * // 基础用法
 * const { data, loading, error, run } = useRequest(fetchUserList)
 *
 * useEffect(() => {
 *   run()
 * }, [run])
 *
 * @example
 * // 带参数的请求
 * const { data, loading, run } = useRequest((id: number) => get<User>(`/users/${id}`))
 *
 * const handleClick = () => run(42)
 */
export function useRequest<T, P extends unknown[] = []>(
  requestFn: (...args: P) => Promise<T>
): UseRequestReturn<T, P> {
  const [state, setState] = useState<RequestState<T>>({
    data: null,
    loading: false,
    error: null,
  })

  const run = useCallback(
    async (...args: P): Promise<T | null> => {
      setState((prev) => ({ ...prev, loading: true, error: null }))
      try {
        const data = await requestFn(...args)
        setState({ data, loading: false, error: null })
        return data
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err))
        setState((prev) => ({ ...prev, loading: false, error }))
        return null
      }
    },
    [requestFn]
  )

  return { ...state, run }
}
