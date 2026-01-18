export function inputSplitter(data) {
  if (typeof data !== 'string') {
    return []
  }

  if (data.startsWith('\x1b[')) {
    return []
  }

  return Array.from(data).filter((char) => isPrintableCharacter(char) || isAllowedControlChar(char))
}

function isPrintableCharacter(char) {
  if (typeof char !== 'string' || char.length !== 1) {
    return false
  }

  const code = char.charCodeAt(0)

  if (code >= 32 && code <= 126) {
    return true
  }

  if (code >= 0x3000 && code <= 0x303f) {
    return true
  }

  if (code >= 0x4e00 && code <= 0x9fff) {
    return true
  }

  return false
}

function isAllowedControlChar(char) {
  if (typeof char !== 'string' || char.length !== 1) {
    return false
  }
  if (char === '\r') {
    return true
  }
  if (char === '\x7f') {
    return true
  }

  return false
}
