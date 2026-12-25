import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Login — NexaKey Store" };

export default function LoginPage() {
  return (
    <section className="page">
      <AuthForm mode="login" />
    </section>
  );
}
