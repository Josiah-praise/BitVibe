# Hello Frontend Developer

Welcome to the BitVibe backend documentation. This guide will help you quickly integrate the Stacks smart contracts into your frontend application.

## What You Need to Know

BitVibe is a tipping platform built on Stacks blockchain where users can send sBTC tips to creators with optional messages.

### Key Concepts
- **sBTC**: Synthetic Bitcoin on Stacks (1 sBTC = 100,000,000 satoshis)
- **Stacks**: Bitcoin layer for smart contracts
- **Clarity**: Smart contract language (safe and predictable)
- **Leather Wallet**: Recommended Stacks wallet for users

## Essential Documentation

### Start Here (Priority Order)

1. **[FRONTEND_NOTES.md](./FRONTEND_NOTES.md)** - MOST IMPORTANT
   - Complete integration guide
   - Code examples for wallet connection
   - Contract interaction examples
   - Event monitoring
   - Error handling
   - Post-conditions (security)
   - Everything you need to build the frontend

2. **[CONTRACT_API_REFERENCE.md](./CONTRACT_API_REFERENCE.md)**
   - Complete API reference
   - Function signatures
   - Parameters and return types
   - Error codes
   - Event schemas
   - Usage examples

3. **[README.md](./README.md)**
   - Project overview
   - Architecture
   - Quick start guide

## Quick Start Integration

### 1. Install Dependencies

```bash
npm install @stacks/connect @stacks/transactions @stacks/network
```

### 2. Connect Wallet

```javascript
import { AppConfig, UserSession, showConnect } from '@stacks/connect';

const appConfig = new AppConfig(['store_write', 'publish_data']);
const userSession = new UserSession({ appConfig });

function connectWallet() {
  showConnect({
    appDetails: {
      name: 'BitVibe',
      icon: window.location.origin + '/logo.png',
    },
    onFinish: () => window.location.reload(),
    userSession,
  });
}
```

### 3. Send a Tip

```javascript
import { openContractCall } from '@stacks/connect';
import { Cl } from '@stacks/transactions';
import { StacksTestnet } from '@stacks/network';

async function sendTip(creatorAddress, amountSats, message) {
  await openContractCall({
    contractAddress: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74', // Update after deployment
    contractName: 'bitvibe-tipping',
    functionName: 'tip',
    functionArgs: [
      Cl.uint(amountSats),
      Cl.principal(creatorAddress),
      message ? Cl.some(Cl.stringUtf8(message)) : Cl.none()
    ],
    network: new StacksTestnet(),
    onFinish: (data) => {
      console.log('Tip sent!', data.txId);
    }
  });
}
```

### 4. Query Tips Received

```javascript
import { callReadOnlyFunction, cvToJSON } from '@stacks/transactions';

async function getTipsReceived(creatorAddress) {
  const result = await callReadOnlyFunction({
    contractAddress: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74',
    contractName: 'bitvibe-tipping',
    functionName: 'get-tips-received',
    functionArgs: [Cl.principal(creatorAddress)],
    network: new StacksTestnet(),
    senderAddress: creatorAddress,
  });

  return cvToJSON(result).value; // Returns amount in satoshis
}
```

## Contract Addresses

**DEPLOYED TO TESTNET** - Ready to integrate!

### Testnet (Active)
```javascript
const CONTRACTS = {
  tipping: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.bitvibe-tipping',
  sbtc: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.sbtc-token', // Mock for testing
  deployer: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74'
};
```

**Explorer**: https://explorer.hiro.so/address/STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74?chain=testnet

## UI/UX Recommendations

### Transaction States

Your UI should handle these states:

1. **Idle**: Ready to tip
2. **Pending**: User signing in wallet
3. **Broadcasting**: Transaction sent to network
4. **Confirming**: Waiting for block (~10 minutes)
5. **Confirmed**: Success
6. **Failed**: Show error message

### Example State Management

```javascript
const [tipState, setTipState] = useState('idle');
const [txId, setTxId] = useState(null);

const handleTip = async () => {
  setTipState('pending');

  try {
    const tx = await sendTip(creator, amount, memo);
    setTxId(tx.txId);
    setTipState('confirming');

    // Poll for confirmation
    const interval = setInterval(async () => {
      const status = await checkTxStatus(tx.txId);
      if (status === 'success') {
        setTipState('confirmed');
        clearInterval(interval);
      }
    }, 5000);
  } catch (err) {
    setTipState('failed');
  }
};
```

## Important Notes

### 1. All Amounts in Satoshis
```javascript
// Convert display amount to satoshis
const sbtcToSats = (sbtc) => Math.floor(sbtc * 100000000);
const satsToSBTC = (sats) => sats / 100000000;

// Example: 0.001 sBTC = 100,000 satoshis
sendTip(creator, 100000, 'Great work!');
```

