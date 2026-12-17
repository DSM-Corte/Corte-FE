import { useEffect, useState } from "react";
import { Link } from "react-router";
import { createWorkbook, deleteWorkbook, listWorkbooks } from "../../api/AdminApi";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import AdminMessage from "./AdminMessage";

function AdminWorkbookListPage() {
  // { loading } → { data } 또는 { error }
  const [result, setResult] = useState({ loading: true });
  const [reloadCount, setReloadCount] = useState(0);
  const [newName, setNewName] = useState("");
  // 처리 중인 요청 이름("create", "delete-3"). 누른 버튼만 로딩으로 보여준다
  const [busyAction, setBusyAction] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let ignore = false;

    // 관리자 화면은 문제집 수가 많지 않아 한 번에 100개까지 보여준다
    listWorkbooks(0, 100).then(
      (data) => {
        if (!ignore) setResult({ data });
      },
      (error) => {
        if (!ignore) setResult({ error: error.message });
      },
    );

    return () => {
      ignore = true;
    };
  }, [reloadCount]);

  function reload() {
    setResult({ loading: true });
    setReloadCount((count) => count + 1);
  }

  // 요청 하나를 처리한다. 처리 중에는 다른 버튼도 막아 두 번 보내지 않게 한다
  async function run(actionName, action, successMessage) {
    if (busyAction !== null) return false;
    setBusyAction(actionName);
    setMessage(null);

    try {
      await action();
      setMessage({ text: successMessage, isError: false });
      setReloadCount((count) => count + 1);
      return true;
    } catch (error) {
      setMessage({ text: error.message, isError: true });
      return false;
    } finally {
      setBusyAction(null);
    }
  }

  async function handleCreate(event) {
    event.preventDefault();
    const name = newName.trim();
    if (!name) return;

    const ok = await run("create", () => createWorkbook(name), `"${name}" 문제집을 만들었습니다.`);
    if (ok) setNewName("");
  }

  function handleDelete(workbook) {
    if (!window.confirm(`"${workbook.name}" 문제집을 삭제할까요? 문제 자체는 지워지지 않습니다.`)) return;
    run(`delete-${workbook.id}`, () => deleteWorkbook(workbook.id), `"${workbook.name}" 문제집을 삭제했습니다.`);
  }

  const data = result.data;
  const isBusy = busyAction !== null;

  return (
    <section className="admin-panel">
      <div className="admin-panel__head">
        <h2>문제집 관리</h2>
      </div>

      <form className="admin-inline-form" onSubmit={handleCreate}>
        <label>
          새 문제집 이름
          <Input required value={newName} onChange={(event) => setNewName(event.target.value)} />
        </label>
        <Button type="submit" loading={busyAction === "create"} disabled={isBusy}>만들기</Button>
      </form>

      <AdminMessage message={message} />
      {result.loading && <p role="status">문제집을 불러오는 중입니다.</p>}
      {result.error && (
        <div className="admin-error" role="alert">
          <p>문제집 목록을 불러오지 못했습니다. {result.error}</p>
          <Button variant="ghost" size="small" type="button" onClick={reload}>다시 불러오기</Button>
        </div>
      )}
      {data && data.content.length === 0 && <p className="admin-empty">등록된 문제집이 없습니다.</p>}

      {data && data.content.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">이름</th>
                <th scope="col">문제 수</th>
                <th scope="col">관리</th>
              </tr>
            </thead>
            <tbody>
              {data.content.map((workbook) => (
                <tr key={workbook.id}>
                  <td>{workbook.name}</td>
                  <td>{workbook.problemCount}</td>
                  <td className="admin-table__actions">
                    <Link to={`/admin/workbooks/${workbook.id}`} className="admin-secondary-link">문제 관리</Link>
                    <Button variant="ghost" size="small" type="button" className="admin-danger-button"
                      loading={busyAction === `delete-${workbook.id}`} disabled={isBusy}
                      onClick={() => handleDelete(workbook)}>
                      삭제
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default AdminWorkbookListPage;
