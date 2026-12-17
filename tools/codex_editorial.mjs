// Presentation edits requested by the site owner. Keep the upstream snapshot intact.
export function editorialBody(body, sourcePath) {
  if (sourcePath.endsWith('/03-account-plan.md')) return `# 订阅 ChatGPT Plus / Pro

## 先用自己的账号试一件小事

先登录你准备长期使用的账号，看看能否进入 Codex。拿一份公开材料做摘要，核对结果。遇到用量限制，再看账号内的提示，分清是额度、工作区权限还是登录问题。

## 付款前核对什么

1. 对照 [OpenAI 的 Codex 使用说明](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)，确认账号所在工作区能用哪些功能。
2. 查看 [ChatGPT 官方价格页](https://chatgpt.com/pricing/)，再到自己账号的结算页核对币种、金额、计费周期和续订日期。
3. 如果是团队账号，先向管理员确认权限。购买个人订阅前，确认自己确实需要切换工作区。

## 保护自己的账号

只在官方入口操作。不要把密码、短信验证码或浏览器里的登录会话交给代充服务。这里不再提供旧版跨区充值和第三方代付步骤。

## 下一步

[拿一个能亲自检查的任务试试看](./06-first-task.md)
`;
  const output = [];
  let fence = null;
  let skippedCallout = 0;
  let skippedSection = 0;
  for (const line of body.split('\n')) {
    const marker = line.match(/^\s*(`{3,}|~{3,})/);
    if (marker) {
      if (!fence) fence = marker[1][0];
      else if (fence === marker[1][0]) fence = null;
    }
    if (skippedCallout) {
      if (/^:::\s+/.test(line)) skippedCallout++;
      else if (/^:::\s*$/.test(line)) skippedCallout--;
      continue;
    }
    if (!fence && /^:::\s+\w+[ \t]+(?:最后核对|参考来源|参考资料|来源说明)\s*$/.test(line)) {
      skippedCallout = 1;
      continue;
    }
    const heading = !fence && line.match(/^(#{1,6})[ \t]+(.+?)\s*$/);
    if (heading) {
      if (skippedSection && heading[1].length <= skippedSection) skippedSection = 0;
      if (/^(参考来源|参考资料|官方资料延伸|来源说明)$/.test(heading[2])) skippedSection = heading[1].length;
    }
    if (skippedSection) continue;
    if (sourcePath === 'docs/recipes/17-desktop-pet.md' && /^!\[codex-desktop-pet-(?:task-bubble|completed-task-bubble)\]/.test(line)) continue;
    let text = line;
    if (!fence) {
      text = text.replace(/(?:官方|社区)?资料最后核对日期[：:]\s*\d{4}-\d{2}-\d{2}。\s*/g, '');
      if (sourcePath === 'docs/start/14-cloud.md') text = text.replace(/，最后核对日期为 \d{4}-\d{2}-\d{2}，因此/, '，');
    }
    output.push(text);
  }
  return output.join('\n');
}
