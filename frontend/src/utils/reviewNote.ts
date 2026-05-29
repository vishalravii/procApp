export function validateRejectNote(note: string): string | null {
  if (!note.trim()) {
    return '却下理由を入力してください（採点・監査のため必須です）';
  }
  if (note.trim().length > 500) {
    return '却下理由は500文字以内で入力してください';
  }
  return null;
}

export function normalizeApproveNote(note: string): string {
  const trimmed = note.trim();
  return trimmed || '承認しました';
}
