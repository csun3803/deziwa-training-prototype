import type { CoursePack } from "@/types/training";

export type CoursePackFile = CoursePack["files"][number];

export function formatCourseFileSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function courseFileKindFromName(name: string) {
  const base = name.split(/[/\\]/).pop() || name;
  const ext = base.includes(".") ? base.split(".").pop()!.toLowerCase() : "";
  if (ext === "pdf") return "pdf";
  if (ext === "ppt" || ext === "pptx") return "ppt";
  if (ext === "doc" || ext === "docx") return "doc";
  if (ext === "xls" || ext === "xlsx" || ext === "csv") return "xls";
  if (ext === "zip" || ext === "rar" || ext === "7z") return "zip";
  if (ext === "jpg" || ext === "jpeg" || ext === "png" || ext === "webp" || ext === "gif") return "img";
  return ext || "file";
}

export function courseFileCanPreview(file: CoursePackFile) {
  return file.kind !== "folder";
}

export function courseFileCanDownload(file: CoursePackFile) {
  return file.kind !== "folder";
}

/** 学员资料在线预览地址；正式环境优先 file.url（对象存储/静态资源） */
export function courseFilePreviewHref(courseId: string, file: CoursePackFile) {
  if (!courseFileCanPreview(file)) return "";
  if (file.url) return file.url;
  const q = new URLSearchParams({
    course: courseId,
    name: file.name,
    kind: file.kind || "file",
  });
  return `/course-files/viewer.html?${q.toString()}`;
}

/** 原型：无 url 时生成占位下载；正式环境走 file.url */
export function triggerCourseFileDownload(courseId: string, file: CoursePackFile) {
  if (!courseFileCanDownload(file)) return;
  if (file.url) {
    const a = document.createElement("a");
    a.href = file.url;
    a.download = file.name;
    a.rel = "noopener noreferrer";
    a.target = "_blank";
    a.click();
    return;
  }
  const body =
    "迪兹瓦仿真培训平台 · 课程资料（原型占位）\n\n" +
    `课程：${courseId}\n` +
    `文件名：${file.name}\n` +
    `类型：${file.kind}\n\n` +
    "正式环境由课包发布快照关联的对象存储提供下载。\n";
  const blob = new Blob([body], { type: "application/octet-stream" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file.name.includes(".") ? file.name : `${file.name}.dat`;
  a.click();
  URL.revokeObjectURL(a.href);
}