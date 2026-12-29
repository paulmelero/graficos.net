<template>
  <article class="post-container">
    <GSectionTitle class="mb-24">
      <h1 class="text-2xl sm:text-3xl">Privacy</h1>
      <template #subtitle>
        <p>What this site collects and why. Last updated: December 2026.</p>
      </template>
    </GSectionTitle>

    <div class="article-post font-ibm">
      <h2>Who is responsible</h2>
      <p>graficos.net is run by Paul Melero. For any privacy request, write to <BaseTextsEmail />.</p>

      <h2>GRAFICOZZ</h2>
      <p>
        If you subscribe, I store your email address, your name if you provide one, the time you subscribed, and whether
        you have unsubscribed. I use it only to send GRAFICOZZ. The list lives in Cloudflare D1, and emails are
        delivered through Resend. Both process the data on my behalf. Emails may also request web fonts from Bunny Fonts
        when your email client supports them.
      </p>
      <p>
        You can unsubscribe from any email. You can also ask me to delete your address; I will remove it unless I need
        to keep a record that you opted out.
      </p>

      <h2>Comments</h2>
      <p>
        You can read comments without signing in. If you sign in to comment, GitHub or Google shares your display name,
        email address and avatar with this site. Better Auth stores that account data, your provider account identifier,
        any tokens the provider issues, and session details (IP address, user agent and expiry) in Cloudflare D1, so the
        site can recognise you on future visits.
      </p>
      <p>
        The comments database stores your comment text, a snapshot of your display name and avatar taken when you post,
        an internal account identifier that links your comments and reactions to your account, and your reactions. It
        does not store your email address. Comments are public: anyone visiting the site can read them.
      </p>
      <p>
        This data is used only to display the discussion and to let you edit or delete your own comments. It is not used
        for analytics, profiling, advertising or marketing, and I do not sell or share it.
      </p>

      <h2>Cookies</h2>
      <p>
        Signing in sets two strictly necessary cookies, both HttpOnly, SameSite=Lax and scoped to this site: a session
        cookie (<code>__Secure-better-auth.session_token</code> in production, expiring after 7 days) that keeps you
        signed in, and a short-lived <code>better-auth.state</code> cookie (5 minutes) that protects the OAuth sign-in
        flow. Signing out clears the session cookie.
      </p>
      <p>
        I do not use analytics, advertising or other tracking cookies, so no cookie consent banner is shown. Your theme
        preference is stored in your browser's local storage, not in a cookie. Cloudflare Turnstile may set a
        <code>cf_clearance</code> cookie on the newsletter form, as described below.
      </p>

      <h2>Site</h2>
      <p>
        This is a static site hosted on Cloudflare. Cloudflare processes requests and may keep standard server logs.
        Some images are served from Google Cloud Storage, and post pages load public webmentions from webmention.io.
      </p>
      <p>
        To protect the newsletter form from bots, it uses Cloudflare Turnstile. Turnstile processes technical signals
        such as your IP address and browser details, as described in Cloudflare's
        <GExternalLink href="https://cloudflare.com/turnstile-privacy-policy" has-icon
          >Turnstile Privacy Addendum</GExternalLink
        >. After the check, Cloudflare may set a <code>cf_clearance</code> cookie (about 30 minutes by default) so you
        are not challenged again. That cookie is strictly necessary for security, not for advertising or analytics.
      </p>

      <h2>Retention and deleting your data</h2>
      <p>
        Account and comment data are kept while your account exists. You can log out or delete your account at any time
        from your <NuxtLink to="/profile">profile page</NuxtLink>. Deleting your account removes your reactions, deletes
        your comments that have no replies, and removes your account and login. Comments that already have replies are
        kept without any name, avatar or comment text so the conversation still makes sense.
      </p>
      <p>
        Cloudflare D1 keeps automatic point-in-time backups for a limited window (currently up to 30 days); erased data
        ages out with those backups.
      </p>

      <h2>Contact</h2>
      <p>If you email me, I keep the message and address so I can reply. Write to <BaseTextsEmail />.</p>

      <h2>Your rights</h2>
      <p>
        You can ask for a copy of your data (including your comments, reactions and account details), correct it, delete
        it, or object to processing. You can delete your account directly from your profile page. If you are in the EU
        or UK, you also have the right to complain to your data protection authority. In Spain, that is the
        <GExternalLink href="https://www.aepd.es" has-icon>AEPD</GExternalLink>.
      </p>
    </div>
  </article>
</template>

<script lang="ts" setup>
import { GExternalLink } from '@graficos/g-external-link'
import { GSectionTitle } from '@graficos/g-section-title'
import { ogImages } from '~/config/og'

const { APP_URL } = useRuntimeConfig().public
const title = 'Privacy'
const description = 'What graficos.net collects, why, and how to exercise your data rights.'
const ogImage = new URL(ogImages.privacy, APP_URL).href

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogUrl: new URL('/privacy', APP_URL).href,
  ogType: 'website',
  ogImage,
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: ogImage,
  twitterCard: 'summary_large_image',
})
</script>
