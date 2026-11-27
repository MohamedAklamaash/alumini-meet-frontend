import { useState } from "react";

export function usePage(resetKey: string) {
  const [state, setState] = useState({ page: 1, key: resetKey });
  const page = state.key === resetKey ? state.page : 1;
  const setPage = (next: number) => setState({ page: next, key: resetKey });
  return [page, setPage] as const;
}
