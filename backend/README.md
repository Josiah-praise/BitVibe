# BitVibe Backend

> Smart contracts and backend infrastructure for BitVibe - AI-driven SocialFi tipping platform on Stacks blockchain

## Overview

BitVibe enables instant, low-cost creator tipping using sBTC (Synthetic Bitcoin) on the Stacks blockchain. This repository contains the Clarity smart contracts, tests, and documentation.

## Features

- **Trustless Tipping**: Send sBTC tips directly to creators without intermediaries
- **Optional Memos**: Attach messages up to 256 characters
- **Tip Tracking**: Query total tips sent/received and tip history
- **Event Emission**: Real-time tip notifications via contract events
- **Security**: Post-conditions, input validation, and comprehensive testing
- **SIP-010 Compatible**: Works with standard fungible token interface

## Project Structure

```
backend/
├── contracts/
│   ├── bitvibe-tipping.clar      # Main tipping contract
│   ├── sbtc-token.clar            # Mock sBTC token (for testing)
│   └── sip-010-trait.clar         # SIP-010 trait definition
├── tests/
│   └── bitvibe-tipping.test.ts   # Comprehensive test suite
├── DEVELOPMENT_PLAN.md            # Full development roadmap
├── FRONTEND_NOTES.md              # Integration guide for frontend devs
├── CONTRACT_API_REFERENCE.md      # Complete API documentation
├── Clarinet.toml                  # Clarinet configuration
└── README.md                      # This file
```

## Quick Start

### Prerequisites

