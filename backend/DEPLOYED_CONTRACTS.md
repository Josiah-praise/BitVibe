# Deployed Contract Information

## Testnet Deployment

**Deployment Date**: October 4, 2025
**Deployer Address**: `STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74`
**Network**: Stacks Testnet
**Total Deployment Cost**: 0.079390 STX

### Contract Addresses

1. **SIP-010 Trait**
   - Address: `STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.sip-010-trait`
   - Cost: 7,810 micro-STX
   - Purpose: Standard fungible token trait definition

2. **sBTC Token (Mock)**
   - Address: `STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.sbtc-token`
   - Cost: 23,790 micro-STX
   - Purpose: Mock SIP-010 token for testing (replace with real sBTC in production)

3. **BitVibe Tipping Contract**
   - Address: `STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.bitvibe-tipping`
   - Cost: 47,790 micro-STX
   - Purpose: Main tipping contract for sBTC transfers

## Explorer Links

- **Deployer Account**: https://explorer.hiro.so/address/STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74?chain=testnet
- **Tipping Contract**: https://explorer.hiro.so/txid/STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.bitvibe-tipping?chain=testnet
- **All Transactions**: https://explorer.hiro.so/address/STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74/transactions?chain=testnet

## Integration for Frontend

Use these addresses in your frontend application:

```javascript
const TESTNET_CONTRACTS = {
  tipping: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.bitvibe-tipping',
  sbtc: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.sbtc-token',
  deployer: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74'
};
```

## Testing the Deployment

### 1. Mint Test sBTC Tokens

Since we deployed a mock sBTC token, you can mint tokens for testing:

```clarity
(contract-call? 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.sbtc-token mint u100000000 'YOUR-TEST-ADDRESS)
```

This mints 1 sBTC (100,000,000 satoshis) to your test address.

### 2. Send a Test Tip

```javascript
import { openContractCall } from '@stacks/connect';
import { Cl } from '@stacks/transactions';
import { StacksTestnet } from '@stacks/network';

await openContractCall({
  contractAddress: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74',
  contractName: 'bitvibe-tipping',
  functionName: 'tip',
  functionArgs: [
    Cl.uint(100000), // 0.001 sBTC
    Cl.principal('CREATOR-ADDRESS'),
    Cl.some(Cl.stringUtf8('Test tip!'))
  ],
  network: new StacksTestnet()
});
```

### 3. Query Tips Received

```javascript
import { callReadOnlyFunction, cvToJSON } from '@stacks/transactions';

const result = await callReadOnlyFunction({
  contractAddress: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74',
  contractName: 'bitvibe-tipping',
  functionName: 'get-tips-received',
  functionArgs: [Cl.principal('CREATOR-ADDRESS')],
  network: new StacksTestnet(),
  senderAddress: 'CREATOR-ADDRESS'
});

console.log('Total tips:', cvToJSON(result).value);
```

## Next Steps

1. **Mint Test Tokens**: Use the deployer account to mint test sBTC for users
2. **Test Tipping Flow**: Send test tips between addresses
3. **Verify Events**: Check that tip events are emitting correctly
4. **Frontend Integration**: Share these addresses with frontend team
5. **Monitor Transactions**: Watch the Explorer for any issues

## Important Notes

- The `sbtc-token` contract is a **mock** for testing purposes only
- In production, replace with the actual sBTC contract address
- All amounts are in satoshis (1 sBTC = 100,000,000 satoshis)
- Testnet STX has no real value - safe for testing
- Monitor the deployer address for any unexpected activity

## Deployment Verification Checklist

- [x] All 3 contracts deployed successfully
- [x] Contract addresses documented
- [ ] Test tip transaction successful
- [ ] Events emitting correctly
- [ ] Read-only functions working
- [ ] Frontend can connect to contracts
- [ ] sBTC transfers working (mock)

## Support

If you encounter issues with the deployed contracts:
- Check contract on Explorer (links above)
- Verify transaction status
- Check Stacks API: https://api.testnet.hiro.so
- Review contract source code in this repository
