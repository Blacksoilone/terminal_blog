export function handleInput(data, currentLine, terminal, commandExecutor = null, display = null) {
  console.log('handleInput called:', { data, currentLine, hasExecutor: !!commandExecutor })
  if (data === '\r') {
    if (commandExecutor && currentLine.trim() !== '') {
      commandExecutor(currentLine, terminal, display)
    }
    terminal.write('\r\n')
    terminal.write('$')
    return ''
  } else if (data === '\x7f') {
    if (currentLine.length > 0) {
      currentLine = currentLine.slice(0, -1)
      terminal.write('\b \b')
    }
  } else {
    currentLine += data
    terminal.write(data)
  }

  return currentLine
}
