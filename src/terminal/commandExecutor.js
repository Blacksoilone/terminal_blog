// src/terminal/commandExecutor.js
import { parseCommand } from './commandParser'
import { commands } from '../commands/index'

export function executeCommand(inputLine, terminal, display = null) {
  try {
    const parsed = parseCommand(inputLine)

    if (!parsed.command || parsed.command === '') {
      terminal.write('\r\n$ ')
      return
    }

    const command = commands[parsed.command]
    if (!command) {
      terminal.write(`\r\n命令 "${parsed.command}" 不存在\r\n$ `)
      return
    }

    command.execute(parsed.args, terminal, display)
  } catch (error) {
    terminal.write(`\r\n执行错误: ${error.message}\r\n$ `)
  }
}
