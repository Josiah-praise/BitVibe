# Frontend Developer Notes - BitVibe

## Quick Start

### Required Packages
```bash
npm install @stacks/connect @stacks/transactions @stacks/network
```

### Network Configuration
```javascript
import { StacksTestnet, StacksMainnet } from '@stacks/network';

// For development
const network = new StacksTestnet();

// For production
const network = new StacksMainnet();
```

## Wallet Integration

### Connect Leather Wallet
```javascript
import { AppConfig, UserSession, showConnect } from '@stacks/connect';

const appConfig = new AppConfig(['store_write', 'publish_data']);
const userSession = new UserSession({ appConfig });

function connectWallet() {
  showConnect({
    appDetails: {
      name: 'BitVibe',
      icon: 'https://your-app-url.com/logo.png',
    },
    redirectTo: '/',
    onFinish: () => {
      window.location.reload();
    },
    userSession,
  });
}

// Check if wallet is connected
function isWalletConnected() {
  return userSession.isUserSignedIn();
}

// Get user's Stacks address
function getUserAddress() {
  const userData = userSession.loadUserData();
  return userData.profile.stxAddress.testnet; // or .mainnet
}
```

## Contract Interactions

### Contract Addresses

**TESTNET DEPLOYMENT COMPLETE** - October 4, 2025

```javascript
const CONTRACTS = {
  testnet: {
    tipping: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.bitvibe-tipping',
    sbtc: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.sbtc-token', // Mock for testing
    deployer: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74'
  },
  mainnet: {
    tipping: '[TO BE DEPLOYED]',
    sbtc: '[ACTUAL_SBTC_MAINNET_ADDRESS]' // Use real sBTC mainnet contract
  }
};
```

**Testnet Explorer**: https://explorer.hiro.so/address/STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74?chain=testnet

### Sending a Tip

```javascript
import { makeContractCall, PostConditionMode } from '@stacks/transactions';
import { Cl } from '@stacks/transactions';
import { openContractCall } from '@stacks/connect';

async function sendTip(recipientAddress, amountSats, memo = null) {
  const userAddress = getUserAddress();

  // Create post-condition for sBTC transfer
  const postConditions = [
    makeStandardFungiblePostCondition(
      userAddress,
      FungibleConditionCode.Equal,
      amountSats,
      createAssetInfo(
        CONTRACTS.testnet.sbtc.split('.')[0],
        CONTRACTS.testnet.sbtc.split('.')[1],
        'sbtc'
      )
    )
  ];

  const functionArgs = [
    Cl.uint(amountSats),
    Cl.principal(recipientAddress),
    memo ? Cl.some(Cl.stringUtf8(memo)) : Cl.none()
  ];

  const options = {
    contractAddress: CONTRACTS.testnet.tipping.split('.')[0],
    contractName: CONTRACTS.testnet.tipping.split('.')[1],
    functionName: 'tip',
    functionArgs,
    postConditions,
    postConditionMode: PostConditionMode.Deny, // IMPORTANT: Always use Deny mode
    network: new StacksTestnet(),
    appDetails: {
      name: 'BitVibe',
      icon: 'https://your-app-url.com/logo.png',
    },
    onFinish: (data) => {
      console.log('Transaction ID:', data.txId);
      // Show success message to user
      // Monitor transaction status
    },
    onCancel: () => {
      console.log('Transaction cancelled by user');
    },
  };

  await openContractCall(options);
}
```

### Read-Only Functions (No Transaction Required)

#### Get Tips Received by Creator
```javascript
import { callReadOnlyFunction, cvToJSON } from '@stacks/transactions';

async function getTipsReceived(creatorAddress) {
  const result = await callReadOnlyFunction({
    contractAddress: CONTRACTS.testnet.tipping.split('.')[0],
    contractName: CONTRACTS.testnet.tipping.split('.')[1],
    functionName: 'get-tips-received',
    functionArgs: [Cl.principal(creatorAddress)],
    network: new StacksTestnet(),
    senderAddress: creatorAddress, // Can be any address for read-only
  });

  return cvToJSON(result).value;
}
```

#### Get Tips Sent by User
```javascript
async function getTipsSent(userAddress) {
  const result = await callReadOnlyFunction({
    contractAddress: CONTRACTS.testnet.tipping.split('.')[0],
    contractName: CONTRACTS.testnet.tipping.split('.')[1],
    functionName: 'get-tips-sent',
    functionArgs: [Cl.principal(userAddress)],
    network: new StacksTestnet(),
    senderAddress: userAddress,
  });

  return cvToJSON(result).value;
}
```

