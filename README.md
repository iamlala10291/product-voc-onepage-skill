# Product VOC One-page Skill

A reusable Codex skill for evidence-graded, management-ready single-product VOC and inquiry-loss analysis, with a product-detail-driven 2160×5760 long infographic.

## 中文快速复核

从[虚构会话样例](templates/reviewed.example.json)开始。按[证据和去重规则](references/data-logic.md#从原始会话到可复算的汇总)完成人工复核，再在仓库目录运行下列命令。只需 Node.js，无需安装浏览器。

```sh
node scripts/audit_voc.mjs templates/reviewed.example.json
```

核对纯售前、支付观察缺口、去重订单、多任务和实际事件后，再制作一页报告。原始明细和回查索引保存在仓库外。脚本统计复核结果，不猜测意图。

## 团队交接示例

同一句“放包里方便吗”，可能问折叠尺寸，也可能担心漏水。可任选一步独立使用。

1. 单品复核时区分购买前担忧和已发生的漏水，核实同一笔订单是否被重复计算。
2. 做品类分析时比较不同规格和渠道，邀请愿意回访的客户还原上次使用过程，记录反例。
3. 维护任务库时分出空杯收纳和装水携带两条追问，分别核对人工回答、机器人和页面，再复测。

只交接脱敏场景、统计范围、分子分母、证据等级和待核项。各工具的输入格式不同，按说明映射，示例数字不跨表拼接。

[品类用户洞察](https://github.com/iamlala10291/zqf-category-user-insight) · [单品用户任务库](https://github.com/iamlala10291/single-product-user-task-library)

## What it fixes

Single-product reports often mix keyword hits with real inquiries, visitor profiles with buyer profiles, and shipment-stage refunds with product-experience refunds. They also tend to blame customer service for a problem that may originate in traffic, product expression, activity rules, fulfillment, or after-sale handling.

This skill fixes the analysis sequence and the evidence language, then renders the result in the product's own visual vocabulary.

![Fictional 2160×5760 example](assets/preview.png)

## Public communication-map example

The repository also includes a public-facing 3840×14400 mind map for product inquiry handling. It shows how to move from an incoming question to user/scene identification, pain-based discovery, nine conversation branches, concern handling, and a clear sales close.

[Open the responsive HTML](examples/ankni-fragrance-lubricant-inbound-map.html)

![ANKNI fragrance lubricant inbound communication map](examples/ankni-fragrance-lubricant-inbound-map-4k.png)

## Fixed report structure

1. Management conclusion
2. Data results and people judgment
3. Empathy map and user-task scenes
4. View-no-buy, quick-refund, and post-shipment-refund analysis
5. Product value proof × people opportunities
6. Actions and validation metrics

## Quick start

```bash
npm install
npm run build
npm run render
npm run validate
npm run privacy
```

Outputs are written to `examples/example-report.html` and `assets/preview.png`.

To use your own data, copy `templates/report-config.example.json`, replace only public/non-sensitive content, then run:

```bash
node scripts/build_report.mjs path/to/config.json path/to/report.html
node scripts/render_report.mjs path/to/report.html path/to/report.png
node scripts/validate_report.mjs path/to/report.html
```

## Product-link workflow

When a product ID or link is available, inspect the official detail page in an authenticated browser session and extract the visual system: colors, texture, typography mood, shapes, photography treatment, and SKU images. Product-page claims are not considered verified until separate evidence is available.

## Privacy

This repository contains a fictional analytical example and a public-facing product communication example. Neither contains customer conversations, customer identifiers, order numbers, internal URLs, local filesystem paths, BI exports, cookies, tokens, or proprietary evidence files.

Binary assets fail the privacy scan by default. A reviewed asset is accepted only when its SHA-256 exactly matches `privacy-reviewed-binaries.json`; any image change requires renewed review.

## License

MIT
