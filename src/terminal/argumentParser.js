//src/terminal/argumentParser.js
export function parseArguments(args, commandConfig) {
  //处理空参数情况
  if (args.length === 0) {
    if (commandConfig.requiresTarget) {
      throw new Error('哦天呐，你忘记提供目标了！这个命令可不知道自己要操作什么')
    }
    return { target: null, options: {} }
  }

  let target = null
  let workingArgs = args

  //提取目标仅当命令需要目标时
  if (commandConfig.requiresTarget) {
    const lastArg = args[args.length - 1]
    //目标不能是以-开头的选项
    if (lastArg.startsWith('-')) {
      throw new Error('不幸的是，你要么没提供目标，要么就是把一个选项当成了目标，这可不行')
    }
    target = lastArg
    workingArgs = args.slice(0, -1) //移除目标后，剩余部分用于选项解析
  }

  //解析选项和选项值
  const options = {}
  const seenOptions = new Set()
  let i = 0

  while (i < workingArgs.length) {
    const currentArg = workingArgs[i]

    //当前参数必须是选项，以-开头
    if (!currentArg.startsWith('-')) {
      throw new Error(`我没有意料到你会写这个，它得是以-开头才行 ${currentArg}`)
    }

    //标准化选项名称，处理短选项别名
    let normalizedOption

    //处理长选项--option-name
    if (currentArg.startsWith('--')) {
      normalizedOption = currentArg.slice(2)

      //验证长选项是否有效
      const isValidValueOption =
        commandConfig.valueOptions && commandConfig.valueOptions.includes(normalizedOption)
      const isValidFlagOption =
        commandConfig.flagOptions && commandConfig.flagOptions.includes(normalizedOption)

      if (!isValidValueOption && !isValidFlagOption) {
        throw new Error(
          `这个选项似乎并不存在。如果你觉得应该存在，欢迎你为我奉献一点代码: ${currentArg}`,
        )
      }
    }
    //处理短选项
    else if (currentArg.startsWith('-') && currentArg.length === 2) {
      const shortName = currentArg.slice(1)
      const aliasMap = commandConfig.optionAliases || {}
      normalizedOption = aliasMap[shortName]

      if (!normalizedOption) {
        throw new Error(
          `这个选项似乎并不存在。如果你觉得应该存在，欢迎你为我奉献一点代码: ${currentArg}`,
        )
      }

      //验证别名映射的目标是否有效
      const isValidValueOption =
        commandConfig.valueOptions && commandConfig.valueOptions.includes(normalizedOption)
      const isValidFlagOption =
        commandConfig.flagOptions && commandConfig.flagOptions.includes(normalizedOption)

      if (!isValidValueOption && !isValidFlagOption) {
        throw new Error(
          `你输入了一个指令的别名。但是它映射到了一个不存在的目标。天呐太奇怪了，看来我写了一些愚蠢的代码。如果你看到这行字，千万要告诉我: ${currentArg}`,
        )
      }
    }
    //无效选项格式
    else {
      throw new Error(`格式错误了，检查拼写吧: ${currentArg}`)
    }

    //检查重复选项
    if (seenOptions.has(normalizedOption)) {
      throw new Error(
        `选项 ${normalizedOption} 重复出现了。我得告诉你，别名和原名是一样的哦，也不能重复出现的`,
      )
    }
    seenOptions.add(normalizedOption)

    //处理选项类型
    const isValueOption =
      commandConfig.valueOptions && commandConfig.valueOptions.includes(normalizedOption)
    const isFlagOption =
      commandConfig.flagOptions && commandConfig.flagOptions.includes(normalizedOption)

    if (isValueOption) {
      //有值选项需要下一个参数作为值
      const nextIndex = i + 1
      if (nextIndex >= workingArgs.length) {
        throw new Error(`额，你是不是忘了什么，这个 ${currentArg} 好像还缺点东西？`)
      }

      const nextArg = workingArgs[nextIndex]
      //值不能是选项不能以-开头
      if (nextArg.startsWith('-')) {
        throw new Error(
          `天呐，太可怕了，选项 ${currentArg} 需要值，但是你干了什么？你把 ${nextArg}传给了它！`,
        )
      }

      options[normalizedOption] = nextArg
      i += 2 //跳过选项和值
    } else if (isFlagOption) {
      //无值选项设置为true
      options[normalizedOption] = true
      i += 1
    } else {
      //这不应该发生，前面已经验证过
      throw new Error(`你为什么能看到这个: ${currentArg}`)
    }
  }

  return { target, options }
}
