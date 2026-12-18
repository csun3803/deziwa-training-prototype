# 通用规则 · Web 与三维实训通信

---

context:
  subsystem: "孪生三维仿真培训"
  document_type: "逻辑模型 · 通用规则"
  version: "v0.01"
  status: "已确认（本期范围）"
  prototype: "web 内嵌 three.js：`PxzAnnualPage` + `CrusherCanvas`（`CrusherVisual.apply` / `onPick`）"
  target_engine: "孪生底座 / UE5（传输层可换，语义不变）"
  generated_at: "2026-12-11"

---

> **产品侧参考**：本文中的时序图、字段表与事件名约定业务语义与交互顺序，供产品与测试对齐验收口径。**具体通信方案**（传输协议、报文结构、通道选型、与 UE5 的对接方式等）由**研发侧确定**；实现可与本文图示不一致，但须满足本文规定的职责分界与业务结果。

## 1. 适用范围

凡学员端 **三维实训**（`/sim/:courseId`，演示 / 练习 / 考核）中 **Web 壳层** 与 **三维引擎** 之间的数据下发与事件上报，适用本文。

不含：课包制作（entity/Pack）、门户登录、理论卷 `/exam`、管理端课程编辑。

产品交互见《模块PRD_学员端-课程》§3.3。课包字段见逻辑模型 §2.5。本期正式设计覆盖演示路径；练习与考核协议仅供参考。

---

## 2. 职责分界（权威）

| 侧 | 权威职责 | 不做什么 |
|:---|:---------|:---------|
| **Web** | 课包消费、当前步骤/操作解析、允许点选集合、机位意图、浮层单选界面、右栏/左树；演示续看走缓存；练习记分与操作差错写入 `@练习会话` | 不生产模型网格 |
| **三维引擎** | 场景渲染、射线命中、机位过渡、动画片段播放、（演示）教学高亮与悬停铭牌、上报模型编号点选 | 不维护步骤进度、不独自判卷、不写人员任务 |

原则：业务状态以 Web 为准；引擎负责可点范围、呈现与上报。课包中的模型ID（modelId）、机位ID（cameraId）、动画片段ID（clipId）为跨端统一编码，与 pipeline 登记一致。

---

## 3. 会话生命周期

下列时序图仅为产品侧参考，不约束研发的接口形态。

```mermaid
sequenceDiagram
  participant U as 学员
  participant W as Web 三维实训页
  participant E as 三维引擎

  U->>W: 进入 /sim/:id（mode）
  W->>W: 校验课包/权限/考核 sid
  W->>E: 挂载画布 + 探测可用性
  alt 引擎不可用
    E-->>W: engine.error / 超时
    W->>U: 弹窗说明，不展示空画布
  else 就绪
    E-->>W: engine.ready
    W->>E: scene.patch（首包：课程、步骤、模式、机位）
    W->>E: scene.patch（允许点选、sceneReveal、持有工具等）
    loop 学习过程
      U->>E: 点选 / 环视
      E-->>W: scene.pick（modelId）
      W->>W: 判分、推进操作链、写会话
      W->>E: scene.patch（新机位、新允许集、高亮、clip）
      opt 演示播放
        W->>E: clip.play（clipId）
        E-->>W: clip.finished
      end
    end
  end
```

| 阶段 | Web | 引擎 |
|:-----|:----|:-----|
| 进入页 | 加载已发布课包快照；演示从缓存恢复位置 | 加载场景资产（可按课程ID 预载） |
| 切步骤 / 切操作 | 重算 `allowedModelIds`、机位、右栏文案 | 应用 patch：机位过渡 + 可点层 + 显露层 |
| 点选 | `applyPackPick` 等价逻辑：完成/扣分/判定浮层单选 | 仅上报 id；非法点击由 Web 回 patch 闪红 |
| 退出练习 | 写练习续练数据（入库，研发定表） | 销毁或挂起视口 |
| 退出演示 | 写演示缓存（用户ID+课包ID） | 销毁或挂起视口 |
| 考核退出/交卷 | 写 `@场次作答`，回考试中心 | 同练习 |

