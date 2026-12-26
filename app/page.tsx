export default function Home() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        gap: "1rem",
      }}
    >
      <h1 style={{ fontSize: "clamp(2.5rem, 8vw, 5rem)", margin: 0 }}>
        Web sedang dalam pengembangan
      </h1>
      <p style={{ fontSize: "1.25rem", margin: 0 }}>
        NexaKey Store lagi disiapkan. Buat bansos, langsung ke{" "}
        <a href="/bansos">nexakey.my.id/bansos</a>.
      </p>
    </div>
  );
}