- [Clarinet](https://docs.hiro.so/stacks/clarinet) - Clarity smart contract development tool
- [Node.js](https://nodejs.org/) v18+ - For running tests
- [npm](https://www.npmjs.com/) - Package manager

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd backend

# Install dependencies
npm install
```

### Validate Contracts

```bash
clarinet check
```

### Run Tests

```bash
npm test
```

### Interactive Console

```bash
clarinet console
```

## Smart Contracts

### bitvibe-tipping.clar

Main contract handling sBTC tips from fans to creators.

**Key Functions**:
- `tip` - Send sBTC tip with optional memo
- `get-tips-received` - Query total tips for a creator
- `get-tips-sent` - Query total tips sent by user
- `get-tip-count` - Get number of tips received
- `get-tip-details` - Retrieve specific tip information

See [CONTRACT_API_REFERENCE.md](./CONTRACT_API_REFERENCE.md) for complete API documentation.

## Testing

Test suite includes 15 comprehensive tests covering:
- Basic tipping functionality
- Multiple tips and creators
- Input validation (zero amount, self-tipping, etc.)
- Balance verification
- Event emission
- Read-only functions
- Error handling

**Run tests**:
```bash
npm test                    # Run all tests
npm run test:watch         # Watch mode
npm run test:report        # Coverage + costs
```

**Test Results**:
```
Test Files  1 passed (1)
Tests      15 passed (15)
Duration   ~2s
```

## Development

### Local Development

```bash
# Check contracts for errors
clarinet check

# Run tests
npm test

# Start interactive console
clarinet console

# Deploy locally
clarinet integrate
```

### Contract Development Workflow

1. Edit contracts in `contracts/` directory
2. Validate with `clarinet check`
3. Write tests in `tests/`
4. Run tests with `npm test`
5. Deploy to testnet/mainnet

## Deployment

### Testnet

```bash
clarinet deploy --testnet
```

### Mainnet

```bash
# After thorough testing and audit
clarinet deploy --mainnet
```

**Important**: Update contract addresses in `FRONTEND_NOTES.md` after deployment.

## Frontend Integration

Frontend developers should refer to:
- [FRONTEND_NOTES.md](./FRONTEND_NOTES.md) - Complete integration guide
- [CONTRACT_API_REFERENCE.md](./CONTRACT_API_REFERENCE.md) - API reference

### Quick Integration Example

```javascript
import { openContractCall } from '@stacks/connect';
import { Cl } from '@stacks/transactions';

// Send tip
await openContractCall({
  contractAddress: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
  contractName: 'bitvibe-tipping',
  functionName: 'tip',
  functionArgs: [
    Cl.uint(100000), // 0.001 sBTC
    Cl.principal('ST2CY5V39NHDPWSXMW9QDT3HC3GD6Q6XX4CFRK9AG'),
    Cl.some(Cl.stringUtf8('Great content!'))
  ],
  network: new StacksTestnet()
});
```

## Documentation

- **[DEVELOPMENT_PLAN.md](./DEVELOPMENT_PLAN.md)** - Comprehensive development plan and architecture
- **[FRONTEND_NOTES.md](./FRONTEND_NOTES.md)** - Frontend integration guide
- **[CONTRACT_API_REFERENCE.md](./CONTRACT_API_REFERENCE.md)** - Complete contract API reference
- **[idea.md](./idea.md)** - Original project proposal

## Security

### Security Features

- Input validation on all functions
- Post-conditions for token transfers
- Reentrancy protection (Clarity design)
- No hardcoded addresses
- Comprehensive error handling
- Event emission for transparency

### Error Codes

| Code | Error | Description |
|------|-------|-------------|
| u100 | ERR-INSUFFICIENT-BALANCE | Insufficient sBTC balance |
| u101 | ERR-INVALID-AMOUNT | Amount must be > 0 |
| u102 | ERR-INVALID-RECIPIENT | Cannot tip yourself |
| u103 | ERR-TRANSFER-FAILED | Token transfer failed |

### Security Audit

Before mainnet deployment:
1. Complete security audit
2. Extensive testnet testing
3. Bug bounty program (recommended)

## Technologies

- **Blockchain**: [Stacks](https://www.stacks.co/) - Bitcoin layer for smart contracts
- **Smart Contract Language**: [Clarity](https://clarity-lang.org/) - Decidable, secure language
- **Token Standard**: [SIP-010](https://github.com/stacksgov/sips/blob/main/sips/sip-010/sip-010-fungible-token-standard.md) - Fungible token standard
- **Testing**: [Vitest](https://vitest.dev/) + [Clarinet SDK](https://docs.hiro.so/stacks/clarinet-js-sdk)
- **Integration**: [Stacks.js](https://docs.hiro.so/reference/stacks.js) - JavaScript SDK

## Roadmap

### Phase 1: Core Tipping (Complete)
- [x] Basic tipping contract
- [x] Comprehensive tests
- [x] API documentation
- [x] Frontend integration guide

### Phase 2: AI Integration (In Progress)
- [ ] AI tip suggestion algorithm
- [ ] Node.js API endpoint
- [ ] Integration with engagement metrics

### Phase 3: Stacking (Stretch Goal)
- [ ] Stacking contract for BTC yields
- [ ] Lock/unlock mechanics
- [ ] Reward distribution

### Phase 4: Production
- [ ] Security audit
- [ ] Testnet deployment
- [ ] Mainnet deployment
- [ ] Monitoring & analytics

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Run tests (`npm test`)
4. Commit changes (`git commit -m 'Add amazing feature'`)
5. Push to branch (`git push origin feature/amazing-feature`)
6. Open Pull Request

## Resources

- **Stacks Documentation**: https://docs.stacks.co/
- **Clarity Language**: https://book.clarity-lang.org/
- **Stacks.js SDK**: https://docs.hiro.so/reference/stacks.js
- **Clarinet**: https://docs.hiro.so/stacks/clarinet
- **Stacks Explorer**: https://explorer.hiro.so/

## License

MIT License - see LICENSE file for details

## Support

For questions or issues:
- Create an issue in this repository
- Check existing documentation
- Refer to [Stacks Discord](https://discord.gg/stacks)

---

**Built for Stacks Vibe Coding Hackathon**

*Empowering creators with Bitcoin-powered tips*
