import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { db } from "./mongodb";

const ALLOWED_SIGNUP_ROLES = ["customer", "manager"];

export const auth = betterAuth({
  database: mongodbAdapter(db),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true, // user can send role while registering
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false, // user can never set this
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Only customer or manager is allowed from the register form
          const requestedRole = (user as { role?: string }).role;
          const safeRole = ALLOWED_SIGNUP_ROLES.includes(requestedRole ?? "")
            ? requestedRole
            : "customer";

          return {
            data: {
              ...user,
              role: safeRole,
              isActive: true,
            },
          };
        },
      },
    },
  },

  // jwt: token for Express server, nextCookies: keeps cookies working in Next.js
  plugins: [jwt(), nextCookies()],
});