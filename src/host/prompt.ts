import type { LocaleId } from '@deepseek-ai/dsh-client-locale'

const en = `If the user asks you to make a plot in python (matplotlib):
You can call \`plt.show()\` to display it in the Plot Viewer on the right side of the conversation.`

const zh = `如果用户要求用 python (matplotlib) 绘图：
可以调用 \`plt.show()\`，将图显示在对话右侧的绘图面板中。`

export function loadPrompt(lang: LocaleId): string {
  return lang === 'zh' ? zh : en
}
