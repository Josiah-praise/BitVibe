# BitVibe Deployment Guide

## Deployment Information

**Deployer Address**: `STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74`

## Pre-Deployment Checklist

- [x] Contracts validated (`clarinet check`)
- [x] All tests passing (15/15)
- [x] Documentation complete
- [ ] Testnet STX acquired for gas fees
- [ ] Contracts deployed to testnet
- [ ] Frontend integration tested
- [ ] Mainnet deployment (if applicable)

## Deployment Steps

### 1. Get Testnet STX

Visit the Stacks testnet faucet to get STX for gas fees:
```
https://explorer.hiro.so/sandbox/faucet?chain=testnet
```

Enter your address: `STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74`

Request testnet STX (you'll need ~1 STX for deployment).

### 2. Configure Deployment

Your `Clarinet.toml` is already configured with the contracts.

### 3. Deploy to Testnet

```bash
# Deploy all contracts to testnet
clarinet deploy --testnet
```

This will deploy in order:
1. `sip-010-trait` (trait definition)
2. `sbtc-token` (mock for testing - use real sBTC in production)
3. `bitvibe-tipping` (main contract)

### 4. Verify Deployment

After deployment, verify contracts on Stacks Explorer:
```
https://explorer.hiro.so/?chain=testnet
```

Search for your deployer address to see deployed contracts.

### 5. Update Contract Addresses

After deployment, update the following files with actual contract addresses:

**FRONTEND_NOTES.md** - Update contract addresses:
```javascript
const CONTRACTS = {
  testnet: {
    tipping: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.bitvibe-tipping',
    sbtc: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.sbtc-token'
  }
};
```

## Important Notes

### sBTC Token Contract

**For Testing**: Use the deployed `sbtc-token` mock contract
**For Production**: Replace with actual sBTC contract address

Real sBTC contract addresses (when available):
- Testnet: Check https://github.com/stacks-network/sbtc for latest testnet contract
- Mainnet: Use official sBTC mainnet contract

### Updating Tipping Contract for Real sBTC

When ready to use real sBTC, you'll need to deploy a new version of `bitvibe-tipping.clar` that references the actual sBTC contract instead of the mock.

In `contracts/bitvibe-tipping.clar` line 80, update:
```clarity
(contract-call? .sbtc-token transfer amount sender recipient none)
```

To:
```clarity
(contract-call? 'ACTUAL-SBTC-CONTRACT-ADDRESS.sbtc transfer amount sender recipient none)
```

## Gas Costs Estimate

Estimated deployment costs on testnet:
- `sip-010-trait`: ~500 µSTX
- `sbtc-token`: ~5,000 µSTX
- `bitvibe-tipping`: ~8,000 µSTX
- **Total**: ~0.0135 STX

## Post-Deployment Tasks

### 1. Test Deployed Contracts

```bash
# Using Clarinet console connected to testnet
clarinet console --testnet
```

### 2. Mint Test sBTC

If using the mock `sbtc-token`, mint some tokens for testing:

```clarity
;; In Clarinet console or via transaction
(contract-call? .sbtc-token mint u100000000 'YOUR-TEST-ADDRESS)
```

### 3. Test Tipping Flow

Send a test tip to verify everything works:

```javascript
// Using Stacks.js
await openContractCall({
  contractAddress: 'STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74',
  contractName: 'bitvibe-tipping',
  functionName: 'tip',
  functionArgs: [
    Cl.uint(100000),
    Cl.principal('ST2CY5V39NHDPWSXMW9QDT3HC3GD6Q6XX4CFRK9AG'),
    Cl.some(Cl.stringUtf8('Test tip!'))
  ],
  network: new StacksTestnet()
});
```

### 4. Update Frontend Configuration

Share deployed contract addresses with frontend team:
- Tipping contract: `STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.bitvibe-tipping`
- sBTC token (mock): `STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.sbtc-token`

### 5. Monitor Transactions

Monitor contract activity:
```
https://explorer.hiro.so/address/STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74?chain=testnet
```

## Mainnet Deployment (Future)

⚠️ **IMPORTANT**: Before mainnet deployment:

1. **Security Audit**: Get contracts audited by professionals
2. **Extensive Testing**: Test thoroughly on testnet for weeks
3. **Use Real sBTC**: Update contract to use actual sBTC contract
4. **Gas Preparation**: Ensure sufficient STX for mainnet deployment
5. **Backup Plan**: Have rollback strategy ready

### Mainnet Deployment Command

```bash
# Only after thorough testing and audit
clarinet deploy --mainnet
```

## Troubleshooting

### Deployment Fails

**Issue**: Insufficient balance
**Solution**: Get more STX from faucet or add funds

**Issue**: Contract already exists
**Solution**: Use a different deployer address or update contract name

**Issue**: Invalid contract syntax
**Solution**: Run `clarinet check` to validate

### Transaction Failures

**Issue**: Nonce issues
**Solution**: Wait for previous transaction to confirm

**Issue**: Gas estimation errors
**Solution**: Increase gas limit in deployment config

## Security Best Practices

1. **Never commit mnemonic** to version control
2. **Use hardware wallet** for mainnet deployment
3. **Test extensively** on testnet first
4. **Monitor deployments** for suspicious activity
5. **Rotate keys** if compromised

## Deployment Verification Checklist

After deployment, verify:
- [ ] All 3 contracts deployed successfully
- [ ] Contract addresses recorded in documentation
- [ ] Test transaction successful
- [ ] Events emitting correctly
- [ ] Read-only functions returning expected values
- [ ] Frontend can connect to contracts
- [ ] sBTC transfers working (mock or real)

## Contract Addresses

### Testnet (DEPLOYED - October 4, 2025)
- **sip-010-trait**: `STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.sip-010-trait`
- **sbtc-token**: `STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.sbtc-token`
- **bitvibe-tipping**: `STZ5Q1C2GVSMCWS9NWVDEKHNW04THC75SEGDHS74.bitvibe-tipping`

**Total Deployment Cost**: 0.079390 STX

### Mainnet
- TBD after testnet validation

## Support

If you encounter issues during deployment:
1. Check Clarinet logs for error messages
2. Verify STX balance on Stacks Explorer
3. Check Stacks status: https://status.hiro.so/
4. Refer to Clarinet docs: https://docs.hiro.so/stacks/clarinet

---

**Next Steps**: Run `clarinet deploy --testnet` when you have testnet STX!
