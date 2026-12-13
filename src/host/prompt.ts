import type { LocaleId } from '@deepseek-ai/dsh-client-locale'

const en = `When the user asks for a plot in Python, R, or Stata, use the following methods to show it in the Plot Viewer on the right side of the conversation.
- Python. For Matplotlib and seaborn plots, call \`plt.show()\` to display the plot.
- R. Call \`plot()\` to draw directly. For ggplot2, call \`print(p)\` to draw the plot object \`p\` and display it automatically.
- Stata. Run a graph command such as \`twoway\`, \`scatter\`, \`line\`, or \`histogram\` to display the plot automatically.

For more information, see [DSH Plot Viewer on GitHub](https://github.com/aidea-labs/dsh-plot-viewer).
`

const zh = `如果用户要求用 Python、R、Stata 等统计软件绘图，可以通过类似如下的方式即可在用户的右侧窗口显示：
- Python，支持 matplotlib，seaborn 等画图包，可以调用 \`plt.show()\`，将图显示在对话右侧的绘图面板中。
- R，可以用 \`plot()\` 直接画图。用 ggplot2 时，可以调用 \`print(p)\` 画出图对象 \`p\`，图会自动显示在对话右侧的绘图面板中。
- Stata，可以直接运行 \`twoway\`、\`scatter\`、\`line\`、\`histogram\` 等绘图命令，图会自动显示在对话右侧的绘图面板中。

更多信息详见 [DSH Plot Viewer 的 GitHub 仓库](https://github.com/aidea-labs/dsh-plot-viewer)。
`

export function loadPrompt(lang: LocaleId): string {
  return lang === 'zh' ? zh : en
}
