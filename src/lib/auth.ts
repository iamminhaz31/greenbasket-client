import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { db } from "./mongodb";
import { sendEmail } from "./email";

const ALLOWED_SIGNUP_ROLES = ["customer", "manager"];

// Same password rules as the register form, checked again on the server
function assertStrongPassword(password: string) {
  if (!/[A-Z]/.test(password)) {
    throw new APIError("BAD_REQUEST", {
      message: "Password must contain at least one uppercase letter",
    });
  }
  if (!/[a-z]/.test(password)) {
    throw new APIError("BAD_REQUEST", {
      message: "Password must contain at least one lowercase letter",
    });
  }
}

export const auth = betterAuth({
  database: mongodbAdapter(db),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: false, // after register, user must log in manually

    // Forgot password email
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Reset your GreenBasket password",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
            <h2 style="color: #166534;">GreenBasket</h2>
            <p>Hi ${user.name},</p>
            <p>We received a request to reset your password. Click the button below to choose a new one.</p>
            <p style="margin: 28px 0;">
              <a href="${url}" style="background: #15803d; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">
                Reset password
              </a>
            </p>
            <p style="color: #6b7280; font-size: 13px;">This link expires in 1 hour. If you did not request this, you can safely ignore this email.</p>
          </div>
        `,
      });
    },
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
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

  hooks: {
    // Server-side password rule check (cannot be skipped from the browser)
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        assertStrongPassword(String(ctx.body?.password ?? ""));
      } else if (ctx.path === "/reset-password") {
        assertStrongPassword(String(ctx.body?.newPassword ?? ""));
      }
    }),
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

    session: {
      create: {
        // Block deactivated accounts from logging in
        before: async (session, ctx) => {
          const found = await ctx?.context.internalAdapter.findUserById(
            session.userId
          );
          const isActive = (found as unknown as { isActive?: boolean } | null)
            ?.isActive;

          if (isActive === false) {
            throw new APIError("FORBIDDEN", {
              message:
                "Your account has been deactivated. Please contact support.",
            });
          }
        },
      },
    },
  },

  // jwt: token for Express server, nextCookies: keeps cookies working in Next.js
  plugins: [jwt(), nextCookies()],
});