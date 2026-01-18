// src/commands/impl/list.js
import { parseArguments } from '../../terminal/argumentParser'
import { getAllPostSlugs } from '../../blogs/blogRepository'

export default {
  name: 'list',
  config: {
    requiresTarget: false,
    valueOptions: [],
    flagOptions: [],
    optionAliases: {},
  },
  execute(rawArgs, terminal, display) {
    try {
      const parsed = parseArguments(rawArgs, this.config)

      // 获取所有文章文件名
      const slugs = getAllPostSlugs()

      if (slugs.length === 0) {
        terminal.write('\r\n暂无博客文章\r\n$ ')
        return
      }

      // 在终端中显示文件名列表
      const output = '\r\n' + slugs.join('\r\n') + '\r\n$ '
      terminal.write(output)
    } catch (error) {
      terminal.write(`\r\n${error.message}\r\n$ `)
    }
  },
}
