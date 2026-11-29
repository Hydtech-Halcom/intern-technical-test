import Link from "next/link";
import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="layout" style={{ maxWidth: 420 }}>
      <h1 style={{ marginBottom: 16 }}>Mini CRM</h1>
      <div className="card">
        <LoginForm />
      </div>
      <p className="muted">Demo: andi@demo.test / bunga@demo.test. Password diberikan oleh interviewer.</p>
      <p className="muted">
        <Link href="/dashboard">Buka dashboard</Link>
      </p>
    </div>
  );
}
