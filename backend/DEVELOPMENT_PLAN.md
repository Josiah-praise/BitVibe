# BitVibe Backend Development Plan

## Project Overview
BitVibe is an AI-driven SocialFi tipping platform built on Stacks blockchain, enabling instant, low-cost creator tipping using sBTC (Synthetic Bitcoin). The platform includes a browser extension, Clarity smart contracts, and a creator dashboard.

## Research Summary

### Key Technologies
1. **Stacks Blockchain**
   - Proof of Transfer (PoX) consensus mechanism anchored to Bitcoin
   - Clarity smart contract language: decidable, safe, and Bitcoin-aware
   - Direct Bitcoin state reading capabilities in contracts

2. **sBTC (Synthetic Bitcoin)**
   - Trust-minimized 2-way peg with Bitcoin
   - Operates as SIP-010 fungible token on Stacks
   - Enables Bitcoin programmability with Clarity contracts
   - Key contracts: sBTC Registry, sBTC Token, Deposit, Withdrawal

3. **Stacks.js Integration**
   - Contract calls via `makeContractCall()`
   - Post-conditions for transaction security
   - Clarity value constructors (`Cl`) for type-safe arguments
   - Wallet integration with Leather

4. **Stacking (PoX)**
   - Lock STX/sBTC to earn BTC yields
   - Participates in consensus mechanism
   - Rewards distributed via Proof of Transfer

## Architecture Design

### Smart Contracts

#### 1. Tipping Contract (`bitvibe-tipping.clar`)
**Purpose**: Handle trustless sBTC tips from fans to creators

**Core Functions**:
- `tip`: Transfer sBTC from sender to creator
  - Parameters: `(amount uint) (recipient principal) (memo (optional (string-utf8 256)))`
  - Validates sender balance and authorization
  - Emits tip event for tracking
  - Returns success/error response

- `get-tips-received`: Query total tips for a creator
  - Parameters: `(creator principal)`
  - Returns: `uint` (total amount)

- `get-tips-sent`: Query total tips sent by a user
  - Parameters: `(sender principal)`
  - Returns: `uint` (total amount)

- `get-tip-count`: Get number of tips for a creator
  - Parameters: `(creator principal)`
  - Returns: `uint` (count)

**Data Structures**:
```clarity
;; Track tips per creator
(define-map tips-received principal uint)

;; Track tips sent per user
(define-map tips-sent principal uint)

;; Track tip count per creator
(define-map tip-count principal uint)

;; Tip event details
(define-map tip-history
  {sender: principal, recipient: principal, id: uint}
  {amount: uint, memo: (optional (string-utf8 256)), block-height: uint})
```

**Events**:
```clarity
(print {
  event: "tip",
  sender: tx-sender,
  recipient: recipient,
  amount: amount,
  memo: memo,
  block-height: block-height
})
```

