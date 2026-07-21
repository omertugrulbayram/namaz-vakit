import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import AppClient from "./AppClient";

export default async function UygulamaPage() {
  const u = await getCurrentUser();
  if (!u) redirect("/login");
  return <AppClient user={{ username: u.username, name: u.name }} />;
}
