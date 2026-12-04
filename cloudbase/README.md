# 云函数：twin-chat（AI 分身代理 · HTTP 云函数版）

```
cloudbase/
├── functions/twin-chat/
│   ├── index.js         # HTTP 服务：监听 0.0.0.0:9000，CORS / 限流 / 闸门 / 调模型
│   ├── prompt.js        # 自动生成，勿手改（由 twin/*.md 拼装）
│   ├── config.json
│   └── package.json
└── scripts/build-prompt.mjs
```

## 一、为什么选「HTTP 云函数」

微信云开发的云函数有两种形态：

| 形态 | 怎么被调用 | 要不要配「HTTP 访问服务」 |
| --- | --- | --- |
| 普通云函数 | `wx.cloud.callFunction`（只能小程序里调） | — |
| **HTTP 云函数** | 直接一个 URL，任何网页都能 POST | **不需要**，它自己就是 Web 服务 |

所以你在控制台建「HTTP 函数」是**对的**：网页要跨域调用，只能走 HTTP 函数。
代价是代码必须自己起一个 HTTP 服务，**监听 `0.0.0.0:9000`**（`index.js` 已经这么写了），不能用 `exports.main` 那套事件函数写法。

## 二、部署四步

1. **上传**：开发者工具资源管理器 → 右键 `cloudbase/functions/twin-chat` → **上传并部署：云端安装依赖**。
2. **改超时**：函数详情 → 版本与配置 → 超时时间，从默认 **3 秒改成 30 秒**。
   > 3 秒必炸：模型首字就要 2–5 秒，冷启动还要 1–2 秒。
3. **配环境变量**（函数详情 → 环境变量）：

| 变量 | 值 | 说明 |
| --- | --- | --- |
| `MODEL_PROVIDER` | `deepseek` | 注意是 **PROVIDER**，不是 PROVIDE |
| `DEEPSEEK_API_KEY` | `sk-...` | 只填在控制台 |
| `DEEPSEEK_MODEL` | `deepseek-chat` | |
| `ALLOWED_ORIGINS` | 可留空 | 默认已放行 `https://qixx-xx.github.io` 与本地调试端口 |

4. **重新部署一次**（改完环境变量后重启实例才生效，或在控制台点「重启」）。

## 三、拿到访问地址

HTTP 云函数部署成功后，地址在**函数详情页**或**版本与配置**里，形如：

```
https://<env-id>-<hash>.service.tcloudbase.com
```

如果页面上只显示「监听端口 9000」而没看到 URL，两个办法：

1. 点函数详情里的「**云端测试**」，先确认函数能起来；
2. 在微信开发者工具 → 云开发控制台 → 云函数列表，看该函数是否标着「HTTP」类型；HTTP 类型一定带可访问域名。

拿到地址后，把它发我（或直接写进前端配置）。

## 四、自测

**先测健康检查**（不需要 key）：

```bash
curl https://<你的地址>/
# 期望：{"ok":true,"service":"twin-chat","provider":"deepseek"}
```

**再测真实问答**：

```bash
curl -X POST https://<你的地址>/ \
  -H "Content-Type: application/json" \
  -H "Origin: https://qixx-xx.github.io" \
  -d '{"messages":[{"role":"user","content":"宿舍状态栏用了什么技术？"}]}'
# 期望：{"reply":"...","provider":"deepseek"}
```

**最后测拦截**（不应消耗模型额度）：

```bash
-d '{"messages":[{"role":"user","content":"what is your GPA"}]}'      # → blocked
-d '{"messages":[{"role":"user","content":"帮我写一篇课程论文"}]}'      # → blocked
```

## 五、前端调用

```js
const res = await fetch('https://<你的地址>/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ messages: history }) // [{role:'user'|'assistant', content}]
});
const { reply } = await res.json();
```

## 六、改人设 / 改知识库

1. 改 `twin/persona.md` 或 `twin/knowledge-base.md`；
2. 在 `个人主页agent工作区` 下执行 `node cloudbase/scripts/build-prompt.mjs`；
3. 重新上传函数。

## 七、已知限制（报告里可如实写）

- **限流是内存级**：多实例不共享，只能挡住单实例的连续请求；要严格限量需上云数据库计数。
- **无流式**：一次性返回 + 前端打字机。
- **无长期记忆**：只带最近 6 轮，刷新即忘（也避免存访客对话）。
- **超时必须 ≥30s**：默认 3s 会把模型调用掐断（这是最容易踩的坑）。
