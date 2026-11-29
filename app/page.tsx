import { redirect } from "next/navigation";

export default async function Home() {
  // Sengaja tidak memakai session: root hanya pintu masuk ke login/dashboard.
  redirect("/login");
}
