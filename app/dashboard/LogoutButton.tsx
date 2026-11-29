import { logoutAction } from "@/lib/actions";

export default function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button className="btn" type="submit">
        Logout
      </button>
    </form>
  );
}
