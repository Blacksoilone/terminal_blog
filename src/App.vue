<template>
  <div id="app">
    <div id="display-area" class="display-area" ref="displayArea"></div>
    <div id="terminal" class="terminal" ref="terminalContainer"></div>
  </div>
</template>
<script>
// 在组件外部配置 marked
import { marked } from 'marked'
import hljs from 'highlight.js'

// 配置 marked 使用 highlight.js
marked.setOptions({
  highlight: function (code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      return hljs.highlight(code, { language: lang }).value
    }
    return hljs.highlightAuto(code).value
  },
  langPrefix: 'hljs language-',
})

// 导入样式
import 'highlight.js/styles/github.css'
import 'github-markdown-css/github-markdown-light.css'
import { ref, onMounted } from 'vue'
import { Terminal } from 'xterm'
import { FitAddon } from 'xterm-addon-fit'
import 'xterm/css/xterm.css'
import { handleInput } from './terminal/inputHandler'
import { executeCommand } from './terminal/commandExecutor'
import { inputSplitter } from './terminal/inputSplitter'

export default {
  setup() {
    const displayArea = ref(null)
    const terminalContainer = ref(null)

    const display = {
      clear: () => {
        if (displayArea.value) {
          displayArea.value.innerHTML = ''
        }
      },
      showMarkdown: (markdown) => {
        if (displayArea.value) {
          // 添加 markdown-body 类以应用 GitHub 样式
          displayArea.value.innerHTML =
            '<div class="markdown-body">' + marked.parse(markdown) + '</div>'
        }
      },
      showText: (text) => {
        if (displayArea.value) {
          displayArea.value.innerHTML = `<pre>${text}</pre>`
        }
      },
    }
    function setupDisplayArea() {
      display.clear()
      display.showMarkdown(
        '# 太好了，你还活着！\n\n这是一个支持**Markdown**显示的区域。你可以在这里尽情释放活着的喜悦',
      )
    }

    function setupTerminal() {
      const terminal = new Terminal()

      const fitaddon = new FitAddon()
      terminal.loadAddon(fitaddon)

      terminal.open(terminalContainer.value)
      terminal.focus()

      fitaddon.fit()

      terminal.write('你好啊，来写指令吧!\r\n')
      terminal.write('$ ')

      terminal.attachCustomKeyEventHandler((event) => {
        if (event.type === 'keydown') {
          if (event.ctrlKey || event.metaKey) {
            if (['c', 'C', 'v', 'V'].includes(event.key)) {
              return false
            }
          }
        }
        return true
      })

      let currentLine = ''

      terminal.onData((data) => {
        const validChars = inputSplitter(data)

        // 逐字符处理
        for (const char of validChars) {
          currentLine = handleInput(char, currentLine, terminal, executeCommand, display)
        }
      })
    }

    onMounted(() => {
      setupDisplayArea()
      setupTerminal()
    })

    return {
      displayArea,
      terminalContainer,
    }
  },
}
</script>
<style>
#app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  margin: 0;
}

/* GitHub Markdown 样式 */
.markdown-body {
  background: #ffffff; /* 白底 */
  color: #000000; /* 黑字 */
  padding: 16px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica', 'Arial', sans-serif;
}

.display-area {
  flex: 1;
  overflow-y: auto;
  padding: 0; /* 由 markdown-body 处理内边距 */
}

.terminal {
  height: 300px;
  width: 100%;
}
</style>
