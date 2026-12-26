import { defineServerAuth } from '@nuxtjs/better-auth/config'

const socialProviders = {
  ...(process.env.GITHUB_CLIENT_ID &&
    process.env.GITHUB_CLIENT_SECRET && {
      github: {
        clientId: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
      },
    }),
  ...(process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET && {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      },
    }),
}

export default defineServerAuth({
  // Self-service account deletion from the profile page; requires a session
  // newer than Better Auth's default freshAge (1 day).
  user: { deleteUser: { enabled: true } },
  socialProviders,
})