---

## 4. 场景状态包（Web → 孪生）

每次步骤、操作、工具、浮层单选、记分或 `sceneReveal` 变化后，Web 下发**全量或增量**场景状态（下文称 **scene.patch**）。字段为产品语义；实现可用 JSON / 结构体，键名建议与英文字段对齐。

### 4.1 上下文（必带）

| 序号 | 业务字段 | 英文字段 | 说明 |
|:---:|:---------|:---------|:-----|
| 1 | 课程ID | courseId | 与路由一致 |
| 2 | 模式 | mode | `demo` / `practice` / `exam` |
| 3 | 步骤编号 | stepId | 课包 `stepId` |
| 4 | 当前操作编号 | opId | 可空；无操作链时仅步骤级 |
| 5 | 场次ID | sessionId | 考核模式必带（绑定 `@考试场次`） |

### 4.2 机位

| 序号 | 业务字段 | 英文字段 | 说明 |
|:---:|:---------|:---------|:-----|
| 1 | 机位ID | cameraId | 当前操作 `cameraId`；进步骤时取该步骤**第一条操作**的机位 |
| 2 | 允许环视 | allowOrbit | 三模式均为 true 时学员可拖拽环视；机位仍随 patch 切换默认视角 |

进入步骤 / 切换操作时 Web 下发 `cameraId`；引擎解析为预设视角（原型 `cameraId → view` 映射表；UE 侧维护同名机位资产）。

### 4.3 可点与呈现

| 序号 | 业务字段 | 英文字段 | 说明 |
|:---:|:---------|:---------|:-----|
| 1 | 允许点选模型列表 | allowedModelIds | **练习/考核**：仅列表内可命中；其余点击引擎可不响应或 Web 记无效 |
| 2 | 教学高亮 | highlightModelId | **演示**可选；与允许集不是同一口径 |
| 3 | 闪红对象 | flashModelId | 答错/点错时短闪，由 Web 在下一次 patch 带上 |
| 4 | 已收集 | collectedModelIds | 场景多选题等进度，驱动显露/清单 |
| 5 | 运行时标记 | flags | 如 `bindFlag` 写入的布尔集 |
| 6 | 持有工具ID | heldToolId | 「拿起工具」成功后写入；连续「持工具点选」之间保持，直至连续段结束 |
| 7 | 场景揭示 | sceneReveal | 课包 `toolsPallet` / `stopConfirm` 等，引擎控制层显隐 |
| 8 | 铭牌 | showNameplates | 演示 true：悬停显示名称；练习/考核 false |
| 9 | 动画播放 | clipId | 非空则播放该片段；停止时置空 |

**演示模式**：允许集可宽于当前正选，点错由 Web 返回纠正文案/高亮，**不扣分**。  
**练习/考核**：引擎应**仅**对 `allowedModelIds`（及课包声明的干扰项命中）产生 `scene.pick`；干扰项命中后 Web 扣分并 patch `flashModelId`。

### 4.4 与课包操作类型的关系

| 操作类型 | Web 下发要点 | 引擎上报 |
|:---------|:-------------|:---------|
| 场景点选 | `allowedModelIds` = 当前 `targets`（须满足 unlock） | `scene.pick` |
| 场景多选题 | 同上；`collectedModelIds` 增量 | 每次正选 `scene.pick` |
| 拿起工具 | 工具台物体 id 列表 | `scene.pick` → Web 设 `heldToolId` |
| 持工具点选 | `heldToolId` + 目标 `targets` | `scene.pick` |
| 浮层单选 | 一般无场景点选；浮层单选 UI 在 Web | — |

`distractors` 中的 modelId：**可点但错误**；命中后 Web 扣分，不计入完成。

---

## 5. 事件（孪生 → Web）

