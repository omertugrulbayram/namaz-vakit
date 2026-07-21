import { cookies } from "next/headers";
import { COOKIE, verifySession } from "@/lib/session";

// Route handler / server component içinde oturumdaki kullanıcıyı döner ({ uid, username, name }) veya null.
export async function getCurrentUser() {
  const token = cookies().get(COOKIE)?.value;
  return await verifySession(token);
}
