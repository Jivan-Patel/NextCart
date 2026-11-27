import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { Types } from "mongoose";
import "server-only";
import { User } from "@/models/User";
import { connectToDatabase } from "@/lib/mongodb";
import { loginSchema } from "@/lib/validations";
import type { Role } from "@/types";

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        try {
          await connectToDatabase();
          const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).select("+password");
          if (!user?.password) return null;
          const valid = await bcrypt.compare(parsed.data.password, user.password);
          if (!valid) return null;

          return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            image: user.image,
            role: user.role,
          };
        } catch {
          return null;
        }
      },
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google" || !user.email) return true;
      try {
        await connectToDatabase();
        const email = user.email.toLowerCase();
        let dbUser = await User.findOne({ email });
        if (!dbUser) {
          dbUser = await User.create({
            name: user.name ?? "Google User",
            email,
            image: user.image ?? undefined,
            role: "USER",
          });
        }
        user.id = dbUser._id.toString();
        (user as { role?: Role }).role = dbUser.role;
      } catch {
        return false;
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id ?? "";
        token.role = ((user as { role?: Role }).role ?? "USER") as Role;
      }

      if ((!token.id || !Types.ObjectId.isValid(String(token.id))) && token.email) {
        try {
          await connectToDatabase();
          const dbUser = await User.findOne({ email: String(token.email).toLowerCase() })
            .select("_id role")
            .lean<{ _id: Types.ObjectId; role: Role } | null>();
          if (dbUser) {
            token.id = dbUser._id.toString();
            token.role = dbUser.role;
          }
        } catch {
          // Keep existing token fields if DB lookup fails temporarily.
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? "";
        session.user.role = (token.role as Role) ?? "USER";
      }
      return session;
    },
  },
});
