export function isMine(item, currentUserId) {
  return currentUserId !== "" && String(item.authorId) === String(currentUserId);
}
