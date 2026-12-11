# MyMoneyDecoder — Spec

Living specification for [mymoneydecoder.com](https://mymoneydecoder.com).
Stack: Next.js App Router + TypeScript + Tailwind, MDX articles in
`/content/articles`, Vercel hosting, Kit newsletter via one API route,
Vercel Analytics (cookieless) + Google Tag Manager (GTM-K3JZBXHX) loading GA4 (G-NJZRTKCXQ8). Repo: `fimtestxyz/mymoneydecoder-web`
(private). Live site: https://mymoneydecoder-web.vercel.app (production
alias) and https://mymoneydecoder.com (custom domain).

Hard rules (violation = reject): no "AI-powered" / "personalised advice"
language; no specific product recommendations, target returns, "you should"
directives, or tax/legal advice; no database, no auth, no user accounts;
static site + one newsletter API route only; third-party tracking limited to
Vercel Analytics and Google Tag Manager / GA4, as disclosed in the privacy
page (see docs/ga4-linkedin.md); no stock photography (real photos of Yumi only); brand
tokens only, no hard-coded hex in components; content changes in `/content/`
only; every article page renders the disclaimer component and links to
`/editorial-policy`.

## Newsletter

> 2026-11-24 更新：newsletter 提供商由 Buttondown 改为 **Kit（原
> ConvertKit）v4 API**。以下为现行规格。旧的 Buttondown 实现
> （`app/api/newsletter/route.ts` 中的 Buttondown 调用、
> `BUTTONDOWN_API_KEY`）已废弃，代码重写时移除。
>
> 依据：Kit 官方开发者文档（developers.kit.com API Reference）及 Kit
> 定价页。v4 两步流程、state 字段、X-Kit-Api-Key、120/min 限流均已
> 按官方文档核对。

需求文档与技术规格分开写，方便分别给 Yumi（产品侧）和编码代理看。

### 一、需求文档（给 Yumi / 产品侧确认）

#### 1. 功能范围

| 功能 | 优先级 | 说明 |
| --- | --- | --- |
| 首页 / 文章页 newsletter 表单提交 | P0 | 用户输入邮箱，点击订阅 |
| 服务端转发至 Kit 并加入指定表单 | P0 | 两步 API 调用，API Key 仅在服务端 |
| 触发 Kit 的 double opt-in 确认邮件 | P0 | 用户需点击确认后才算真正订阅 |
| 记录订阅来源（homepage / article-footer） | P1 | 作为 custom field 或 tag 写入 Kit |
| 前端成功 / 失败状态反馈 | P0 | 不暴露内部错误细节 |
| 速率限制防刷 | P1 | 基于 IP，防止表单被滥用 |
| 合规同意语句（PDPA） | P0 | 表单上必须有明确的 marketing consent checkbox |

#### 2. 非功能要求

- API Key 不得出现在客户端：只能存在于 Vercel 环境变量
  （`KIT_API_KEY`），绝不能用 `NEXT_PUBLIC_` 前缀。
- PDPA 合规：必须使用 double opt-in，且保留同意记录（时间戳、来源、
  表单版本）。Kit 的表单设置可以承担这部分能力。
- 免费计划约束：Kit Free 支持最多 10,000 订阅者、无限邮件 / 表单 /
  落地页，但只有 1 条自动化序列。当前场景（欢迎邮件 + 定期
  newsletter）够用。
- 速率限制：API Key 认证下每分钟 120 请求，对 newsletter 表单绰绰
  有余。

#### 3. 明确不做（本期）

- 不在 Kit 侧构建复杂自动化序列（免费计划仅 1 条）。
- 不做用户账户体系或订阅者自助管理门户。
- 不做 A/B 测试或多语言欢迎邮件。

### 二、技术规格（给编码代理 / muse.ai）

#### 1. Kit 侧前置配置（一次性）

1. 在 Kit 中创建一个 Form（如 "MyMoneyDecoder Newsletter"）。
2. 在该 Form 的 Settings 中：打开 "Send confirmation email"，关闭
   "Auto-confirm new subscribers"。这是 double opt-in 正确工作的前提。
3. 在 Kit 的 Settings → Developer 中创建一个 V4 API Key，记录
   `KIT_API_KEY` 和 `KIT_FORM_ID`。
4. 可选：创建一个 Tag（如 source-homepage、source-article），或在 Kit
   中定义 custom field `signup_source`。

#### 2. 环境变量

```
KIT_API_KEY=kit_xxxxxxxx
KIT_FORM_ID=1234567
# 可选
KIT_TAG_ID=7654321
```

不得加 `NEXT_PUBLIC_` 前缀。改动环境变量后需重新部署（Vercel 只在
新部署中应用变更）。

#### 3. 数据流（严格按此顺序）

