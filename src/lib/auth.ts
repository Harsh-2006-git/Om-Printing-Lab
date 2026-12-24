import type { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import { z } from 'zod';
import { upsertGoogleUser, verifyCredentialsUser } from '@/lib/users';

const credentialsSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Please enter your password.'),
});

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/account',
    error: '/account',
  },
  providers: [
    ...(googleClientId && googleClientSecret
      ? [
          GoogleProvider({
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            authorization: {
              params: {
                prompt: 'select_account',
                access_type: 'offline',
                response_type: 'code',
              },
            },
          }),
        ]
      : []),
    CredentialsProvider({
      id: 'google-token',
      name: 'Google Token',
      credentials: {
        credential: { label: 'Google ID Token', type: 'text' },
      },
      async authorize(rawCredentials) {
        const idToken = rawCredentials?.credential?.trim();
        if (!idToken) {
          throw new Error('Missing Google sign-in token.');
        }

        const res = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
          { cache: 'no-store' }
        );
        if (!res.ok) {
          throw new Error('Google sign-in token could not be verified.');
        }

        const payload = (await res.json()) as {
          aud?: string;
          sub?: string;
          email?: string;
          email_verified?: string | boolean;
          name?: string;
          picture?: string;
        };

        const expectedAud = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
        if (!expectedAud || payload.aud !== expectedAud) {
          throw new Error('Google sign-in client ID mismatch.');
        }
        if (!payload.email || !payload.sub) {
          throw new Error('Google account email is missing.');
        }
        if (payload.email_verified !== 'true' && payload.email_verified !== true) {
          throw new Error('Please verify your Google account email first.');
        }

        const stored = await upsertGoogleUser({
          googleId: payload.sub,
          email: payload.email,
          name: payload.name,
          image: payload.picture,
        });

        return {
          id: stored.id,
          name: stored.name,
          email: stored.email,
          image: stored.image ?? null,
          role: stored.role,
          provider: 'google',
        };
      },
    }),
    CredentialsProvider({
      id: 'credentials',
      name: 'Email & Password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(rawCredentials) {
        const parsed = credentialsSchema.safeParse(rawCredentials);
        if (!parsed.success) {
          throw new Error(parsed.error.issues[0]?.message || 'Invalid credentials.');
        }

        const user = await verifyCredentialsUser(parsed.data.email, parsed.data.password);

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image ?? null,
          role: user.role,
          provider: 'credentials',
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google') {
        if (!user.email) {
          return false;
        }
        const emailVerified = (profile as { email_verified?: boolean } | undefined)?.email_verified;
        if (emailVerified === false) {
          return false;
        }
        const stored = await upsertGoogleUser({
          googleId: account.providerAccountId,
          email: user.email,
          name: user.name,
          image: user.image,
        });
        user.id = stored.id;
        user.name = stored.name;
        user.role = stored.role;
        user.provider = 'google';
        if (stored.image) {
          user.image = stored.image;
        }
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image;
        token.role = user.role || 'user';
        token.provider =
          account?.provider === 'google' || account?.provider === 'google-token'
            ? 'google'
            : user.provider || 'credentials';
      }
      return token;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith('/')) return `${baseUrl}${url}`;
      try {
        if (new URL(url).origin === baseUrl) return url;
      } catch {
        // fallback below
      }
      return baseUrl;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.image = token.picture as string | undefined;
        session.user.role = token.role || 'user';
        session.user.provider = token.provider || 'credentials';
      }
      return session;
    },
  },
};