**Security Considerations**:
- Post-conditions enforcement for sBTC transfers
- Reentrancy protection (Clarity's design prevents this)
- Balance validation before transfer
- Input validation for amount (must be > 0)
- Memo length limits (max 256 chars)

#### 2. Stacking Integration Contract (`bitvibe-stacking.clar`) - STRETCH GOAL
**Purpose**: Allow creators to lock sBTC for BTC yield rewards

**Core Functions**:
- `stack-sbtc`: Lock sBTC for stacking
  - Parameters: `(amount uint) (lock-period uint)`
  - Minimum lock period validation
  - Transfers sBTC to stacking contract
  - Tracks stacking position

- `unstack-sbtc`: Withdraw stacked sBTC after lock period
  - Validates lock period expired
  - Returns principal + accumulated rewards

- `get-stacking-info`: Query stacking position
  - Returns: amount, lock-period, start-height, rewards-earned

- `claim-rewards`: Claim BTC rewards without unstacking

**Data Structures**:
```clarity
(define-map stacking-positions
  principal
  {
    amount: uint,
    start-height: uint,
    lock-period: uint,
    rewards-claimed: uint
  })
```

### Integration Points

#### Frontend Requirements (to communicate to frontend dev)

**Wallet Connection**:
- Use `@stacks/connect` package
- Support Leather wallet
- Request account access on extension load
- Handle wallet connection states

**Contract Call Examples**:
```javascript
import { makeContractCall } from '@stacks/transactions';
import { Cl } from '@clarity/sdk';

// Tip function call
const tipTx = await makeContractCall({
  contractAddress: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
  contractName: 'bitvibe-tipping',
  functionName: 'tip',
  functionArgs: [
    Cl.uint(100000), // 0.001 sBTC in satoshis
    Cl.principal('ST2CY5V39NHDPWSXMW9QDT3HC3GD6Q6XX4CFRK9AG'), // creator
    Cl.some(Cl.stringUtf8('Great content!'))
  ],
  postConditionMode: PostConditionMode.Deny,
  postConditions: [
    Pc.principal(senderAddress)
      .willSendEq(100000)
      .ft('ST1...::sbtc-token::sbtc')
  ],
  network: new StacksTestnet()
});
```

**Read-Only Calls**:
```javascript
import { callReadOnlyFunction } from '@stacks/transactions';

// Query tips received
const tipsReceived = await callReadOnlyFunction({
  contractAddress: 'ST1...',
  contractName: 'bitvibe-tipping',
  functionName: 'get-tips-received',
  functionArgs: [Cl.principal(creatorAddress)],
  network: new StacksTestnet()
});
```

**Event Listening**:
- Monitor contract events via Stacks API
- Filter events by contract and function
- Parse event data for UI updates
- Endpoint: `https://api.testnet.hiro.so/extended/v1/tx/events`

**Post-Conditions**:
- Always use `PostConditionMode.Deny` for security
- Specify exact sBTC transfer amounts
- Validate expected token transfers
- Prevents unexpected asset movements

## Development Phases

### Phase 1: Core Tipping Contract (Priority 1)
**Timeline**: Days 1-2

1. **Contract Development**
   - [ ] Implement `bitvibe-tipping.clar` with core functions
   - [ ] Add data structures for tip tracking
   - [ ] Implement event emission
   - [ ] Add input validation

2. **Testing**
   - [ ] Unit tests for tip function
   - [ ] Test balance validations
   - [ ] Test event emissions
   - [ ] Test edge cases (zero amounts, invalid recipients)
   - [ ] Test read-only functions

3. **Deployment**
   - [ ] Deploy to testnet
   - [ ] Verify contract on Stacks Explorer
   - [ ] Test with Leather wallet

### Phase 2: AI Tip Suggestion Logic (Priority 2)
**Timeline**: Day 2-3

**Note**: This is backend logic, but may be implemented in Node.js API layer

**Rule-Based Algorithm**:
```javascript
function suggestTipAmount(engagementMetrics) {
  const { likes, views, comments, shares } = engagementMetrics;

  // Base calculation
  let baseTip = 0;

  // Likes-based (1 sat per 100 likes)
  if (likes > 0) baseTip += Math.floor(likes / 100);

  // Views-based (1 sat per 1000 views)
  if (views > 0) baseTip += Math.floor(views / 1000);

  // Engagement bonus (comments + shares)
  const engagement = comments + shares;
  if (engagement > 100) baseTip *= 1.5;
  else if (engagement > 50) baseTip *= 1.2;

  // Minimum tip: 1000 sats (0.00001 BTC)
  // Maximum tip: 100000 sats (0.001 BTC)
  return Math.max(1000, Math.min(100000, baseTip));
}
```

**API Endpoint Requirements**:
- `POST /api/suggest-tip`
- Request: `{ likes, views, comments, shares, platform }`
- Response: `{ suggestedAmount: number, amountUSD: number }`

### Phase 3: Stacking Integration (STRETCH GOAL)
**Timeline**: Day 3-4 (if time permits)

1. **Contract Development**
   - [ ] Implement `bitvibe-stacking.clar`
   - [ ] Add lock/unlock mechanics
   - [ ] Integrate with PoX
   - [ ] Implement reward calculations

2. **Testing**
   - [ ] Test lock period enforcement
   - [ ] Test reward distribution
   - [ ] Test early withdrawal prevention

### Phase 4: Integration & Documentation
**Timeline**: Ongoing

1. **Frontend Documentation**
   - [ ] Contract addresses (testnet/mainnet)
   - [ ] Function signatures and arguments
   - [ ] Event schemas
   - [ ] Post-condition examples
   - [ ] Error handling guide

2. **API Documentation**
   - [ ] Tip suggestion endpoint
   - [ ] Response formats
   - [ ] Rate limits

## Testing Strategy

### Contract Testing
- **Unit Tests**: Test each function in isolation
- **Integration Tests**: Test contract interactions
- **Edge Cases**: Zero amounts, invalid addresses, insufficient balances
- **Security Tests**: Reentrancy, overflow, unauthorized access
- **Gas Optimization**: Minimize contract complexity

### Tools
- Clarinet SDK for unit testing
- Vitest for test runner
- `clarinet check` for contract validation
- Stacks Explorer for testnet verification

## Security Checklist

- [ ] Input validation on all public functions
- [ ] Balance checks before transfers
- [ ] Post-conditions enforced on all token transfers
- [ ] Event emission for all state changes
- [ ] No hardcoded addresses
- [ ] Proper error handling and meaningful error messages
- [ ] Gas efficiency optimization
- [ ] Code review and audit

## Deployment Plan

### Testnet Deployment
1. Test on Clarinet local environment
2. Deploy to Stacks testnet
3. Integration testing with frontend
4. User acceptance testing

### Mainnet Deployment (if applicable)
1. Security audit
2. Final testing on testnet
3. Deploy to mainnet
4. Monitor initial transactions

## Contract Addresses (To Be Updated)

### Testnet
- Tipping Contract: `[TO BE DEPLOYED]`
- Stacking Contract: `[TO BE DEPLOYED]`

### Mainnet
- Tipping Contract: `[TO BE DEPLOYED]`
- Stacking Contract: `[TO BE DEPLOYED]`

## Dependencies

### Smart Contract Dependencies
- sBTC Token Contract (SIP-010)
- Stacks PoX Contract (for stacking)

### Package Dependencies (Already Installed)
- `@hirosystems/clarinet-sdk`: ^3.0.2
- `@stacks/transactions`: ^7.0.6
- `vitest`: ^3.1.3
- `vitest-environment-clarinet`: ^2.3.0

## Notes for Frontend Developer

1. **All contract calls require wallet connection** - Use `@stacks/connect` to integrate Leather wallet

2. **Post-conditions are mandatory** - Every tip transaction must include post-condition for sBTC transfer amount

3. **Event monitoring** - Listen for tip events to update UI in real-time

4. **Network configuration** - Use StacksTestnet initially, switch to StacksMainnet for production

5. **sBTC denomination** - All amounts in contracts are in satoshis (1 sBTC = 100,000,000 satoshis)

6. **Error handling** - Contract errors will be returned in transaction results, parse them for user-friendly messages

7. **Gas fees** - Users pay STX for transaction fees, factor this into UX

8. **Transaction confirmation** - Stacks blocks ~10 minutes (Bitcoin block time), implement pending state UI

## Risk Mitigation

### Technical Risks
- **sBTC peg reliability**: Monitor sBTC peg health
- **Network congestion**: Implement fee estimation
- **Contract bugs**: Comprehensive testing and audits

### User Experience Risks
- **High fees**: Batch transactions where possible
- **Slow confirmations**: Clear pending state indicators
- **Wallet complexity**: Clear onboarding guide

## Success Metrics

- Contract successfully deployed and verified
- Zero critical security vulnerabilities
- 100% test coverage on core functions
- Frontend integration successful
- Tip transactions complete in <15 seconds (user action to confirmation)
- Support for at least 100 concurrent tips

## Timeline Summary

- **Day 1**: Core tipping contract development and testing
- **Day 2**: Contract deployment, AI suggestion logic
- **Day 3**: Stacking integration (stretch), frontend docs
- **Day 4**: Integration testing, polish, documentation

## Next Steps

1. Implement core tipping contract
2. Write comprehensive tests
3. Deploy to testnet
4. Document contract API for frontend
5. Implement AI suggestion logic (if separate API)
6. Integration testing with frontend team
