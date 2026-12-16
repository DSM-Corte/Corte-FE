import { useEffect, useState } from "react";
import { Link } from "react-router";
import { deleteProblem, formatDifficulty, listProblems } from "../../api/AdminApi";
import { ApiError } from "../../api/apiClient";
import Button from "../../components/common/Button";
import Pagination from "../../components/common/Pagination";
import AdminMessage from "./AdminMessage";

const PAGE_SIZE = 20;

function AdminProblemListPage() {
  const [page, setPage] = useState(0);
  // { loading } → { data } 또는 { error }
  const [result, setResult] = useState({ loading: true });
  const [reloadCount, setReloadCount] = useState(0);
  const [deletingId, setDeletingId] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let ignore = false;

    listProblems(page, PAGE_SIZE).then(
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

  function reload() {
    setResult({ loading: true });
    setReloadCount((count) => count + 1);
  }

  async function handleDelete(problem) {
    if (!window.confirm(`#${problem.id} ${problem.title} 문제를 삭제할까요? 되돌릴 수 없습니다.`)) {
      return;
    }

    setDeletingId(problem.id);
    setMessage(null);

    try {
      await deleteProblem(problem.id);
      setMessage({ text: `#${problem.id} 문제를 삭제했습니다.`, isError: false });

      // 이 페이지의 마지막 문제를 지웠으면 빈 페이지 대신 앞 페이지를 보여준다
      if (result.data.content.length === 1 && page > 0) {
        setResult({ loading: true });
        setPage(page - 1);
      } else {
        reload();
      }
    } catch (error) {
      // 제출 기록이 있는 문제는 서버가 409(J003)로 막는다
      if (error instanceof ApiError && error.status === 409) {
        setMessage({ text: "제출 기록이 있는 문제는 삭제할 수 없습니다.", isError: true });
      } else {
        setMessage({ text: error.message, isError: true });
      }
    } finally {
      setDeletingId(null);
    }
  }

  // 공통 페이지 버튼은 1부터 세고 서버는 0부터 센다
  function handlePageChange(nextPage) {
    setResult({ loading: true });
    setPage(nextPage - 1);
  }

  const data = result.data;

  return (
    <section className="admin-panel">
      <div className="admin-panel__head">
        <h2>문제 관리</h2>
        {data && <span className="admin-panel__count">전체 {data.totalElements}개</span>}
        <Link to="/admin/problems/new" className="admin-primary-link">
          새 문제
        </Link>
      </div>

      <AdminMessage message={message} />

      {result.loading && <p role="status">문제를 불러오는 중입니다.</p>}

      {result.error && (
        <div className="admin-error" role="alert">
          <p>문제 목록을 불러오지 못했습니다. {result.error}</p>
          <Button variant="ghost" size="small" type="button" onClick={reload}>
            다시 불러오기
          </Button>
        </div>
      )}

      {data && data.content.length === 0 && <p className="admin-empty">등록된 문제가 없습니다.</p>}

      {data && data.content.length > 0 && (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">번호</th>
                  <th scope="col">제목</th>
                  <th scope="col">난이도</th>
                  <th scope="col">분류</th>
                  <th scope="col">태그</th>
                  <th scope="col">관리</th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((problem) => (
                  <tr key={problem.id}>
                    <td>#{problem.id}</td>
                    <td>
                      <Link to={`/problems/${problem.id}`}>{problem.title}</Link>
                    </td>
                    <td>{formatDifficulty(problem.difficulty)}</td>
                    <td>{problem.category}</td>
                    <td>{(problem.tags ?? []).join(", ")}</td>
                    <td className="admin-table__actions">
                      <Link to={`/admin/problems/${problem.id}/edit`} className="admin-secondary-link">수정</Link>
                      <Button
                        variant="ghost"
                        size="small"
                        type="button"
                        className="admin-danger-button"
                        loading={deletingId === problem.id}
                        disabled={deletingId !== null}
                        onClick={() => handleDelete(problem)}
                      >
                        삭제
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={page + 1}
            totalPages={data.totalPages}
            onPageChange={handlePageChange}
            label="문제 페이지"
          />
        </>
      )}
    </section>
  );
}

export default AdminProblemListPage;