#### Get Tip Count for Creator
```javascript
async function getTipCount(creatorAddress) {
  const result = await callReadOnlyFunction({
    contractAddress: CONTRACTS.testnet.tipping.split('.')[0],
    contractName: CONTRACTS.testnet.tipping.split('.')[1],
    functionName: 'get-tip-count',
    functionArgs: [Cl.principal(creatorAddress)],
    network: new StacksTestnet(),
    senderAddress: creatorAddress,
  });

  return cvToJSON(result).value;
}
```

## Event Monitoring

### Listen for Tip Events
```javascript
async function monitorTipEvents(creatorAddress) {
  const url = `https://api.testnet.hiro.so/extended/v1/address/${creatorAddress}/transactions`;

  const response = await fetch(url);
  const data = await response.json();

  // Filter for tip events
  const tipEvents = data.results
    .filter(tx =>
      tx.contract_call?.contract_id === CONTRACTS.testnet.tipping &&
      tx.contract_call?.function_name === 'tip'
    )
    .map(tx => ({
      txId: tx.tx_id,
      sender: tx.sender_address,
      recipient: creatorAddress,
      amount: tx.contract_call.function_args[0].repr, // Parse Clarity value
      memo: tx.contract_call.function_args[2].repr,
      blockHeight: tx.block_height,
      status: tx.tx_status,
      timestamp: tx.burn_block_time_iso
    }));

  return tipEvents;
}
```

### Check Transaction Status
```javascript
async function checkTransactionStatus(txId) {
  const url = `https://api.testnet.hiro.so/extended/v1/tx/${txId}`;

  const response = await fetch(url);
  const data = await response.json();

  return {
    status: data.tx_status, // 'pending', 'success', 'abort_by_response', 'abort_by_post_condition'
    blockHeight: data.block_height,
    fee: data.fee_rate,
    result: data.tx_result
  };
}
```

## AI Tip Suggestion

### Call Backend API for Tip Suggestion
```javascript
async function getSuggestedTipAmount(engagementMetrics) {
  const response = await fetch('/api/suggest-tip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      likes: engagementMetrics.likes,
      views: engagementMetrics.views,
      comments: engagementMetrics.comments,
      shares: engagementMetrics.shares,
      platform: 'twitter' // or 'youtube'
    })
  });

  const data = await response.json();

  return {
    satoshis: data.suggestedAmount,
    sbtc: data.suggestedAmount / 100000000,
    usd: data.amountUSD
  };
}
```

## sBTC Denomination Helper Functions

```javascript
// Convert satoshis to sBTC
function satsToSBTC(sats) {
  return sats / 100000000;
}

// Convert sBTC to satoshis
function sbtcToSats(sbtc) {
  return Math.floor(sbtc * 100000000);
}

// Format for display
function formatSBTC(sats) {
  return `${satsToSBTC(sats).toFixed(8)} sBTC`;
}

