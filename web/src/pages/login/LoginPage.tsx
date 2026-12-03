import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { USERS } from "@/data/seed";
import { useTrainingData } from "@/hooks/useTrainingData";
import { isStaffRole } from "@/lib/domain";
import { STAFF_HOME } from "@/lib/navigation";
import type { User } from "@/types/training";

type LoginPortal = "learner" | "admin";

function LoginPortalPage({ portal }: { portal: LoginPortal }) {
  const { commit } = useTrainingData();
  const navigate = useNavigate();
  const isAdmin = portal === "admin";
  const [id, setId] = useState(isAdmin ? "admin" : "gang");
  const [pw, setPw] = useState("1234");
  const [err, setErr] = useState("");

  function go() {
    const users = USERS as Record<string, User>;
    const user = users[id];
    if (!user || pw !== "1234") {
      setErr("账号或密码不正确，请使用演示账号。");
      return;
    }
    const staff = isStaffRole(user.role);
    if (isAdmin && !staff) {
      setErr("该账号为学员，请从学员端入口登录。");
      return;
    }
    if (!isAdmin && staff) {
      setErr("该账号为管理员，请从管理端入口登录。");
      return;
    }
    commit((d) => {
      d.session.userId = id;
    });
    void navigate({ to: staff ? STAFF_HOME : "/learn" });
  }

  return (
    <div className="login-page">
      <section className="login-visual canvas-bg">
        <h1>孪生三维仿真培训</h1>
        <p>
          {isAdmin
            ? "管理端：培训计划、课程与试卷、岗位能力、考试阅卷与系统配置。"
            : "学员端：岗位课程、SOP 实训、理论与实训考核、学习档案与复训。"}
        </p>
      </section>
      <section className="login-panel">
        <p className="login-kicker">{isAdmin ? "管理端" : "学员端"}</p>
        <h2>{isAdmin ? "管理员登录" : "学员登录"}</h2>
        <p className="hint">演示环境密码均为 1234；登录后直接进入，无成功提示。</p>
        <p className="login-err">{err}</p>
        <label>
          账号
          <input className="field" value={id} autoComplete="username" onChange={(e) => setId(e.target.value.trim())} />
        </label>
        <label>
          密码
          <input className="field" type="password" value={pw} autoComplete="current-password" onChange={(e) => setPw(e.target.value)} />
        </label>
        <button type="button" className="btn btn-primary" style={{ width: "100%", marginTop: 4 }} onClick={go}>
          {isAdmin ? "进入管理端" : "进入学员端"}
        </button>
        <ul className="login-accounts">
          {isAdmin ? (
            <li>admin / 1234 · 培训管理员刘管理员</li>
          ) : (
            <li>gang / 1234 · 机修学员刚工</li>
          )}
        </ul>
        <p className="login-portal-switch">
          {isAdmin ? (
            <>
              学员请走{" "}
              <Link to="/login" className="btn-link">
                学员端登录
              </Link>
            </>
          ) : (
            <>
              管理员请走{" "}
              <Link to="/admin/login" className="btn-link">
                管理端登录
              </Link>
            </>
          )}
        </p>
      </section>
    </div>
  );
}

/** @deprecated use LearnerLoginPage / AdminLoginPage */
export function LoginPage() {
  return <LoginPortalPage portal="learner" />;
}

export function LearnerLoginPage() {
  return <LoginPortalPage portal="learner" />;
}

export function AdminLoginPage() {
  return <LoginPortalPage portal="admin" />;
}