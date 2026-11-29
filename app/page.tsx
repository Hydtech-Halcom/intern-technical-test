import { redirect } from "next/navigation";

export default async function Home() {
  // root hanya pintu masuk ke login/dashboard.
  redirect("/login");
}
