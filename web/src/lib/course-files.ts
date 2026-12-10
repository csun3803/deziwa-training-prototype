import type { CoursePack } from "@/types/training";

export type CoursePackFile = CoursePack["files"][number];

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