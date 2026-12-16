// 관리자 화면의 저장·삭제 결과 문구
// message는 { text, isError } 모양이다. 실패는 빨간 글씨와 role="alert"로 바로 읽히게 한다
function AdminMessage({ message }) {
  if (!message) {
    return null;
  }

  if (message.isError) {
    return <p className="admin-message admin-message--error" role="alert">{message.text}</p>;
  }

  return <p className="admin-message" role="status">{message.text}</p>;
}

export default AdminMessage;
