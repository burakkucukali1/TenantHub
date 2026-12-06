import NextAuth from "next-auth";
import Keycloak from "next-auth/providers/keycloak";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Keycloak({
      clientId: process.env.AUTH_KEYCLOAK_ID!,
      clientSecret: process.env.AUTH_KEYCLOAK_SECRET!,
      issuer: process.env.AUTH_KEYCLOAK_ISSUER!,
    }),
  ],

  callbacks: {
    async jwt({ token, account }) {
      if (account?.access_token) {
        token.accessToken = account.access_token;

        token.accessTokenExpiresAt = account.expires_at
          ? account.expires_at * 1000
          : null;

        // Sadece token claim'lerini logla; token'ın kendisini yazdırma.
        const parts = account.access_token.split(".");
        const claims = JSON.parse(
          Buffer.from(parts[1], "base64url").toString("utf8")
        );

        console.log("Keycloak Access Token check:", {
          issuer: claims.iss,
          audience: claims.aud,
          expiresAt: claims.exp,
        });
      }

      return token;
    },
  },
});
