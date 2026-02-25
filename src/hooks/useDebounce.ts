/**
 * @file useDebounce.ts
 * @description 防抖 Hook，延迟更新值，避免高频触发带来的性能问题
 */

import { useState, useEffect } from 'react'

/**
 * 对任意值进行防抖处理，在值停止变化指定时长后才更新返回值
 *
 * @template T 值的类型
 * @param value 需要防抖的原始值
 * @param delay 防抖延迟时间（毫秒），默认 500ms
 * @returns     防抖处理后的值，仅在 `value` 稳定 `delay` 毫秒后才更新
 *
 * @example
 * // 搜索框防抖：用户停止输入 300ms 后才触发搜索
 * const [keyword, setKeyword] = useState('')
 * const debouncedKeyword = useDebounce(keyword, 300)
 *
 * useEffect(() => {
 *   if (debouncedKeyword) fetchResults(debouncedKeyword)
 * }, [debouncedKeyword])
 */
export function useDebounce<T>(value: T, delay = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
