import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'

export const tableControlsPluginKey = new PluginKey('tableControls')

/**
 * 表格控制插件：在表格的行列边缘渲染添加/删除按钮
 * 通过 ProseMirror Decoration 注入控制按钮到 DOM
 */
export const TableControlsExtension = Extension.create({
  name: 'tableControls',

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: tableControlsPluginKey,
        props: {
          decorations(state) {
            const { doc, schema } = state
            const decorations: Decoration[] = []

            if (!schema.nodes.table) return DecorationSet.empty

            doc.descendants((node, pos) => {
              if (node.type !== schema.nodes.table) return

              // 在表格节点上添加一个 widget decoration，用于渲染整体控制层
              const deco = Decoration.node(pos, pos + node.nodeSize, {
                class: 'table-with-controls',
                'data-table-pos': String(pos),
              })
              decorations.push(deco)
            })

            return DecorationSet.create(doc, decorations)
          },
        },
      }),
    ]
  },
})
