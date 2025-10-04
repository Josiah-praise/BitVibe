# BitVibe Smart Contract API Reference

## Overview
This document provides a complete reference for the BitVibe smart contracts deployed on Stacks blockchain. All contracts use Clarity programming language and are fully tested.

## Contracts

### 1. bitvibe-tipping.clar
Main tipping contract that handles sBTC transfers from fans to creators.

### 2. sbtc-token.clar (Mock for Local Testing)
SIP-010 compliant fungible token contract. **Note**: This is a mock implementation for local testing. In production, use the official sBTC contract.

### 3. sip-010-trait.clar
Standard trait definition for SIP-010 fungible tokens.

---

## bitvibe-tipping Contract

### Public Functions

#### `tip`
Send sBTC tip to a creator

**Signature**:
```clarity
(define-public (tip
  (amount uint)
  (recipient principal)
  (memo (optional (string-utf8 256)))
) (response bool uint))
```

**Parameters**:
- `amount` (uint): Tip amount in satoshis (1 sBTC = 100,000,000 satoshis)
- `recipient` (principal): Creator's Stacks address
- `memo` (optional string-utf8 256): Optional message (max 256 UTF-8 characters)

**Returns**:
- `(ok true)` on success
- `(err u100)` - ERR-INSUFFICIENT-BALANCE: User doesn't have enough sBTC
- `(err u101)` - ERR-INVALID-AMOUNT: Amount must be greater than 0
- `(err u102)` - ERR-INVALID-RECIPIENT: Cannot tip yourself
- `(err u103)` - ERR-TRANSFER-FAILED: sBTC transfer failed

**Events Emitted**:
```clarity
{
  event: "tip",
  sender: principal,
  recipient: principal,
  amount: uint,
  memo: (optional string-utf8),
  tip-id: uint,
  block-height: uint
}
```

**Example Usage (Stacks.js)**:
```javascript
const response = await openContractCall({
  contractAddress: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
  contractName: 'bitvibe-tipping',
  functionName: 'tip',
  functionArgs: [
    Cl.uint(100000), // 0.001 sBTC
    Cl.principal('ST2CY5V39NHDPWSXMW9QDT3HC3GD6Q6XX4CFRK9AG'),
    Cl.some(Cl.stringUtf8('Great content!'))
  ],
  postConditions: [/* ... */],
  network: new StacksTestnet()
});
```

---

### Read-Only Functions

#### `get-tips-received`
Get total sBTC tips received by a creator

**Signature**:
```clarity
(define-read-only (get-tips-received (creator principal)) uint)
```

**Parameters**:
- `creator` (principal): Creator's address

**Returns**:
- `uint`: Total satoshis received (0 if none)

**Example**:
```javascript
const result = await callReadOnlyFunction({
  contractAddress: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
  contractName: 'bitvibe-tipping',
  functionName: 'get-tips-received',
  functionArgs: [Cl.principal('ST2CY5V39NHDPWSXMW9QDT3HC3GD6Q6XX4CFRK9AG')],
  network: new StacksTestnet(),
  senderAddress: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM'
});

console.log(cvToJSON(result).value); // e.g., 5000000 (0.05 sBTC)
```

---

#### `get-tips-sent`
Get total sBTC tips sent by a user

**Signature**:
```clarity
(define-read-only (get-tips-sent (sender principal)) uint)
```

**Parameters**:
- `sender` (principal): User's address

**Returns**:
- `uint`: Total satoshis sent (0 if none)

**Example**:
```javascript
const result = await callReadOnlyFunction({
  contractAddress: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
  contractName: 'bitvibe-tipping',
  functionName: 'get-tips-sent',
  functionArgs: [Cl.principal(userAddress)],
  network: new StacksTestnet(),
  senderAddress: userAddress
});
```

---

#### `get-tip-count`
Get number of tips received by a creator

**Signature**:
```clarity
(define-read-only (get-tip-count (creator principal)) uint)
```