```
用户提交表单
  → POST /api/newsletter { email, source }
  → 服务端校验 email 格式 + 速率限制
  → 第 1 步：POST https://api.kit.com/v4/subscribers
       body: { email_address, state: "inactive" }
       header: X-Kit-Api-Key
  → 第 2 步：POST https://api.kit.com/v4/forms/{form_id}/subscribers
       body: { email_address }
  → 第 3 步（可选）：POST https://api.kit.com/v4/tags/{tag_id}/subscribers
       body: { email_address }
       或在第 1 步 body 中写入 custom field：
       { email_address, state: "inactive",
         fields: { signup_source: source } }
  → 返回 { ok: true } 给前端
```

为什么 `state: "inactive"` 是必需的：`POST /v4/subscribers` 默认创建
为 `active`（即已确认状态）。如果创建为 active 再加入 double opt-in
表单，用户不会被要求确认，double opt-in 流程被绕过。设为 inactive
后，订阅者保持未确认状态，Kit 才会在加入表单时触发确认邮件
（Incentive Email）。已存在的订阅者不会被此端点降级，重复提交不会
破坏已确认状态。未确认的订阅者不能被发邮件，也不计入账单总数。

注意：custom field 是在第 1 步的 body 里用 `fields` 对象写入的，不
是独立的一步；只有打 tag 才是独立的第 3 步调用。

#### 4. API 端点规格

Base URL：`https://api.kit.com/v4`。所有请求 header 必须包含
`X-Kit-Api-Key: ${process.env.KIT_API_KEY}` 和
`Content-Type: application/json`。

| 用途 | Method | URL | Body 关键字段 |
| --- | --- | --- | --- |
| 创建订阅者 | POST | `https://api.kit.com/v4/subscribers` | `email_address`, `state: "inactive"` |
| 加入表单 | POST | `https://api.kit.com/v4/forms/{form_id}/subscribers` | `email_address` |
| 打 Tag（可选） | POST | `https://api.kit.com/v4/tags/{tag_id}/subscribers` | `email_address` |

第 1 步是 upsert：邮箱不存在则创建，存在则只更新 first name（不改
state）。第 2 步返回 201（新加入表单）或 200（已在该表单），都视为
成功。

#### 5. 错误处理

- Kit 错误返回格式：`{ "errors": ["..."] }`。
- 对用户统一返回通用提示，不得把 Kit 原始错误暴露到前端（不在浏览
  器 Network 响应或 UI 中出现）。
- 对已存在邮箱：第 1 步 upsert 成功，第 2 步返回 200（已在该表单）
  或 201（新加入），视为成功。
- 速率限制（429）：返回"请稍后再试"，不重试。
- 服务端限流（P1）：同一 IP 短时间内多次提交返回 429 通用提示。

#### 6. 前端表单要求

- 邮箱输入框 + 明确的 PDPA consent checkbox（例如 "I agree to
  receive email updates from MyMoneyDecoder"）。未勾选不得提交。
- 提交后禁用按钮，显示 loading / success / error 状态。
- `source` 字段由页面上下文决定：首页传 `"homepage"`，文章页传
  `"article"`。
- 成功态区分新订阅与已订阅（"You are already on the list"）。

#### 7. 验收标准

1. 提交新邮箱后，Kit 后台出现订阅者，状态为 unconfirmed / inactive。
2. 用户收到 Kit 发出的确认邮件；点击确认后，状态变为 active。
3. 提交已确认的邮箱，不会重复发确认邮件，状态保持 active。
4. Kit 原始错误不会出现在浏览器 Network 响应或 UI 中。
5. 同一 IP 在短时间内多次提交被限流。

### 关键提醒

- **v3 和 v4 不可混用。**网上部分教程仍在用
  `api.convertkit.com/v3` 的 `api_key` 放在 POST body 里的方式，那套
  在 v4 下会失败。编码代理如果参考旧教程，务必以 v4 的两步流程为准。
  v3 已废弃（deprecated），新代码只用 v4。v3 的 key 不能用于 v4。
- **double opt-in 的确认邮件是由 Form 的设置触发的，不是 API 调用
  里的某个参数**——这是最容易配错的地方。Form 设置（第 1 节第 2
  条）与 `state: "inactive"`（第 3 节）必须同时正确，缺一不可。
- **发送机制：** 发送本身不在本站代码里。Newsletter 的撰写、预览、
  发送在 Kit 后台完成（Broadcast / 定期发送），或调 Kit API 创建
  email 草稿后发送。本站只负责订阅（subscribe），不负责发送（send）。
  本站无管理登录，所以发送绝不能由本站触发。
- **隐私与合规（新加坡 PDPA）：** 同意以表单 checkbox + double
  opt-in 确认；用途仅限每周 newsletter，不共享、不出售；数据只在
  Kit 保存（邮箱地址）；每封邮件自带退订链接；`/legal/privacy` 须写
  明 newsletter 的数据处理方式。

### 已知限制

- `POST /api/newsletter` 的服务端限流（P1）尚未实现，随表单重写一
  并落地。
- 无自定义欢迎邮件代码——Kit 的确认邮件与欢迎序列负责。
- 无定时自动发送；发送在 Kit 侧手动完成。
- 旧的 Buttondown 实现待移除（路由、环境变量、`BUTTONDOWN_API_KEY`）。
