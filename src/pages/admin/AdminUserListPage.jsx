import { useEffect, useState } from "react";
import { changeUserRole, listUsers } from "../../api/AdminApi";
import Button from "../../components/common/Button";
import AdminMessage from "./AdminMessage";

function AdminUserListPage() {
  const [result, setResult] = useState({ loading: true });
  const [page, setPage] = useState(0);
  const [reloadCount, setReloadCount] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let ignore = false;

    listUsers(page).then(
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
  }, [page, reloadCount]);

  async function handleChange(user) {
    const question = user.admin
      ? `${user.nickname} 님의 관리자 권한을 해제할까요?`
      : `${user.nickname} 님에게 관리자 권한을 줄까요?`;
    if (busyId !== null || !window.confirm(question)) return;

    setBusyId(user.id);
    setMessage(null);
    try {
      await changeUserRole(user.id, user.admin ? "USER" : "ADMIN");
      setMessage({
        text: user.admin ? "권한을 해제했습니다." : "권한을 줬습니다. 다음 로그인부터 적용됩니다.",
        isError: false,
      });
      setReloadCount((count) => count + 1);
    } catch (error) {
      setMessage({ text: error.message, isError: true });
    } finally {
      setBusyId(null);
    }
  }

  const data = result.data;

  return (
    <section className="admin-panel">
      <div className="admin-panel__head">
        <h2>회원 관리</h2>
      </div>

      <AdminMessage message={message} />
      {result.loading && <p role="status">회원을 불러오는 중입니다.</p>}
      {result.error && (
        <div className="admin-error" role="alert">
          <p>회원 목록을 불러오지 못했습니다. {result.error}</p>
          <Button variant="ghost" size="small" type="button" onClick={() => setReloadCount((count) => count + 1)}>
            다시 불러오기
          </Button>
        </div>
      )}

      {data && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">닉네임</th>
                <th scope="col">이메일</th>
                <th scope="col">권한</th>
                <th scope="col">관리</th>
              </tr>
            </thead>
            <tbody>
              {data.content.map((user) => (
                <tr key={user.id}>
                  <td>{user.nickname}</td>
                  <td>{user.email}</td>
                  <td>{user.admin ? "관리자" : "일반"}</td>
                  <td>
                    {user.fixed ? "서버 설정" : (
                      <Button variant="ghost" size="small" type="button"
                        className={user.admin ? "admin-danger-button" : ""}
                        loading={busyId === user.id} disabled={busyId !== null}
                        onClick={() => handleChange(user)}>
                        {user.admin ? "해제" : "관리자로 지정"}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="admin-panel__head">
          <Button variant="ghost" size="small" type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>이전</Button>
          <span>{page + 1} / {data.totalPages}</span>
          <Button variant="ghost" size="small" type="button" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>다음</Button>
        </div>
      )}
    </section>
  );
}

export default AdminUserListPage;