**Parameters**:
- `creator` (principal): Creator's address

**Returns**:
- `uint`: Number of tips (0 if none)

**Example**:
```javascript
const result = await callReadOnlyFunction({
  contractAddress: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
  contractName: 'bitvibe-tipping',
  functionName: 'get-tip-count',
  functionArgs: [Cl.principal(creatorAddress)],
  network: new StacksTestnet(),
  senderAddress: creatorAddress
});
```

---

#### `get-tip-details`
Get details of a specific tip

**Signature**:
```clarity
(define-read-only (get-tip-details
  (sender principal)
  (recipient principal)
  (tip-id uint)
) (optional {
  amount: uint,
  memo: (optional (string-utf8 256)),
  block-height: uint,
  timestamp: uint
}))
```

**Parameters**:
- `sender` (principal): Sender's address
- `recipient` (principal): Recipient's address
- `tip-id` (uint): Unique tip ID

**Returns**:
- `(some {...})` if tip exists
- `none` if tip not found

**Example**:
```javascript
const result = await callReadOnlyFunction({
  contractAddress: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
  contractName: 'bitvibe-tipping',
  functionName: 'get-tip-details',
  functionArgs: [
    Cl.principal(senderAddress),
    Cl.principal(recipientAddress),
    Cl.uint(0)
  ],
  network: new StacksTestnet(),
  senderAddress: senderAddress
});
```

---

#### `get-tip-counter`
Get current global tip counter

**Signature**:
```clarity
(define-read-only (get-tip-counter) uint)
```

**Returns**:
- `uint`: Current tip counter value

---

#### `get-contract-owner`
Get contract deployer address

**Signature**:
```clarity
(define-read-only (get-contract-owner) principal)
```

**Returns**:
- `principal`: Contract owner address

---

## Error Codes Reference

| Code | Constant | Description |
|------|----------|-------------|
| u100 | ERR-INSUFFICIENT-BALANCE | User doesn't have enough sBTC to complete tip |
| u101 | ERR-INVALID-AMOUNT | Tip amount must be greater than 0 |
| u102 | ERR-INVALID-RECIPIENT | Cannot send tip to yourself |
| u103 | ERR-TRANSFER-FAILED | sBTC token transfer failed (check balance) |

---

## Events

### Tip Event
Emitted whenever a successful tip is sent.

**Structure**:
```clarity
{
  event: "tip",                    // Event type identifier
  sender: principal,               // Tipper's address
  recipient: principal,            // Creator's address
  amount: uint,                    // Amount in satoshis
  memo: (optional string-utf8),   // Optional message
  tip-id: uint,                    // Unique tip ID
  block-height: uint              // Stacks block height
}
```

**Listening for Events (via Stacks API)**:
```javascript
// Poll for new tips to a creator
async function pollCreatorTips(creatorAddress) {
  const response = await fetch(
    `https://api.testnet.hiro.so/extended/v1/address/${creatorAddress}/transactions`
  );
  const data = await response.json();

  const tipTxs = data.results.filter(tx =>
    tx.tx_type === 'contract_call' &&
    tx.contract_call?.contract_id?.includes('bitvibe-tipping') &&
    tx.contract_call?.function_name === 'tip'
  );

  return tipTxs;
}
```

---

## Data Structures

### Tips Received Map
Tracks total tips received per creator.

**Key**: `principal` (creator address)
**Value**: `uint` (total satoshis received)

### Tips Sent Map
Tracks total tips sent per user.

**Key**: `principal` (sender address)
**Value**: `uint` (total satoshis sent)

### Tip Count Map
Tracks number of tips per creator.

**Key**: `principal` (creator address)
**Value**: `uint` (count of tips)

### Tip History Map
Stores individual tip details.

**Key**:
```clarity
{
  sender: principal,
  recipient: principal,
  id: uint
}
```

**Value**:
```clarity
{
  amount: uint,
  memo: (optional (string-utf8 256)),
  block-height: uint,
  timestamp: uint
}
```

---

## Security Considerations

### Post-Conditions
Always use post-conditions when calling `tip` function to ensure expected token transfers:

```javascript
import { makeStandardFungiblePostCondition, FungibleConditionCode } from '@stacks/transactions';

