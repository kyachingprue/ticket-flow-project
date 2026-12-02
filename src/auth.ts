import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcryptjs";
import { db } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET
    }),
    Credentials({
      name: "Email and password",
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const email = String(credentials.email ?? "").trim().toLowerCase();
        const password = String(credentials.password ?? "");
        if (!email || !password) return null;
        const user = await db.user.findUnique({ where: { email } });
        if (!user?.passwordHash || !(await compare(password, user.passwordHash))) return null;
        return { id: user.id, name: user.name, email: user.email, image: user.image, role: user.role };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) token.role = (user as { role?: string }).role ?? "PASSENGER";
      if (token.sub && (!token.role || trigger === "update")) {
        const record = await db.user.findUnique({
          where: { id: token.sub },
          select: { role: true, name: true, image: true }
        });
        token.role = record?.role ?? "PASSENGER";
        if (record) {
          token.name = record.name;
          token.picture = record.image;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as typeof session.user & { id: string; role: string }).id = token.sub!;
        (session.user as typeof session.user & { role: string }).role = String(token.role ?? "PASSENGER");
        session.user.name = typeof token.name === "string" ? token.name : null;
        session.user.image = typeof token.picture === "string" ? token.picture : null;
      }
      return session;
    }
  },
  pages: { signIn: "/login" }
});
