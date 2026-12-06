import { auth, signIn, signOut } from "@/auth";

export default async function Home() {
  const session = await auth();

  return (
    <main style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>TenantHub</h1>
      <p>Multi-Tenant Application</p>

      {session?.user ? (
        <>
          <h2>Welcome, {session.user.name}</h2>
          <p>Email: {session.user.email}</p>

          <form
            action={async () => {
              "use server";
              await signOut();
            }}
          >
            <button type="submit">Sign Out</button>
          </form>
        </>
      ) : (
        <form
          action={async () => {
            "use server";
            await signIn("keycloak");
          }}
        >
          <button type="submit">Sign In with Keycloak</button>
        </form>
      )}
    </main>
  );
}
