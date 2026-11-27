import { AppLink as Link } from "@/components/common/AppLink";
import { emptyRow } from "@/components/common/FilterBar";
import { StatusTag } from "@/components/common/StatusTag";
import { retrainStatusLabel, teachCourseTitle } from "@/lib/domain";
import type { Retrain, TrainingData } from "@/types/training";

export function RetrainTable({
  data,
  rows,
  hideCourse,
}: {
  data: TrainingData;
  rows: Retrain[];
  hideCourse?: boolean;
}) {
  const cols = hideCourse ? 7 : 8;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>人员</th>
            {hideCourse ? null : <th>课程</th>}
            <th>类型</th>
            <th>轮次</th>
            <th>原因</th>
            <th>到期</th>
            <th>状态</th>
            <th className="col-act">操作</th>
          </tr>
        </thead>
        <tbody>
          {rows.length
            ? rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  {hideCourse ? null : <td>{teachCourseTitle(data, r.courseId)}</td>}
                  <td>
                    <StatusTag label={r.kind} />
                  </td>
                  <td className="num">{r.round}</td>
                  <td>{(r.reasons || []).join("、") || "—"}</td>
                  <td className="num">{r.due || "—"}</td>
                  <td>
                    <StatusTag label={retrainStatusLabel(r.status)} />
                  </td>
                  <td className="col-act">
                    <Link className="btn-link" to={"/admin/people/who/" + encodeURIComponent(r.name)}>
                      档案
                    </Link>
                  </td>
                </tr>
              ))
            : emptyRow(cols, "暂无补学补考记录。")}
        </tbody>
      </table>
    </div>
  );
}
