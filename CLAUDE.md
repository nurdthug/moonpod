# MoonPod — Operating Brief for Claude Code

This repository is the production source of truth for MoonPod, migrated off Replit.
The full operating brief is the handoff document:
**`MoonPod_Complete_Claude_Handoff_Plain_Text.pdf`** (kept at the project root). Read it
before making structural changes. This file summarizes it and records current status.

Project owner and legal entity: **Opin Global**. Domain: **moonpod.space**.

## The concept
MoonPod turns "to the moon" into a real lunar-payload mission. Two on-chain layers:
Genesis Pod NFTs (ERC-721, the original participation layer) and the **$MOONPOD** ERC-20
token (access, governance, community utility), plus future mission records and a long-term
return-mission concept subject to feasibility, contracts, law, funding, and partnerships.

## Four information layers — keep them separate
1. The official published whitepaper (v1.1, Aug 2025).
2. Claims currently on moonpod.space.
3. Prior founder decisions / planning (outside the whitepaper).
4. Unresolved decisions.
Where they conflict, **document the conflict** (see `docs/`). Do not silently pick one.

## Non-negotiable rules
Do not: invent contracts, wallet ownership, partnerships, launch dates, or tokenomics;
preserve fake counters or contradictory status labels; accept funds through placeholder
logic; store secrets in Git; deploy to mainnet without explicit approval; move funds;
publish unverified contract addresses; or treat the current website as the sole truth.
**No mainnet deployment, fund movement, liquidity creation, public contract address, or
public purchasing without explicit written approval from the project owner after testing and review.**

## Repository map
```
moonpod/
  CLAUDE.md                     ← this file
  README.md
  MoonPod_..._Handoff...pdf     ← full operating brief
  contracts/                    ← Hardhat + Solidity (token, presale, vesting)
    contracts/                  MoonPodToken.sol, MoonPodPresale.sol, MoonPodTeamVesting.sol
    config/tokenomics.ts        single source of allocation/supply constants
    test/                       full test suite (46 tests, all passing)
    ignition/modules/MoonPod.ts deterministic deployment module (testnet)
    deployments/                versioned address records the website reads
    hardhat.config.ts
  website/                      ← Vite static site for GitHub Pages
    index.html, src/, public/CNAME
  docs/                         ← audits & decisions (start here)
  .github/workflows/            ← test-contracts.yml, deploy-pages.yml
```

## Current status (as of June 23, 2026)
- Contracts implemented and **fully tested** (46 tests, all passing).
- Frontend builds and renders a **prelaunch** state: no fake counters, purchasing disabled.
- **EDR fix applied**: upgraded `@nomicfoundation/edr` from `0.12.0-next.23` to `0.12.1`
  which ships a properly signed binary for macOS Tahoe. The `xattr -c` workaround is no
  longer needed. `npx hardhat test` works cleanly on every run.
- **2026-07-05 session**: supply approved (8,888,888,888); site migrated to GitHub Pages
  (repo nurdthug/moonpod, DNS moved off Replit, mail records preserved); Replit source export
  obtained (in `../replit-export/`, outside the repo); Sepolia rehearsal deployed via
  Remix + MetaMask: token 0x6fb04b88f19ba273752e6e18733d756b0a11d937, vesting
  0xe0122e3db795b47a4126664332266cffbff17bb4, presale 0xecd729557b3f792c721f77be5edcaca059882be6
  (placeholder pricing, sale not funded/enabled). Still pending: allocation transfers on testnet,
  Etherscan source verification, security review, pricing/multisig approvals, forensic audit.

## Working specification
- Token: name MoonPod, symbol MOONPOD, 18 decimals, fixed supply **8,888,888,888**
  (**APPROVED by the project owner 2026-07-05**, resolving the website's 1,000,000,000 conflict;
  see `docs/tokenomics-decision.md`). Pricing, multisig, and treasury still pending.
- Allocations: presale 40%, liquidity 20%, ecosystem 20%, team 10% (2y vest / 6mo cliff),
  treasury 10%. These sum exactly to total supply in base units (asserted by tests).
- Presale: ETH-denominated (no-oracle) model recommended; final pricing pending approval.

## Docs index
`current-state-audit.md`, `whitepaper-record.md`, `live-site-audit.md`,
`genesis-pod-audit.md`, `tokenomics-decision.md`, `wallet-reconciliation.md`,
`security-model.md`, `legal-claims-audit.md`, `launch-checklist.md`.
