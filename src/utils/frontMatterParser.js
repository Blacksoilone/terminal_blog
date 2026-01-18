export function parseFrontMatter(content) {
  const frontMatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/
  const match = content.match(frontMatterRegex)
  if (!match) {
    return { meta: {}, content }
  }
  const frontMatter = match[1]
  const remainingContent = content.slice(match[0].length)

  const meta = parseYaml(frontMatter)

  return { meta, content: remainingContent }
}

function parseYaml(yamlString) {
  const lines = yamlString.split('\n')
  const result = {}

  for (const line of lines) {
    const trimmed = line.trim()
    // 跳过空行和注释
    if (!trimmed || trimmed.startsWith('#')) continue

    // 找到第一个冒号
    const colonIndex = trimmed.indexOf(':')
    if (colonIndex === -1) continue

    const key = trimmed.slice(0, colonIndex).trim()
    let value = trimmed.slice(colonIndex + 1).trim()

    // 处理数组 [item1, item2]
    if (value.startsWith('[') && value.endsWith(']')) {
      const arrayString = value.slice(1, -1).trim()
      if (arrayString === '') {
        result[key] = []
      } else {
        // 简单分割数组
        result[key] = arrayString.split(',').map((item) => item.trim().replace(/["']/g, ''))
      }
    }
    // 处理布尔值
    else if (value === 'true') {
      result[key] = true
    } else if (value === 'false') {
      result[key] = false
    }
    // 处理字符串（移除引号）
    else if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      result[key] = value.slice(1, -1)
    }
    // 其他情况当作字符串
    else {
      result[key] = value
    }
  }

  return result
}