| 事件 | 载荷 | Web 处理 |
|:-----|:-----|:---------|
| `engine.ready` | 版本、能力（可选） | 发送首包 scene.patch |
| `engine.error` |  code、message | 弹窗；不进空白画布（§3.3.8） |
| `scene.pick` | `modelId` | 进入操作链判定、记分、推进、刷新 patch |
| `clip.finished` | `clipId` | 演示节拍：可回绕本步骤第一条操作作（不算完成） |
| `scene.hover` | `modelId`（可选） | **仅演示**：Web 显示悬停文案（也可由 Web 根据 id 映射，不强制引擎上报） |

**时序要求**：`scene.pick` 到达后 Web 应在同一交互帧内更新会话并下发新 patch，避免「二次点选仍用旧允许集」。

---

## 6. 三模式下的通信差异（摘要）

| 维度 | 演示 demo | 练习 practice | 考核 exam |
|:-----|:----------|:--------------|:----------|
| patch.showNameplates | true | false | false |
| patch.highlightModelId | 常用 | 不用 | 不用 |
| 点错 | Web 纠正，不写入扣分（除展示） | 扣分 + flash | 同练习 |
| 浮层单选 | Web 浮层；演示标答案 | 参考：可重选扣分；本期不启用是否否决 | 参考、暂缓 |
| 阶段随堂测 | 不在三维 patch 中出现 | — | — |
| 顶栏得分 | 不下发 | Web 自显 | 过程不下发 |
| 左树跳过步骤 | Web 发 step 变更 patch | 会话内锁定 | 仅当前步骤 patch |

考核的交卷、场次写回由 Web 完成，引擎**不**感知「及格」结论。

---

## 7. 传输层约定

| 环境 | 绑定方式 | 说明 |
|:-----|:---------|:-----|
| **本期原型** | 同页 React 引用：`CrusherVisual` + `onPick(modelId)` | 无跨进程序列化；语义等同 scene.patch / scene.pick |
| **目标 UE5** | 建议：画布 iframe / WebView + `postMessage`，或本地 Agent WebSocket | 消息命名与 §4、§5 对齐；**不**把步骤进度放在引擎侧 |

全局 PRD 集成边界：由 three.js 原型切 UE5 时 **clipId / cameraId / modelId 与 scene.patch 语义不变**。

原型参考（非验收 SSOT，便于实现对齐）：

- 状态结构：`web/src/components/sim/CrusherCanvas.tsx` → `CrusherVisual`
- 页面编排：`web/src/pages/sim/PxzAnnualPage.tsx` → `handlePick` / `visual` 派生
- 机位：`web/src/lib/sim-camera-view.ts`；点选：`web/src/lib/sim-pack-pick.ts`

---

## 8. 异常与边界

| 情形 | 行为 |
|:-----|:-----|
| 引擎超时未 `ready` | 视同不可用，弹窗 |
| pick 的 modelId 不在课包登记 | Web 忽略或记调试日志，不推进 |
| Web 切步时引擎滞后 | 以最新 `stepId+opId` 为准；旧 pick 丢弃 |
| 考核 sid 无效 | Web 拦截，不 mount 引擎（见学员端·考试 PRD） |

---

## 9. 文档关联

| 文档 | 关系 |
|:-----|:-----|
| 逻辑模型 §2.5 操作、§6 实训过程 | 字段定义；演示缓存、练习入库 |
| `通用规则_课程阶段步骤循环.md` | 整门课程阶段/步骤循环；本文只覆盖单条操作时序 |
| 《模块PRD_学员端-课程》§3.3、§4.4 | 页面与交互 |
| `training-modes.md` | 三模式细则 |
| 《模块PRD_学员端-考试》 | 考核入口、交卷、场次 |

---

## 10. 版本

| 版本 | 日期 | 变更 |
|:----:|:----:|:-----|
| v0.03 | 2026-12-14 | 文首与时序图注明产品侧参考；具体通信方案由研发确定 |
| v0.02 | 2026-12-14 | 传输层由研发确定；演示续看使用缓存；本期正式设计覆盖演示 |
| v0.01 | 2026-12-11 | 初版：职责分界、生命周期、patch/事件目录、三模式差异、原型与 UE 传输约定 |