const postConditions = [
  makeStandardFungiblePostCondition(
    senderAddress,
    FungibleConditionCode.Equal,
    tipAmount,
    createAssetInfo(
      sbtcContractAddress,
      'sbtc-token',
      'sbtc'
    )
  )
];
```

### Validation
The contract performs these validations:
1. Amount must be > 0
2. Sender cannot be same as recipient
3. Sender must have sufficient sBTC balance
4. Only sender can initiate their own tips (tx-sender check)

### Reentrancy Protection
Clarity's design prevents reentrancy attacks. All state changes happen atomically.

---

## Gas Costs (Estimated)

| Function | Estimated Gas (µSTX) |
|----------|---------------------|
| `tip` | ~5,000 - 10,000 |
| `get-tips-received` | ~500 (read-only) |
| `get-tips-sent` | ~500 (read-only) |
| `get-tip-count` | ~500 (read-only) |
| `get-tip-details` | ~600 (read-only) |

*Note: Gas costs vary based on network congestion. Read-only functions don't consume gas when called via API.*

---

## Testing

All contracts have comprehensive test coverage. Run tests:

```bash
npm install
npm test
```

Test coverage includes:
- Successful tip sending (with/without memo)
- Multiple tips to same creator
- Multiple creators
- Amount validation (zero amount fails)
- Self-tipping prevention
- Insufficient balance handling
- Memo length limits (256 chars)
- Read-only function accuracy
- Event emission
- Token balance verification

---

## Deployment

### Local Development (Clarinet)
```bash
clarinet check       # Validate contracts
npm test            # Run tests
clarinet console    # Interactive REPL
```

### Testnet Deployment
```bash
clarinet deploy --testnet
```

### Mainnet Deployment
1. Audit contracts thoroughly
2. Deploy to testnet and test extensively
3. Deploy to mainnet:
```bash
clarinet deploy --mainnet
```

---

## Example: Complete Tip Flow

```javascript
import { openContractCall, PostConditionMode } from '@stacks/connect';
import { makeStandardFungiblePostCondition, FungibleConditionCode, createAssetInfo } from '@stacks/transactions';
import { Cl } from '@stacks/transactions';

async function sendTip(recipientAddress, amountSats, message) {
  // 1. Create post-condition
  const postConditions = [
    makeStandardFungiblePostCondition(
      userAddress,
      FungibleConditionCode.Equal,
      amountSats,
      createAssetInfo(
        'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
        'sbtc-token',
        'sbtc'
      )
    )
  ];

  // 2. Build function arguments
  const functionArgs = [
    Cl.uint(amountSats),
    Cl.principal(recipientAddress),
    message ? Cl.some(Cl.stringUtf8(message)) : Cl.none()
  ];

  // 3. Execute contract call
  const result = await openContractCall({
    contractAddress: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
    contractName: 'bitvibe-tipping',
    functionName: 'tip',
    functionArgs,
    postConditions,
    postConditionMode: PostConditionMode.Deny,
    network: new StacksTestnet(),
    onFinish: (data) => {
      console.log('Tip sent! TX ID:', data.txId);
    }
  });

  return result;
}
```

---

## Support & Documentation

- **Stacks.js Docs**: https://docs.hiro.so/reference/stacks.js
- **Clarity Language**: https://docs.stacks.co/clarity
- **Stacks Explorer (Testnet)**: https://explorer.hiro.so/?chain=testnet

---

## Changelog

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2025-10-04 | Initial implementation with core tipping functionality |

---

## License

MIT License - see project root for details
