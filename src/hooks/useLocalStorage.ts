/**
 * @file useLocalStorage.ts
 * @description 将 React 状态与 localStorage 双向同步的 Hook
 */

import { useState } from 'react'

/**
 * 将状态持久化到 localStorage，读写均自动处理 JSON 序列化/反序列化
 *
 * @template T 存储值的类型
 * @param key          localStorage 中的键名
 * @param initialValue 初始默认值（当 localStorage 中不存在对应键时使用）
 * @returns 元组：`[storedValue, setValue, removeValue]`
 *   - `storedValue`  — 当前存储的值
 *   - `setValue`     — 更新值（支持直接赋值或函数式更新），同步写入 localStorage
 *   - `removeValue`  — 删除 localStorage 中的值并将状态重置为 `initialValue`
 *
 * @example
 * // 存储用户偏好主题
 * const [theme, setTheme, removeTheme] = useLocalStorage<'light' | 'dark'>('theme', 'light')
 *
 * // 直接赋值
 * setTheme('dark')
 *
 * // 函数式更新
 * setTheme((prev) => prev === 'light' ? 'dark' : 'light')
 *
 * // 清除
 * removeTheme()
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? (JSON.parse(item) as T) : initialValue
    } catch {
      return initialValue
    }
  })

  const setValue = (value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (error) {
      console.error(`useLocalStorage 写入失败 [${key}]:`, error)
    }
  }

  const removeValue = () => {
    try {
      setStoredValue(initialValue)
      window.localStorage.removeItem(key)
    } catch (error) {
      console.error(`useLocalStorage 删除失败 [${key}]:`, error)
    }
  }

  return [storedValue, setValue, removeValue] as const
}
