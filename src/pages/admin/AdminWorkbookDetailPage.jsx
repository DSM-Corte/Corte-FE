import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { addWorkbookProblem, getWorkbook, removeWorkbookProblem, renameWorkbook } from "../../api/AdminApi";
import { ApiError } from "../../api/apiClient";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import AdminMessage from "./AdminMessage";

function AdminWorkbookDetailPage() {
  const { id } = useParams();
  // { loading } → { workbook } 또는 { error }
  const [result, setResult] = useState({ loading: true });
  const [reloadCount, setReloadCount] = useState(0);
  const [name, setName] = useState("");
  const [problemId, setProblemId] = useState("");
  // 처리 중인 요청 이름("rename", "add", "remove-3"). 누른 버튼만 로딩으로 보여준다
  const [busyAction, setBusyAction] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let ignore = false;

    getWorkbook(id).then(
      (workbook) => {
        if (ignore) return;
        setResult({ workbook });
        setName(workbook.name);
      },
      (error) => {
        if (!ignore) setResult({ error: error.message });
      },
    );

    return () => {
      ignore = true;
    };
  }, [id, reloadCount]);

  // 요청 하나를 처리한다. 처리 중에는 다른 버튼도 막아 두 번 보내지 않게 한다
  async function run(actionName, action, successMessage, conflictMessage) {
    if (busyAction !== null) return false;
    setBusyAction(actionName);
    setMessage(null);

    try {
      await action();
      setMessage({ text: successMessage, isError: false });
      setReloadCount((count) => count + 1);
      return true;
    } catch (error) {
      if (conflictMessage && error instanceof ApiError && error.status === 409) {
        setMessage({ text: conflictMessage, isError: true });
      } else if (error instanceof ApiError && error.status === 404) {
        setMessage({ text: "문제를 찾을 수 없습니다. 번호를 확인해 주세요.", isError: true });
      } else {
        setMessage({ text: error.message, isError: true });
      }
      return false;
    } finally {
      setBusyAction(null);
    }
  }

  function handleRename(event) {
    event.preventDefault();
    const nextName = name.trim();
    if (!nextName) return;
    run("rename", () => renameWorkbook(id, nextName), "이름을 바꿨습니다.");
  }

  async function handleAdd(event) {
    event.preventDefault();
    const ok = await run(
      "add",
      () => addWorkbookProblem(id, Number(problemId)),
      `#${problemId} 문제를 넣었습니다.`,
      "이미 문제집에 있는 문제입니다.",
    );
    if (ok) setProblemId("");
  }

  function handleRemove(problem) {
    run(`remove-${problem.id}`, () => removeWorkbookProblem(id, problem.id), `#${problem.id} 문제를 뺐습니다.`);
  }

  if (result.loading) {
    return <section className="admin-panel"><p role="status">문제집을 불러오는 중입니다.</p></section>;
  }

  if (result.error) {
    return (
      <section className="admin-panel">
        <p className="admin-error" role="alert">{result.error}</p>
        <Link to="/admin/workbooks" className="admin-secondary-link">문제집 목록으로</Link>
      </section>
    );
  }

  const { workbook } = result;
  const isBusy = busyAction !== null;

  return (
    <section className="admin-panel">
      <div className="admin-panel__head">
        <h2>{workbook.name}</h2>
        <Link to="/admin/workbooks" className="admin-secondary-link">목록으로</Link>
      </div>

      <form className="admin-inline-form" onSubmit={handleRename}>
        <label>
          문제집 이름
          <Input required value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <Button type="submit" variant="ghost" loading={busyAction === "rename"} disabled={isBusy}>
          이름 바꾸기
        </Button>
      </form>

      <form className="admin-inline-form" onSubmit={handleAdd}>
        <label>
          넣을 문제 번호
          <Input type="number" min="1" required value={problemId}
            onChange={(event) => setProblemId(event.target.value)} />
        </label>
        <Button type="submit" loading={busyAction === "add"} disabled={isBusy}>문제 넣기</Button>
      </form>

      <AdminMessage message={message} />

      <h3 className="admin-subheading">문제 {workbook.problemCount}개</h3>
      {workbook.problems.content.length === 0 ? (
        <p className="admin-empty">아직 문제가 없습니다.</p>
      ) : (
        <ul className="admin-workbook-problems">
          {workbook.problems.content.map((problem) => (
            <li key={problem.id}>
              <Link to={`/problems/${problem.id}`}>#{problem.id} {problem.title}</Link>
              <Button variant="ghost" size="small" type="button" className="admin-danger-button"
                loading={busyAction === `remove-${problem.id}`} disabled={isBusy}
                onClick={() => handleRemove(problem)}>
                빼기
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default AdminWorkbookDetailPage;