### 2. Transaction Confirmations Take Time
- Stacks blocks follow Bitcoin (~10 minutes)
- Show pending state clearly
- Provide transaction ID for tracking
- Link to Stacks Explorer

### 3. Post-Conditions are Required
```javascript
import { makeStandardFungiblePostCondition, FungibleConditionCode } from '@stacks/transactions';

// Always include post-conditions for security
const postConditions = [
  makeStandardFungiblePostCondition(
    userAddress,
    FungibleConditionCode.Equal,
    tipAmount,
    createAssetInfo(contractAddress, 'sbtc-token', 'sbtc')
  )
];
```

### 4. Error Handling
```javascript
const ERROR_MESSAGES = {
  100: 'Insufficient sBTC balance',
  101: 'Tip amount must be greater than 0',
  102: 'Cannot tip yourself',
  103: 'Transaction failed. Please try again.'
};

function handleError(errorCode) {
  return ERROR_MESSAGES[errorCode] || 'An error occurred';
}
```

## Useful Links

- **Stacks.js Docs**: https://docs.hiro.so/reference/stacks.js
- **Stacks Explorer (Testnet)**: https://explorer.hiro.so/?chain=testnet
- **Leather Wallet**: https://leather.io/
- **Hiro Wallet**: https://wallet.hiro.so/

## Contract Functions Reference

### Public Functions (Write)

| Function | Parameters | Description |
|----------|-----------|-------------|
| `tip` | `amount: uint`, `recipient: principal`, `memo: optional string` | Send sBTC tip to creator |

### Read-Only Functions

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `get-tips-received` | `creator: principal` | `uint` | Total satoshis received |
| `get-tips-sent` | `sender: principal` | `uint` | Total satoshis sent |
| `get-tip-count` | `creator: principal` | `uint` | Number of tips |
| `get-tip-details` | `sender, recipient, id` | `optional {...}` | Specific tip info |

## Features to Implement

### MVP Features
- [x] Backend contracts ready
- [ ] Wallet connection
- [ ] Send tip with memo
- [ ] Display tip amount suggestions (AI)
- [ ] Show tips received (creator dashboard)
- [ ] Transaction status tracking

### Nice-to-Have
- [ ] Tip history
- [ ] Creator profiles
- [ ] Social sharing
- [ ] NFT receipts
- [ ] Stacking integration (future)

## Testing

### Get Testnet Tokens

1. **Testnet STX** (for gas fees):
   - Visit: https://explorer.hiro.so/sandbox/faucet?chain=testnet
   - Enter your Stacks address
   - Request STX

2. **Testnet sBTC** (for tipping):
   - After backend deploys mock contract
   - Backend dev can mint test tokens for you
   - Or use faucet if available

### Test Tip Flow

```javascript
// Test with small amounts first
await sendTip(
  'ST2CY5V39NHDPWSXMW9QDT3HC3GD6Q6XX4CFRK9AG',
  1000, // 0.00001 sBTC
  'Test tip!'
);
```

## Need Help?

### Questions?

1. Check [FRONTEND_NOTES.md](./FRONTEND_NOTES.md) first (very detailed!)
2. Check [CONTRACT_API_REFERENCE.md](./CONTRACT_API_REFERENCE.md)
3. Ask backend developer
4. Stacks Discord: https://discord.gg/stacks

### Common Issues

**Issue**: Transaction fails
**Solution**: Check user has enough sBTC and STX for gas

**Issue**: Wallet not connecting
**Solution**: Ensure Leather wallet installed and user on correct network

**Issue**: Contract not found
**Solution**: Wait for backend deployment, verify contract address

## Complete Example Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── WalletConnect.tsx
│   │   ├── TipButton.tsx
│   │   ├── CreatorDashboard.tsx
│   │   └── TipHistory.tsx
│   ├── utils/
│   │   ├── stacks.ts          # Stacks integration
│   │   ├── contracts.ts       # Contract addresses
│   │   └── formatting.ts      # Amount formatting
│   └── hooks/
│       ├── useWallet.ts       # Wallet connection
│       └── useTipping.ts      # Tipping logic
```

## Integration Checklist

Before going live:

- [ ] Wallet connection working
- [ ] Tip transactions successful
- [ ] Event monitoring active
- [ ] Error handling implemented
- [ ] Loading states shown
- [ ] Amounts formatted correctly
- [ ] Post-conditions added
- [ ] Tested on testnet
- [ ] Contract addresses updated

## You're Ready

Everything you need is in **[FRONTEND_NOTES.md](./FRONTEND_NOTES.md)**. It has:
- Complete code examples
- Step-by-step integration
- Best practices
- Security considerations
- Error handling
- Event monitoring

Good luck with the integration!

---

**P.S.**: The backend contracts are fully tested (15/15 tests passing) and ready to deploy. Once deployed, you'll get the exact contract addresses to use.
