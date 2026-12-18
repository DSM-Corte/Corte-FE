import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router";
import { getAuthToken, isAuthenticated } from "./api/AuthApi";
import DecorCanvas from "./components/decor/DecorCanvas";
import { useThemeSettings } from "./hooks/useThemeSettings";
import { getPageTitle } from "./utils/getPageTitle";
import Header from "./components/layout/Header";
import MainPage from "./pages/MainPage";
import AdminLayout, { AdminGuard } from "./pages/admin/AdminLayout";
import "./styles/dark-overrides.css";

const CodeReviewPage = lazy(() => import("./pages/CodeReviewPage"));
const CodeReviewCreatePage = lazy(() => import("./pages/CodeReviewCreatePage"));
const CodeReviewDetailPage = lazy(() => import("./pages/CodeReviewDetailPage"));
const CommunityListPage = lazy(() => import("./pages/CommunityListPage"));
const CommunityPostDetailPage = lazy(() => import("./pages/CommunityPostDetailPage"));
const CommunityWritePage = lazy(() => import("./pages/CommunityWritePage"));
const LeaderboardPage = lazy(() => import("./pages/LeaderboardPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const MyPage = lazy(() => import("./pages/MyPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const ProblemDetailPage = lazy(() => import("./pages/ProblemDetailPage"));
const ProblemListPage = lazy(() => import("./pages/ProblemListPage"));
const ProblemSetCreatePage = lazy(() => import("./pages/ProblemSetCreatePage"));
const ProblemSetsPage = lazy(() => import("./pages/ProblemSetsPage"));
const ProblemSubmissionsPage = lazy(() => import("./pages/ProblemSubmissionsPage"));
const ProblemSubmitPage = lazy(() => import("./pages/ProblemSubmitPage"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const SubmissionDetailPage = lazy(() => import("./pages/SubmissionDetailPage"));
const UserProfilePage = lazy(() => import("./pages/UserProfilePage"));
const AdminGithubPage = lazy(() => import("./pages/admin/AdminGithubPage"));
const AdminProblemEditPage = lazy(() => import("./pages/admin/AdminProblemEditPage"));
const AdminProblemListPage = lazy(() => import("./pages/admin/AdminProblemListPage"));
const AdminUserListPage = lazy(() => import("./pages/admin/AdminUserListPage"));
const AdminWorkbookDetailPage = lazy(() => import("./pages/admin/AdminWorkbookDetailPage"));
const AdminWorkbookListPage = lazy(() => import("./pages/admin/AdminWorkbookListPage"));

function ProtectedRoute({ children, message }) {
  const location = useLocation();

  if (!isAuthenticated()) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: `${location.pathname}${location.search}`,
          message,
        }}
      />
    );
  }

  return children;
}

function AppRoutes({ theme, accent, decor, onChangeDecor, onToggleTheme, onChangeTheme, onChangeAccent, onLoadServerTheme }) {
  const location = useLocation();
  const isAuthPage = ["/login", "/signup"].includes(location.pathname);
  const token = getAuthToken();

  // 로그인하면 서버에 저장된 테마를 불러온다(서버 값 우선)
  useEffect(() => {
    if (!token) {
      return;
    }

    onLoadServerTheme();
  }, [token, onLoadServerTheme]);

  // 다른 화면으로 옮기면 탭 제목을 바꾸고 맨 위부터 보여준다
  useEffect(() => {
    document.title = getPageTitle(location.pathname);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <>
      {!isAuthPage && (
        <Header
          theme={theme}
          onToggleTheme={onToggleTheme}
          decor={decor}
          onChangeDecor={onChangeDecor}
        />
      )}
      <DecorCanvas decor={decor} />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<MainPage decor={decor} />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/code-review"
            element={
              <ProtectedRoute message="코드 리뷰를 보려면 먼저 로그인해주세요.">
                <CodeReviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/code-review/new"
            element={
              <ProtectedRoute message="코드 리뷰를 작성하려면 먼저 로그인해주세요.">
                <CodeReviewCreatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/code-review/:id"
            element={
              <ProtectedRoute message="코드 리뷰를 보려면 먼저 로그인해주세요.">
                <CodeReviewDetailPage />
              </ProtectedRoute>
            }
          />
          <Route path="/community" element={<CommunityListPage />} />
          <Route path="/community/posts/:id" element={<CommunityPostDetailPage />} />
          <Route
            path="/community/write"
            element={
              <ProtectedRoute message="게시글을 작성하려면 먼저 로그인해주세요.">
                <CommunityWritePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/community/posts/:id/edit"
            element={
              <ProtectedRoute message="게시글을 수정하려면 먼저 로그인해주세요.">
                <CommunityWritePage />
              </ProtectedRoute>
            }
          />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route
            path="/mypage"
            element={
              <ProtectedRoute message="마이페이지를 보려면 먼저 로그인해주세요.">
                <MyPage
                  theme={theme}
                  accent={accent}
                  onChangeTheme={onChangeTheme}
                  onChangeAccent={onChangeAccent}
                />
              </ProtectedRoute>
            }
          />
          <Route path="/users/:userId" element={<UserProfilePage />} />
          <Route path="/problem-sets" element={<ProblemSetsPage />} />
          <Route
            path="/problem-sets/new"
            element={
              <AdminGuard>
                <ProblemSetCreatePage />
              </AdminGuard>
            }
          />
          <Route path="/problems" element={<ProblemListPage />} />
          <Route
            path="/submissions"
            element={
              <ProtectedRoute message="제출 기록을 보려면 먼저 로그인해주세요.">
                <ProblemSubmissionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/submissions/:submissionId"
            element={
              <ProtectedRoute message="제출 상세를 보려면 먼저 로그인해주세요.">
                <SubmissionDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/problems/:id/submit"
            element={
              <ProtectedRoute message="제출하려면 먼저 로그인해주세요.">
                <ProblemSubmitPage decor={decor} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/problems/:id/submissions"
            element={
              <ProtectedRoute message="제출 기록을 보려면 먼저 로그인해주세요.">
                <ProblemSubmissionsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/problems/:id" element={<ProblemDetailPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/problems" replace />} />
            <Route path="problems" element={<AdminProblemListPage />} />
            <Route path="problems/new" element={<AdminProblemEditPage />} />
            <Route path="problems/:id/edit" element={<AdminProblemEditPage />} />
            <Route path="workbooks" element={<AdminWorkbookListPage />} />
            <Route path="workbooks/:id" element={<AdminWorkbookDetailPage />} />
            <Route path="github" element={<AdminGithubPage />} />
            <Route path="users" element={<AdminUserListPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
}

function App() {
  const { theme, accent, decor, setDecor, toggleTheme, changeTheme, changeAccent, loadServerTheme } =
    useThemeSettings();

  return (
    <BrowserRouter>
      <AppRoutes
        theme={theme}
        accent={accent}
        decor={decor}
        onChangeDecor={setDecor}
        onToggleTheme={toggleTheme}
        onChangeTheme={changeTheme}
        onChangeAccent={changeAccent}
        onLoadServerTheme={loadServerTheme}
      />
    </BrowserRouter>
  );
}

export default App;
