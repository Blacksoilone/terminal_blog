// src/commands/test.js
import { parseArguments } from '../../terminal/argumentParser'

export default {
  name: 'test',
  config: {
    requiresTarget: true, // 需要目标，用于测试目标提取
    valueOptions: ['string', 'number', 'flag'], // 有值选项
    flagOptions: ['verbose', 'quiet', 'debug'], // 无值选项
    optionAliases: {
      s: 'string',
      n: 'number',
      f: 'flag',
      v: 'verbose',
      q: 'quiet',
      d: 'debug',
    },
  },
  execute(rawArgs, terminal, display) {
    try {
      // 解析参数
      const parsed = parseArguments(rawArgs, this.config)

      // 输出解析结果到终端（用于测试）
      let output = '\r\n测试指令解析结果\r\n'

      // 显示目标
      if (parsed.target !== null) {
        output += `目标: "${parsed.target}"\r\n`
      } else {
        output += '目标: 无\r\n'
      }

      // 显示选项
      if (Object.keys(parsed.options).length > 0) {
        output += '选项:\r\n'
        for (const [key, value] of Object.entries(parsed.options)) {
          if (typeof value === 'boolean') {
            output += `  --${key} (布尔选项)\r\n`
          } else {
            output += `  --${key}: "${value}"\r\n`
          }
        }
      } else {
        output += '选项: 无\r\n'
      }

      terminal.write(output)
    } catch (error) {
      // 显示错误信息
      terminal.write(`\r\n${error.message}\r\n$ `)
    }
  },
}
