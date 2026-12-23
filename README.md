# Plan Your Med: Natural-Remedy Companion

A mobile companion that turns a plain-language health problem into a staged natural-remedy plan, daily check-ins, a progress tracker and a shop list, framed around safety.

**Case study:** https://darshni-portfolio.pages.dev/projects/plan-your-med · Prototype, not a medical product

## The problem
People with everyday, long-running issues such as joint pain, acidity, headaches or poor sleep search for natural remedies and find generic advice that ignores their diet, allergies and lifestyle. They have no plan to follow, no way to see whether they're improving, and nowhere to turn the plan into a shopping list. Advice that is too confident, or that fails to point people to a doctor, can cause harm.

## What it does
- A short profile: age, gender, diet, lifestyle, allergies, medication
- **Tell Me Your Problem:** describe the issue in free text, with tappable examples
- A **staged plan** with an estimated timeframe
- Daily check-ins and a progress view, with an explained empty state until the first check-in
- A shop list for what the plan needs
- Five tabs: Home, My Plan, Progress, Shop, Profile

## Key decisions
- **A staged plan, not a chat assistant** or a one-time report, so there is something to follow and measure.
- **Small chained steps instead of one large prompt:** understand the problem, read the profile, build the plan, estimate a timeframe, check medication clashes, find products. Each step has one job and is easier to review.
- **Safety inside the flow:** a Doctor's Note in the plan and a third-party-testing tip in the shop list.
- **A product-designer self-review:** I reviewed every screen and wrote a prioritised list of fixes (see Limitations).

## Tech
React Native, Expo, Groq API (hosted LLM)

## Run locally
```bash
git clone https://github.com/Darshni06/Plan-Your-Medicine
cd Plan-Your-Medicine
npm install
cp .env.example .env   # add your own Groq API key
npx expo start
```
Press `w` to open it in the browser or scan the QR code with Expo Go. Don't commit your key. For anything public, move the API call behind a small server.

## Status and limitations
- Tested end to end with one sample profile (age 20, vegetarian, desk-based) and the problem "chronic knee pain, worse in cold weather", which produced a three-stage plan.
- **Not reviewed by a clinician and not tested with users.** AI output can be wrong or overconfident.
- Known issues from my own review: some labels overstate benefits, prompt wording leaks into the interface, prices show no currency, the error copy blames the user, and the dark navy and gold palette reads as finance rather than natural health.
- Planned next: a "when to see a doctor" check before any plan, second-person wording, clinician review, and a lighter natural palette.
