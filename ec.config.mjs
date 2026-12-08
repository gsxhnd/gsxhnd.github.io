import { defineEcConfig } from "astro-expressive-code";
import { pluginFramesTexts } from "@expressive-code/plugin-frames";
import {
  pluginCollapsibleSections,
  pluginCollapsibleSectionsTexts,
} from "@expressive-code/plugin-collapsible-sections";
import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers";

// Code-block UI text in Chinese, matching the rest of the site.
pluginFramesTexts.overrideTexts(undefined, {
  copyButtonTooltip: "复制代码",
  copyButtonCopied: "已复制",
  terminalWindowFallbackTitle: "终端",
});
pluginCollapsibleSectionsTexts.overrideTexts(undefined, {
  collapsedLines: "展开 {lineCount} 行",
});

export default defineEcConfig({
  plugins: [pluginLineNumbers(), pluginCollapsibleSections()],
  defaultProps: {
    showLineNumbers: true,
    collapseStyle: "collapsible-auto",
  },
});
