import { useSession } from "next-auth/react";
import { getSessionOfficeId } from "../utils";

export function usePayeeOfficeId(): string {
  const { data: session } = useSession();
  return getSessionOfficeId(session);
}
