# Data logic and evidence rules

## Scope header

Every management-facing output must show:

- date range;
- channel and shop;
- product and SKU scope;
- conversation, customer, and order sample size;
- deduplication unit;
- data sources and unavailable fields;
- whether counts are conversations, unique customers, orders, refunds, phrases, or SKUs.

## Event layers must not be mixed

| Layer | Meaning | Not equivalent to |
|---|---|---|
| Broad candidate hit | keyword/product/customer-chain candidate | actual inquiry |
| Actual inquiry | customer actively asks about target product/need | generic recommendation |
| Product-associated order | target product appears in order linkage | proven conversation-driven sale |
| Payment | paid order | retained revenue |
| Quick refund | refund soon after payment | product-use dissatisfaction |
| Post-shipment after-sale | request after shipment status | received and used |
| Activity refund/rebate | refund caused by activity settlement or reorder | product defect/experience refund |
| Actual return | goods return confirmed | refund-only accounting event |
| Re-order | subsequent paid order linked to customer/order | retained repurchase unless later refund excluded |

## Matching sequence

Use the strongest available path in this order:

1. direct order ID;
2. payload/associated order IDs;
3. conversation product fields;
4. same-customer temporal chain;
5. customer-service notes and buyer/refund messages;
6. manual case verification.

A direct order ID miss means “not matched by this field,” not “no conversation.” Customer-chain matching is weaker evidence and must be labeled.

## Refund classification

Use strict actual-event logic:

1. Determine refund timing relative to payment, shipment, delivery, and any re-order.
2. Identify refund type: activity settlement, cancel/intercept, return, refund-only, or exchange.
3. Read buyer message, customer-service note, logistics note, and original conversation where available.
4. Assign a cause only when the evidence supports it.
5. Keep blank/ambiguous reasons as unknown.

Recommended classes:

- mistaken/duplicate purchase;
- price or activity restructuring;
- address/privacy change;
- specification/scene mismatch;
- delivery timing/logistics;
- policy or service-path friction;
- product-experience complaint;
- unknown.

## People data

- Visitor profile can describe the traffic pool only.
- Buyer/payment profile is required for buyer-demographic statements.
- Conversation text may support role, use scene, concern, urgency, and decision state.
- Zero explicit age statements means age is unknown, even if BI predicts an age distribution.
- Avoid inferring gender or relationship status solely from the category.

## Theme counting

State whether themes are single-label or multi-label. For multi-label themes, percentages may sum above 100%. Deduplicate repeated messages from the same conversation unless message frequency itself is the metric.

## Core metrics

Use only those supported by the available data:

- actual inquiry conversations and unique inquiry customers;
- need-confirmation rate;
- user/scene/specification confirmation rate;
- concern closure rate;
- coupon sent, read, used, and paid conversion;
- payment and net retained payment;
- 30-minute and 24-hour re-order rate;
- quick refund and post-shipment after-sale rate;
- product-experience refund rate after exclusions;
- risky/unsupported promise count;
- unknown-reason share.

## Evidence language

Use explicit labels in the report:

- `Verified`: direct data or official evidence.
- `Supported candidate`: linked but incomplete chain.
- `Inferred`: interpretation to be tested.
- `Unknown`: insufficient evidence.

If a figure comes from a screenshot or daily manual reading, record the date coverage and aggregation method.


## 从原始会话到可复算的汇总

先保留本地证据表，再生成 [复核输入](../templates/reviewed.example.json)。一份文件只放同一个统计范围。先核对日期缺口、索引覆盖、店铺和商品版本。未同步、筛选错误、样本为空都要单列。

1. 先读客户第一句有业务含义的话，再读上下文。问“会漏吗”是顾虑，“昨天收到的杯子倒过来会漏”是已购问题。先咨询后投诉时，按首次进线目的定阶段，事件另判。只有“这个呢”且找不到关联商品时保留 unknown。机器人主动介绍、商品卡曝光、转人工标记均不能单独作证。
2. 售后还原首次求助原因，再对照用户原话、子单备注、母单分类与物流节点。原单无备注、换货单补记漏水时，保留两条证据和冲突标记。AI 默认分类不覆盖原声。重跑后按原会话、订单、商品版本复查，列出新增、消失和仍冲突的记录。
3. 本地留存证据索引、复核人和版本。输入仅用替代代号。id 在本范围内唯一，customer 缺失用 null。stage 取 presale / after_sale / other / unknown。issue 独立取 confirmed / candidate / none / unknown。confirmed 需要 evidence 代号，只说明有实际反馈，不能推出产品责任。严重问题另做逐案复核。
4. paidOrders 只填咨询之后、同店同商品当日可核验的关联支付订单代号。无支付且观察窗完整填 []，数据缺失或仅有弱关联填 null。多次咨询共用一单时，关联会话可有多通，订单只算一笔。要做独占归因须另定归因规则。tasks 为多标签，同一任务一通只计一次，无法归类填 []。

运行 `node scripts/audit_voc.mjs templates/reviewed.example.json`。示例共 6 通候选、4 通纯售前、3 通可观察、2 通关联支付、1 笔去重订单。支付缺失 1 通，故 observedRate 为 2/3，fullRate 留空。不要把 2/3 报成全盘转化率。候选与实际事件分列，客户数仅含有标识的询单客户。

写入一页报告时，将统计范围与缺口写在 meta，数量和单位放 data.scopeCards。漏斗各层统一用会话，并逐层核对包含关系。按任务选一个顾虑，记录原问法、证据等级、人工和机器人各怎么答、页面哪里该改、谁验证。复盘要列出改前后同口径分子分母、活动和渠道变化，不将同期变化写成因果。