// Format for display with USD
function formatWithUSD(sats, btcPriceUSD) {
  const sbtc = satsToSBTC(sats);
  const usd = sbtc * btcPriceUSD;
  return `${sbtc.toFixed(8)} sBTC ($${usd.toFixed(2)})`;
}
```

## Error Handling

### Common Contract Errors
```javascript
function parseContractError(error) {
  const errorMap = {
    'err-insufficient-balance': 'Insufficient sBTC balance',
    'err-invalid-amount': 'Tip amount must be greater than 0',
    'err-invalid-recipient': 'Invalid recipient address',
    'err-unauthorized': 'Unauthorized action',
    'err-already-stacked': 'sBTC already stacked',
    'err-lock-period-not-expired': 'Lock period has not expired yet'
  };

  // Parse error from transaction result
  const errorCode = error?.value?.value || error;
  return errorMap[errorCode] || 'Transaction failed. Please try again.';
}
```

### Transaction Error Handling
```javascript
async function sendTipWithErrorHandling(recipientAddress, amountSats, memo) {
  try {
    // Check user balance first
    const balance = await getUserSBTCBalance(getUserAddress());
    if (balance < amountSats) {
      throw new Error('Insufficient sBTC balance');
    }

    // Check amount is valid
    if (amountSats <= 0) {
      throw new Error('Tip amount must be greater than 0');
    }

    // Send tip
    await sendTip(recipientAddress, amountSats, memo);

  } catch (error) {
    console.error('Tip failed:', error);
    return {
      success: false,
      error: parseContractError(error)
    };
  }
}
```

## UI/UX Recommendations

### Transaction States
Show clear UI states for transactions:

1. **Idle**: Tip button ready
2. **Pending**: User is signing transaction in wallet
3. **Broadcasting**: Transaction sent to network
4. **Confirming**: Waiting for block confirmation (~10 min)
5. **Confirmed**: Transaction successful
6. **Failed**: Transaction failed with error message

### Example Component State
```javascript
const TipButton = ({ creatorAddress, suggestedAmount }) => {
  const [state, setState] = useState('idle'); // idle, pending, broadcasting, confirming, confirmed, failed
  const [txId, setTxId] = useState(null);
  const [error, setError] = useState(null);

  const handleTip = async () => {
    setState('pending');

    try {
      const tx = await sendTip(creatorAddress, suggestedAmount, 'Great content!');
      setTxId(tx.txId);
      setState('confirming');

      // Poll for confirmation
      const interval = setInterval(async () => {
        const status = await checkTransactionStatus(tx.txId);
        if (status.status === 'success') {
          setState('confirmed');
          clearInterval(interval);
        } else if (status.status.startsWith('abort')) {
          setState('failed');
          setError(parseContractError(status.result));
          clearInterval(interval);
        }
      }, 5000); // Check every 5 seconds

    } catch (err) {
      setState('failed');
      setError(err.message);
    }
  };

  return (
    <button onClick={handleTip} disabled={state !== 'idle'}>
      {state === 'idle' && `Tip ${formatSBTC(suggestedAmount)}`}
      {state === 'pending' && 'Waiting for wallet...'}
      {state === 'confirming' && 'Confirming...'}
      {state === 'confirmed' && 'Tip sent!'}
      {state === 'failed' && `Failed: ${error}`}
    </button>
  );
};
```

## Important Notes

### 🔴 Critical
1. **Always use `PostConditionMode.Deny`** - This prevents unexpected asset transfers
2. **Always validate amounts** - Check balance before sending transactions
3. **All amounts are in satoshis** - 1 sBTC = 100,000,000 satoshis
4. **Transaction confirmations take ~10 minutes** - Stacks blocks follow Bitcoin block time
5. **Users pay STX for gas fees** - Factor this into UX messaging

### ⚠️ Security
1. Never store private keys in frontend code
2. Always validate user input (amounts, addresses)
3. Use post-conditions on all token transfers
4. Validate addresses using Stacks.js utilities
5. Handle wallet connection states securely

### Best Practices
1. Show pending states clearly to users
2. Provide transaction IDs for users to track
3. Link to Stacks Explorer for transaction details
4. Cache read-only function results to reduce API calls
5. Implement retry logic for failed transactions
6. Show clear error messages parsed from contract errors

## Testing on Testnet

### Get Testnet STX
1. Visit: https://explorer.hiro.so/sandbox/faucet?chain=testnet
2. Enter your Stacks address
3. Request testnet STX for gas fees

### Get Testnet sBTC
1. Use sBTC deposit flow (will be documented separately)
2. Or request from faucet if available
3. Test small amounts first

### Testnet Block Explorer
- View transactions: https://explorer.hiro.so/?chain=testnet
- Search by transaction ID or address
- Monitor contract events

## Contract Function Reference

### Tipping Contract (`bitvibe-tipping`)

#### Public Functions
| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `tip` | `amount: uint`, `recipient: principal`, `memo: (optional string-utf8)` | `(response bool uint)` | Send sBTC tip to creator |

#### Read-Only Functions
| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `get-tips-received` | `creator: principal` | `uint` | Total sBTC received by creator |
| `get-tips-sent` | `sender: principal` | `uint` | Total sBTC sent by user |
| `get-tip-count` | `creator: principal` | `uint` | Number of tips received |

### Stacking Contract (`bitvibe-stacking`) - STRETCH GOAL

#### Public Functions
| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `stack-sbtc` | `amount: uint`, `lock-period: uint` | `(response bool uint)` | Lock sBTC for BTC yields |
| `unstack-sbtc` | - | `(response bool uint)` | Withdraw after lock period |
| `claim-rewards` | - | `(response bool uint)` | Claim BTC rewards |

#### Read-Only Functions
| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `get-stacking-info` | `user: principal` | `{amount, start-height, lock-period, rewards}` | Get stacking position |

## Questions or Issues?

If you encounter any issues or need clarification:
1. Check the contract source code in `contracts/` directory
2. Review tests in `tests/` directory for usage examples
3. Check Stacks Explorer for transaction details
4. Refer to official Stacks.js docs: https://docs.hiro.so/reference/stacks.js

## Changelog
- **2025-10-04**: Initial documentation created
- **[TO BE UPDATED]**: Contract addresses updated after deployment
- **[TO BE UPDATED]**: sBTC contract addresses added
