Stacks Vibe Coding Hackathon
BitVibe: AI-Driven SocialFi Tipping Platform (PRD)
Objective
Goal: Build a functional, user-friendly dApp that unlocks Bitcoin’s economy by enabling instant, low-cost tipping for creators, leveraging Stacks’ sBTC and AI tools (Cursor, Claude Code) for rapid development. Target a top-3 placement in the hackathon by addressing SocialFi/Utility themes and showcasing Bitcoin alignment, technical quality, and a memorable pitch.
Problem: Creators lose 30-50% of revenue to Web2 platforms’ fees (e.g., YouTube, Patreon). Fans lack seamless ways to tip in Bitcoin, and crypto solutions are complex or costly.
Solution: BitVibe is a browser extension and dApp that lets users tip creators in sBTC on existing platforms, with AI suggesting tip amounts based on engagement (e.g., likes, views). Clarity contracts ensure trustless payments, settled on Bitcoin’s L1, with an option to Stack sBTC for BTC yields.

Key Features
Minimum Viable Product (MVP)
Tipping Extension:
Browser extension (Chrome) detects content on X/YouTube and displays a “Tip in sBTC” button.
Users connect a Stacks wallet (Leather) via Stacks.js to send sBTC tips.
AI suggests tip amounts (e.g., 0.0001 sBTC for 1K likes) based on engagement.
Clarity Tipping Contract:
Trustless contract: (tip (amount uint) (recipient principal)) transfers sBTC from sender to creator, settled on Bitcoin.
Validates sender’s wallet signature and sufficient balance.
Creator Dashboard:
Web UI showing received sBTC tips, USD conversion, and Stacking yield estimates.
Button to claim tips or initiate Stacking for BTC rewards.
AI Tip Suggestion:
Rule-based AI (Claude Code) analyzes content metrics (e.g., likes, views) to suggest tip amounts.
Hosted on a lightweight Node.js server or mocked for MVP.
Stretch Goals (if time allows)
Stacking Integration: Clarity contract to lock sBTC for BTC yields via Proof-of-Transfer (PoX).
Multi-Platform Support: Extend to YouTube/Twitch.
Social Sharing: Auto-post tip confirmations to X as NFTs.
Technical Requirements
Tech Stack
Blockchain: Stacks (testnet), Clarity for smart contracts, Stacks.js for wallet integration.
Frontend: React (browser extension + dashboard), hosted on Vercel.
AI: Claude Code for tip suggestion logic (rule-based), Node.js for API.
Tools: Cursor for rapid UI/contract coding, Hiro sandbox for testing.
Wallet: Leather for sBTC transactions.
Architecture
Extension: Detects X/YouTube URLs, fetches engagement via APIs (e.g., X API), displays tip button.
AI Module: Rule-based logic (e.g., if likes > 1000, suggest 0.0001 sBTC) hosted on Node.js or mocked.
Clarity Contract: Handles sBTC transfer, emits event for frontend confirmation.
Dashboard: Queries Stacks API for tip history, displays Stacking yields.
Security
Validate wallet signatures to prevent unauthorized tips.
Test contract for reentrancy and balance errors.
Use Clarity’s predictable execution to ensure no side effects.
User Stories
As a fan, I want to tip my favorite X creator in sBTC with one click, so I can support them without high fees.
Acceptance: Extension detects post, suggests tip (e.g., 0.0001 sBTC), completes on-chain transfer.
As a creator, I want to see my sBTC tips and potential BTC yields, so I can track earnings easily.

