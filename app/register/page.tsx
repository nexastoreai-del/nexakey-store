import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Register — NexaKey Store" };

export default function RegisterPage() {
  return (
    <section className="page">
      <AuthForm mode="register" />
    </section>
  );
}
