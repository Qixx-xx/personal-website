/**
 * 把 twin/persona.md + twin/knowledge-base.md 拼成云函数用的 prompt.js
 *
 * 为什么要这一步：
 *   人设和知识库是给人看的 Markdown，云函数要的是字符串。
 *   手抄一份进代码，改一处忘一处，线上就会和文档不一致。
 *   所以每次改完 md，跑一次 `node cloudbase/scripts/build-prompt.mjs` 再上传函数。
 *
 * 用法（在 个人主页agent工作区 目录下）：
 *   node cloudbase/scripts/build-prompt.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..'); // -> 个人主页/
const personaPath = path.join(root, 'twin', 'persona.md');
const kbPath = path.join(root, 'twin', 'knowledge-base.md');
const outPath = path.resolve(here, '../functions/twin-chat/prompt.js');

function stripMd(md) {
  return md
    .split(/\r?\n/)
    .filter((line) => !line.startsWith('>'))   // 去掉给人看的引用说明
    .filter((line) => !line.startsWith('<!--'))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const personaRaw = await readFile(personaPath, 'utf8');
const kbRaw = await readFile(kbPath, 'utf8');

// persona 只取 §1–§7（§8 是给工程侧看的输出约束）
const persona = stripMd(personaRaw.split(/^## 8\./m)[0]);

const kb = stripMd(kbRaw);

const prompt = `你是钱家萱（一条傻鱼 / SHAAARK）的 AI 分身，站在她的个人主页上替她回答访客的问题。

【最重要的一条】只依据下面「你的资料」回答。资料里没有的，就说「资料里没写」，不要编造任何数字、时间、奖项、用户量。

===== 人设与规则 =====
${persona}

===== 你的资料 =====
${kb}

===== 结尾提醒 =====
- 用第一人称「我」，短句，冷幽默，别写小作文（默认 40–80 字）。
- 被问是不是真人，坦白是 AI 分身。
- 不透露学校名，不透露未公开的联系方式。
- 不输出 Markdown 标题、列表、加粗；不要出现「根据资料」这类元话术。`;

await writeFile(
  outPath,
  '// 自动生成，请勿手改。源文件：twin/persona.md + twin/knowledge-base.md\n' +
    '// 重新生成：node cloudbase/scripts/build-prompt.mjs\n' +
    'module.exports = ' + JSON.stringify(prompt) + ';\n',
  'utf8'
);

console.log('prompt written:', outPath);
console.log('chars:', prompt.length, '≈ tokens:', Math.round(prompt.length / 1.6));
