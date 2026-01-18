// src/commands/impl/cat.js
import { parseArguments } from '../../terminal/argumentParser'
import { getPostBySlug } from '../../blogs/blogRepository'

export default {
  name: 'cat',
  config: {
    requiresTarget: true,
    valueOptions: [],
    flagOptions: [],
    optionAliases: {},
  },
  execute(rawArgs, terminal, display) {
    try {
      const parsed = parseArguments(rawArgs, this.config)

      // 获取完整文章
      const post = getPostBySlug(parsed.target)

      if (!post) {
        terminal.write(`\r\n文章 "${parsed.target}" 不存在\r\n$ `)
        return
      }

      // 在终端中显示头部信息（Front Matter）
      let headerOutput = '\r\n文章信息:\r\n'
      headerOutput += `文件名: ${post.slug}\r\n`
      headerOutput += `标题: ${post.title}\r\n`
      if (post.date) headerOutput += `日期: ${post.date}\r\n`
      if (post.tags && post.tags.length > 0) {
        headerOutput += `标签: ${post.tags.join(', ')}\r\n`
      }

      // 安全地显示其他元数据字段
      if (post.meta && typeof post.meta === 'object') {
        for (const [key, value] of Object.entries(post.meta)) {
          // 跳过已显示的字段
          if (['title', 'date', 'tags', 'slug'].includes(key)) continue

          if (value !== undefined && value !== null) {
            if (Array.isArray(value)) {
              headerOutput += `${key}: ${value.join(', ')}\r\n`
            } else {
              headerOutput += `${key}: ${value}\r\n`
            }
          }
        }
      }

      terminal.write(headerOutput)

      // 在显示区域只显示正文内容
      display.showMarkdown(post.content)
    } catch (error) {
      terminal.write(`\r\n${error.message}\r\n$ `)
    }
  },
}
