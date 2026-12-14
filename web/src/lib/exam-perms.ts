import { userOf } from "@/lib/domain";
import type { TrainingData } from "@/types/training";

/** 与全局 PRD §5.3 试卷管理相关权限码 */
export const EXAM_PERM = {
  read: "exam:read",
  bankManage: "exam.bank:manage",
  paperManage: "exam.paper:manage",
  paperPublish: "exam.paper:publish",
  paperDelete: "exam.paper:delete",
  dispatchManage: "exam.dispatch:manage",
  dispatchPublish: "exam.dispatch:publish",
} as const;

export type ExamPermCode = (typeof EXAM_PERM)[keyof typeof EXAM_PERM];

const FULL_ADMIN_PERMS: ExamPermCode[] = [
  EXAM_PERM.read,
  EXAM_PERM.bankManage,
  EXAM_PERM.paperManage,
  EXAM_PERM.paperPublish,
  EXAM_PERM.paperDelete,
  EXAM_PERM.dispatchManage,
  EXAM_PERM.dispatchPublish,
];

const READ_ONLY_EXAM_PERMS: ExamPermCode[] = [EXAM_PERM.read];

/** 内置角色 → 权限码（本期无角色管理页，见全局 PRD §5.6） */
export function examPermsForRoleName(roleName?: string): Set<ExamPermCode> {
  if (roleName === "课程审核人") return new Set(READ_ONLY_EXAM_PERMS);
  if (roleName === "培训管理员") return new Set(FULL_ADMIN_PERMS);
  return new Set(FULL_ADMIN_PERMS);
}

export function examPermsForUser(data: TrainingData): Set<ExamPermCode> {
  const u = userOf(data);
  if (!u || u.role !== "admin") return new Set();
  const mirror = data.people.find((p) => p.account === u.id || p.name === u.name);
  const roleName = u.roleName || mirror?.role;
  return examPermsForRoleName(roleName);
}

export function hasExamPerm(data: TrainingData, code: ExamPermCode) {
  return examPermsForUser(data).has(code);
}