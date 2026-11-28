# Digital twin launch review

## Try the conversation

Open the pink chat button and choose “What did Nitish own on Amplify?” Follow up with “How was it measured?” The second citation describes the ten-account-manager study. Then ask “What is his salary?” The assistant should decline and offer a contact link. A new page starts a fresh conversation. “Model-selected public excerpt” identifies a live selection; “Public index excerpt” identifies the deterministic fallback.

## Visitor questions with evidence today

- What role is Nitish targeting, and what title does he hold?
- What did Nitish own on Amplify?
- What did Amplify do?
- How did you discover the problem on Amplify?
- How did Amplify keep inference costs down?
- What is SproutRoute?
- What did Nitish own on SproutRoute?
- What did the SproutRoute evals find?
- How does SproutCrew work?
- What did Nitish own on SproutCrew?
- What is Sprout Math?
- How does Sprout Math work offline?
- What did Nitish own on seller incentives?
- What has Nitish written about AI evals?

## Questions for Nitish before expanding coverage

| Visitor question | Details to verify |
| --- | --- |
| What kind of Principal PM role are you seeking? | Current target scope, product areas and wording suitable for publication. |
| What did you own personally and what did partner teams deliver? | One concrete decision, collaborators and credit for each major project. |
| What changed for Amplify users? | Baseline, end point, units, participant count, dates and definition of a user. |
| What happened to inference spend at comparable workload? | Two bills or dashboards, period, volume, exclusions and public-safe wording. |
| Which seller incentive results were measured? | Experiment design, attribution, denominator and any modeled estimates. |
| Where did an evaluation change a product decision? | Failing example, release decision, observed result and remaining uncertainty. |
| Which SproutCrew workflows can visitors try now? | Released build, supported platform, public link and distinction from the redesign. |
| What can families use in SproutRoute today? | Released features, platforms, access requirements and current walkthrough. |
| What did you change after a launch went wrong? | Incident, personal decision, evidence of recovery and a safe public summary. |
| Which details should the twin decline? | Confidential work, speculative numbers, stale availability or personal details. |

For each answer supply the exact public wording, source URL or document, date checked, limits, and whether it may be quoted publicly. Private supporting documents stay outside the website. Publish a public source first, then add the approved excerpt and sample questions to content/twin-facts.json. The build rejects excerpts that drift from their source. Run npm run build, npm test and a live question check after editing.

## Launch configuration

The local preview runs Qwen2.5-0.5B-Instruct via llama.cpp on loopback. The public Worker can use an HTTPS chat-completions endpoint with TWIN_ENDPOINT, TWIN_MODEL and a server-side TWIN_API_KEY secret. Keep the existing rate limiter bound. Confirm the provider supports the chosen model ID, message format, max_tokens and short numeric replies. Use public test questions, verify model mode and expected IDs, and review the provider's retention terms and privacy notice before enabling it for visitors. A Codex model listing alone does not verify hosted API access. Without a configured endpoint the public index still works.

## Existing films for the next media review

| Product | Owning repository path | Runtime and format |
| --- | --- | --- |
| SproutCrew teaser | BFF/docs/brand/ads/out/sproutcrew-teaser-16x9.mp4 | 38.4 s, 1920 × 1080 |
| SproutCrew trailer | BFF/docs/brand/ads/out/sproutcrew-trailer-16x9.mp4 | 50.4 s, 1920 × 1080 |
| SproutCrew beta walkthrough, already represented in Build | BFF/website/assets/sproutcrew-writing-beta.mp4 | 28.8 s, 1920 × 1080 |
| SproutRoute App Store preview | sproutroute-ios/docs/app-store/video/sproutroute-app-preview-iphone.mp4 | 25 s, 886 × 1920 |
| SproutRoute trailer | sproutroute-ios/docs/app-store/video/sproutroute-trailer-9x16.mp4 | 32.6 s, 1080 × 1920 |

Each file has H.264 video and AAC audio. SproutCrew also has square and portrait exports. Review the older footage against the rebuilt UX before choosing the launch film.
