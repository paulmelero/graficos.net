---
title: DROP 002
subject: Can it run a Kernel?
preheader: >-
  AI is videos of cats and people reverse engineering what the Industry took
  years to build. The year is ending but a new era is starting.
summary: ❄️ The Advent of AI
date: 2026-12-10
topics:
  - browser-computing
  - webassembly
  - containers
  - open-source
  - css
  - animation
  - artificial-intelligence
---

## Intro

🎅🏽 Merry Christmas for those who celebrate! I wanted to start this new Drop **thanking all of you** who subscribed since I announced this newsletter. Thank you for supporting the project!

I still don't have a clear idea of where it will end, but some of you 📩 mailed me after the first Drop and I loved hearing from you. So, thank you! 🫶🏽


## The Main Topic: `unkernel` 

One month is an eternity in Internet time, and in the previous Drop (you can [read it online here](https://graficos.net/newsletter/drop-001)) we talked about [unkernel](https://github.com/pithings/unkernel). I have seen a few very cool projects using it:

- [wasmdroid](https://github.com/Aditya1404Sal/wasmdroid) — Android 15, 16 and 17 in your browser, built on top of `unkernel` and [LineageOS](https://lineageos.org/). You can test APKs by just drag-and-dropping them!
- [xnu-metal-unkernel](https://github.com/lucasgelfond/xnu-metal-unkernel) — emulated macOS 26.6 running in the browser. Crazy. A mini-experiment, but truly magic.
- [untainer](https://github.com/OskarLebuda/untainer) — Linux containers in the browser. 
- [tabc](https://github.com/fzakaria/tabc) — Docker-compatible container running in a browser. Quite similar to the previous one. As far as I understand this one is "closer to the metal", since it uses no Linux VMs.

Those are just [some](https://github.com/pithings/unkernel/issues/63) hand-picked projects I saw online. All of them based on Pooya Parsa's `unkernel`. I think this is just the beginning of something great: new tools and workflows feel more reachable when they're open-source and one URL visit away, right in your browser. Thanks to AI (and Pooya 🫶🏽), people are pushing the boundaries of what we believed possible. Always bet on The Web!


## The Links

- [iDroid](https://github.com/tiann/iDroid) — Or what can happen if a 🤖 droid eats an 🍎 Apple? This one is not based on `unkernel`, but it shares the same level of geniality as the previous links. Yes, it's what you think: iOS running natively in Android devices. Check the [requirements](https://idroid.run/#requirements) before testing.

- [GoCut](https://gocut.egoist.dev/) — CapCut alternative built by [MyGo's](https://mygo.run/) creator, EGOIST. Part of a spree of alt software built with MyGo; he also published [MotionScript](https://github.com/egoist/motionscript) for programmatic videos in JS/TS.

- [Anchored Auto Layout](https://anchored-auto-layout.netlify.app/) — CSS-only library to auto-layout HTML elements using _Anchor positioning_ and _typed `attr()`_. This is still a FrontEnd newsletter! 😅 Check the [demos](https://nerdy.dev/anchored-auto-layout#hype-video) and [browser support](https://anchored-auto-layout.netlify.app/docs/browser-support/) before getting too excited.

- [Mood recognition](https://libraries.dev/mood-recognition) — Real-time behaviour analysis on the Web. I think the future of UIs is responding to how users feel—the ultimate goal of human–machine interaction. GUIs aren't going anywhere, but what if UIs could sense desperation, rage, lostness? This is a closed-source paywalled implementation (okay) of something I'd always thought about (nice page and demos, BTW). Since I work in e-commerce, tailoring experiences comes up often. In the future, I'm sure companies will be able to run experiments on cohorts of people that are more likely to experience certain feelings or are categorised with certain psychological traits. Instead of AB tests, we will have personality tests, you'll see! (_takes a puff 💨_)

## The News

- Laravel got a [Rust rewrite](https://laravel.com/rust), and a day later the [Go rewrite](https://laravel.com/blog/introducing-laravel-for-go) got announced. Way to go, Taylor Otwell.
- 🎮 GTA VI got released, but who cares when they invented 🪣 [a new bucket](https://www.wired.com/story/multipail-creator-has-big-plans-for-his-viral-bucket/)… BUT who cares when 💍 [The Hunt for Gollum's first official trailer](https://www.youtube.com/watch?v=xzusELQ8lJU) got released… BUT WHO CARES when 🐋 [DeepSeek V4.1-Flash-1214 just got released](https://x.com/deepseek_ai/status/2132452693746864478)! 😄 Now seriously, every major launch by these folks is groundbreaking, in my opinion. This new model gives us Opus 5.5-level intelligence for a fraction of the cost. It's the headline in tech that I cared about the most today, to be honest.
- After Spotify wrapped, YouTube wrapped, and other year-in-reviews, I bring you the most important one for Web Engineers: [CSS Wrapped 2026](https://chrome.dev/css-wrapped-2026/), where the Chrome DevRel team shares what they have shipped in 2026. Shame many still have [Baseline `Limited availability`](https://web-platform-dx.github.io/baseline/).

## Closing Thought

In this magical time of Christmas (for those who celebrate, again), a bit of magic and excitement keeps me motivated. Together with democratising software development and moving more and more the inference locally and the power to the users is what makes me optimistic about this "advent of AI" era. It is not here to take our jobs, like Altman, Dario and Gates like to say. Software development is more alive than ever, it's just SUPER different now. We definitely don't need “more datacenters” and “more pollution,” and I hope all that madness gets more consciously controlled and regulated. But I also hope smaller AI models keep getting better, so we can scale the things that really matter and cap the “monsters” that eat our land and drink our water. That's the version of AI I'm betting on: smaller, local, open, and built by people who really care about people. Merry Christmas, and go build something 🆕 new.

👋🏽 That's all for now! Happy end of the year!
