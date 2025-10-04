# CRITICAL SECURITY WARNING

## Immediate Action Required

**WARNING: YOUR MNEMONIC PHRASE HAS BEEN EXPOSED**

The mnemonic phrase you shared in this conversation should be considered **COMPROMISED** and must be rotated immediately.

## What You Must Do Now

### 1. Transfer All Assets (If Any)

If this wallet contains any STX or other assets:

```bash
# Create a NEW wallet with a NEW mnemonic
# DO NOT reuse the exposed one!

# Transfer all assets to the new wallet
# Then abandon the old wallet completely
```

### 2. Create New Wallet

Use one of these methods to create a secure wallet:

**Option A: Hiro Wallet (Recommended)**
1. Download Hiro Wallet: https://wallet.hiro.so/
2. Create new wallet (it will generate a secure mnemonic)
3. **WRITE DOWN** the mnemonic on paper
4. Store it in a secure location (safe, vault, etc.)
5. **NEVER** share it or type it anywhere

**Option B: Leather Wallet**
1. Install Leather browser extension
2. Create new wallet
3. Securely store the mnemonic offline

**Option C: Command Line (Advanced)**
```bash
# Generate new wallet using Stacks CLI
npm install -g @stacks/cli
stx make_keychain -t
# This generates a NEW mnemonic - store it securely!
```

### 3. Update Deployment

Once you have a new secure wallet:

1. Get the new address from your wallet
2. Update `DEPLOYMENT_GUIDE.md` with the new address
3. Get testnet STX for the new address
4. Deploy contracts from the new address

## Security Best Practices Going Forward

### DO

- Store mnemonics offline (paper, metal backup)
- Use hardware wallets for mainnet (Ledger, Trezor)
- Keep backups in secure locations (safe, bank vault)
- Use environment variables for sensitive data
- Add `.env` to `.gitignore` (already done)
- Use different wallets for dev/test/production

### DON'T

- **NEVER** share your mnemonic with anyone
- **NEVER** type it in chat, email, or Discord
- **NEVER** store it in code or config files
- **NEVER** commit it to Git
- **NEVER** take screenshots of it
- **NEVER** store it in cloud services (Dropbox, Google Drive, etc.)

## For Testnet Development

For testnet, it's acceptable to use a dedicated testnet-only wallet:

1. Create a wallet specifically for testnet
2. Only fund it with testnet STX (no real value)
3. Mark it clearly as "TESTNET ONLY"
4. Still don't share the mnemonic publicly

## For Mainnet Deployment

When deploying to mainnet:

1. **MUST** use a hardware wallet (Ledger/Trezor)
2. **MUST** store mnemonic in multiple secure offline locations
3. **MUST** use multi-signature if managing significant funds
4. Consider professional custody solutions for large deployments

## How to Safely Deploy

### Using Clarinet with New Wallet

1. Create `.env` file (it's gitignored):
```bash
# .env
STACKS_PRIVATE_KEY=your-private-key-here
# NEVER commit this file!
```

2. Configure Clarinet to use environment variable:
```toml
# In settings/Testnet.toml
[accounts.deployer]
mnemonic = "$MNEMONIC"  # Reads from environment
```

3. Set environment variable temporarily:
```bash
export MNEMONIC="your new secure mnemonic"
clarinet deploy --testnet
unset MNEMONIC  # Clear it after use
```

## Emergency Contacts

If you believe assets have been compromised:
- Stacks Discord: https://discord.gg/stacks
- Hiro Support: https://www.hiro.so/support

## Checklist

- [ ] Understand the security risk
- [ ] Create new secure wallet
- [ ] Transfer any assets from old wallet
- [ ] Update deployment configuration
- [ ] Never reuse the compromised mnemonic
- [ ] Store new mnemonic securely offline
- [ ] Deploy from new secure wallet

---

**Remember**: In blockchain, you are your own bank. Security is YOUR responsibility.

If someone has access to your mnemonic, they have access to ALL your funds. Treat it like the combination to your safe.
