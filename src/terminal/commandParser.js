export function parseCommand(inputLine) {
  console.log('parseCommand called with:', inputLine)
  if (typeof inputLine !== 'string' || inputLine.trim() === '') {
    console.error('你输入了什么？你本不应该这样做的')
    return { command: '', args: {} }
  }
  const trimmedLine = inputLine.trim() //这个奇妙的函数会清除一切多余的空格，保证只有单词之间的单个空格
  if (trimmedLine === '') {
    console.log('不幸的是，你看起来除了空格什么都没输入，也许连空格也没输入，谁知道呢')
    return { command: '', args: {} }
  }

  const tokens = trimmedLine.split(/\s+/)
  console.log('Tokens:', tokens)

  if (tokens.length === 0) {
    throw new Error('太奇怪了，你不应该看到这句话的，你做了什么?')
  }

  const command = tokens[0]
  const args = tokens.slice(1)
  return { command, args: args }
}
