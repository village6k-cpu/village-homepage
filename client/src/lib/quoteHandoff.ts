// 복사와 카톡 열기를 구분한다. 복사에 실패하면 견적을 남겨 두고 수동 복사를 안내한다.
export async function handoff(text: string, openChat: boolean, write: (value: string) => Promise<void>,
  copied: () => void, open: () => void) {
  if (!text) return "manual";
  try { await write(text); } catch { return "manual"; }
  copied();
  if (openChat) {
    try { open(); } catch { return "retry"; }
  }
  return "copied";
}
