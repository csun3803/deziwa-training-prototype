# 原型 · 交互约定

与 **dzw-aq** 仓库 `docs/prototype-交互约定.md` 及 `.cursor/rules/prototype-ui.mdc` 一致。仿真培训原型（`dzw-px`）沿用同一套交互习惯。

## 不要成功提示

操作完成后不要出现「已保存」「已更新」「已删除」「已启用」等横幅、toast、banner。改完直接刷新界面即可。

## 列表编辑用弹窗

配置类列表（如岗位课程包、题库分类、培训计划人员范围）默认只读。点「编辑」或「新增」用弹窗填表，确认后写回列表；不要在表格行内展开编辑。

## 少写说明，让布局说话

> Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.

能靠栏目名、列表结构、状态标签、面包屑与返回表达意图的，不再加副标题、`page-lead`、页顶操作说明段。新页面优先复用已有信息架构（如课程壳、列表→详情），而不是先写一段「本页用来做什么」。
