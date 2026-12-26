export default function Home() {
  return (
    <main style={{ padding: 24, display: "grid", gap: 16, fontSize: 18, lineHeight: 1.5 }}>
      <h1>Kushi.family</h1>
      <p>The app is still being built. Try the clickable prototypes:</p>
      <a href="/prototype/onboarding.html" style={{ textDecoration: "underline" }}>Onboarding</a>
      <a href="/prototype/tracker.html" style={{ textDecoration: "underline" }}>Invite, shared goals and daily tracker</a>
    </main>
  );
}
