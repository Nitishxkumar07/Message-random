import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/dbConnect";
import UserModel from "@/model/User";
import { authConfig } from "./auth.config";

// Custom errors so the client receives a real message via `code`
class LoginError extends CredentialsSignin {
  constructor(message: string) {
    super();
    this.code = message;
  }
}

/**
 * Full Node.js auth config, used by API routes and Server Components.
 * Spreads the Edge-safe authConfig and adds the Credentials provider
 * with the real authorize() (bcrypt + mongoose).
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        identifier: { label: "Email or Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const identifier = credentials?.identifier as string | undefined;
        const password = credentials?.password as string | undefined;

        if (!identifier || !password) {
          throw new LoginError("Email/username and password are required");
        }

        await dbConnect();

        const user = await UserModel.findOne({
          $or: [{ email: identifier }, { username: identifier }],
        });

        if (!user) {
          throw new LoginError("User not found");
        }

        if (!user.isVerified) {
          throw new LoginError("Please verify your account before login");
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if (!isPasswordCorrect) {
          throw new LoginError("Incorrect password");
        }

        return {
          id: String(user._id), // required by NextAuth's User type
          _id: String(user._id),
          email: user.email,
          username: user.username,
          isVerified: user.isVerified,
          isAcceptingMessages: user.isAcceptingMessages,
        };
      },
    }),
  ],
});