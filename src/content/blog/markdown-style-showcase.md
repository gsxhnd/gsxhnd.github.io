---
title: Markdown 排版样式速查
description: 一篇用于展示与验证本站 Markdown 排版能力的样式样例，涵盖提示块、表格、代码块、图注、公式与任务列表。
created: 2026-12-08 10:30:00
category: 写作参考
tags:
  - Markdown
  - 样式
  - 写作
---

这是一篇**样式样例**文章。它的目的只有一个：把本站正文支持的所有 Markdown 排版能力集中展示一遍，既是效果验证，也当作以后写作时可以照抄的模板。

设计上的取向是「外壳克制、正文丰富」——页面框架保持宣纸与墨色的简约，但内容层该有的表现力一样不少。

## 文字与强调

普通段落里可以使用 **加粗**、*斜体*、~~删除线~~ 和 `行内代码`。也可以插入[外部链接](https://example.com)看看跳转箭头的样式，或者点一个[页内锚点](#表格)。

> 引用块用一条朱红细线标记，适合放摘录、旁白或需要留白强调的句子。
>
> 第二行依然保持同一套节奏。

## 列表

无序列表：

- 第一项，说明一个简短的观点
- 第二项，稍微长一点，用来观察行距与项目符号的对齐是否舒适
  - 嵌套项也要清晰可辨
  - 再来一个嵌套项
- 第三项，收尾

有序列表：

1. 先准备材料
2. 再按步骤操作
3. 最后检查结果

任务列表：

- [x] 完成骨架搭建
- [x] 补齐正文样式
- [ ] 写一篇真正的内容
- [ ] 把它发布出去

## 提示块

GitHub 风格的 `> [!NOTE]` 语法会被渲染成带标签和颜色的提示块。五种类型都做了区分。

> [!NOTE]
> 这是 note：中性的说明信息，用蓝色系。适合补充背景、解释术语。

> [!TIP]
> 这是 tip：小技巧，用绿色系。适合给出更优的做法。

> [!IMPORTANT]
> 这是 important：需要留意的关键点，用紫色系。

> [!WARNING]
> 这是 warning：可能有风险的操作，用橙黄色系。

> [!CAUTION]
> 这是 caution：高风险、可能造成损失，用红色系。

## 表格

表格会自动包一层横向滚动容器，表头在滚动时保持吸附，行之间用极浅的斑马纹区分。列数较多时也不需要手动改样式。

| 特性 | 语法 | 渲染效果 | 推荐场景 |
| --- | --- | --- | --- |
| 提示块 | `> [!NOTE]` | 彩色 callout | 强调与提醒 |
| 表格 | `\| --- \|` | 滚动 + 粘性表头 | 结构化对比 |
| 图注 | `![alt](url "标题")` | figure + caption | 插图说明 |
| 折叠 | `:::details` | 可展开区块 | 答案与附录 |
| 公式 | `$...$` | KaTeX 排版 | 数学表达 |

## 图片与图注

给图片加上 `title` 属性，就会自动渲染成带图注的 `figure`；点击图片可以放大查看，按 `Esc` 或再次点击关闭。

![外壳克制、正文丰富的示意插画](/images/style-showcase.svg "图 1：外壳与正文的分工示意")

## 折叠块

适合放答案、补充说明或不想一开始就占用的篇幅。点击标题即可展开。直接使用原生 HTML `<details>` 标签，内部依然可以写 Markdown。

<details>
<summary>展开看看折叠块里的内容</summary>

折叠块内部同样支持 Markdown，比如 **加粗**、列表和行内代码 `code`：

- 一段说明
- 另一段说明

</details>

## 数学公式

行内公式写在两个美元符号之间，例如质能方程 $E = mc^2$，或者欧拉恒等式 $e^{i\pi} + 1 = 0$。

块级公式独占一行并居中，超宽时可以横向滚动：

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$

## 代码块

代码块默认显示行号，右上角有复制按钮——悬停时出现「复制」字样，点击后短暂显示「已复制」反馈。

带文件名的代码块会显示一个标签页标题：

```ts title="src/utils/greet.ts"
export function greet(name: string): string {
  const message = `你好，${name}`;
  return message;
}

console.log(greet("世界"));
```

长代码块可以折叠中间部分，点击摘要行展开，展开后还能再次收起：

```ts title="src/example/long.ts" collapse={6-24}
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";

export default defineConfig({
  integrations: [mdx()],
  markdown: {
    remarkPlugins: [],
    rehypePlugins: [],
  },
  vite: {
    plugins: [],
  },
  build: {
    outDir: "dist",
    site: "https://example.com",
    sourcemap: false,
    minify: true,
  },
});
```

不想显示行号时，可以用 `showLineNumbers=false` 关掉：

```text showLineNumbers=false
纯文本，不带行号
第二行
```

## 写作模板

以后写新文章时，可以直接从下面这份骨架开始：

```md
---
title: 文章标题
description: 一句话摘要
created: 2026-12-08
category: 分类
tags: [标签一, 标签二]
---

开篇第一段。

## 小标题

正文，配合 **强调**、`行内代码` 和列表。

> [!TIP]
> 需要提醒的内容用提示块。

| 列 A | 列 B |
| --- | --- |
| 值 | 值 |
```

就这些。需要哪种排版，回到对应的小节复制语法即可。
