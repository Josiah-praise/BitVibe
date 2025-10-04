import { describe, expect, it, beforeEach } from "vitest";
import { Cl } from "@stacks/transactions";

const accounts = simnet.getAccounts();
const deployer = accounts.get("deployer")!;
const user1 = accounts.get("wallet_1")!;
const user2 = accounts.get("wallet_2")!;
const creator1 = accounts.get("wallet_3")!;
const creator2 = accounts.get("wallet_4")!;

describe("BitVibe Tipping Contract Tests", () => {

  beforeEach(() => {
    // Mint initial sBTC for test users
    simnet.callPublicFn(
      "sbtc-token",
      "mint",
      [Cl.uint(1000000000), Cl.principal(user1)], // 10 sBTC
      deployer
    );

    simnet.callPublicFn(
      "sbtc-token",
      "mint",
      [Cl.uint(1000000000), Cl.principal(user2)], // 10 sBTC
      deployer
    );
  });

  describe("Tipping Functionality", () => {
    it("should successfully send a tip to a creator", () => {
      const tipAmount = 100000; // 0.001 sBTC
      const memo = "Great content!";

      const response = simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [
          Cl.uint(tipAmount),
          Cl.principal(creator1),
          Cl.some(Cl.stringUtf8(memo))
        ],
        user1
      );

      expect(response.result).toBeOk(Cl.bool(true));

      // Verify creator received tips
      const tipsReceived = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tips-received",
        [Cl.principal(creator1)],
        user1
      );
      expect(tipsReceived.result).toBeUint(tipAmount);

      // Verify sender's sent tips
      const tipsSent = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tips-sent",
        [Cl.principal(user1)],
        user1
      );
      expect(tipsSent.result).toBeUint(tipAmount);

      // Verify tip count
      const tipCount = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tip-count",
        [Cl.principal(creator1)],
        user1
      );
      expect(tipCount.result).toBeUint(1);
    });

    it("should successfully send a tip without memo", () => {
      const tipAmount = 50000;

      const response = simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [
          Cl.uint(tipAmount),
          Cl.principal(creator1),
          Cl.none()
        ],
        user1
      );

      expect(response.result).toBeOk(Cl.bool(true));

      const tipsReceived = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tips-received",
        [Cl.principal(creator1)],
        user1
      );
      expect(tipsReceived.result).toBeUint(tipAmount);
    });

    it("should allow multiple tips to the same creator", () => {
      const tip1 = 100000;
      const tip2 = 200000;
      const tip3 = 150000;

      simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [Cl.uint(tip1), Cl.principal(creator1), Cl.none()],
        user1
      );

      simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [Cl.uint(tip2), Cl.principal(creator1), Cl.none()],
        user1
      );

      simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [Cl.uint(tip3), Cl.principal(creator1), Cl.none()],
        user2
      );

      const tipsReceived = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tips-received",
        [Cl.principal(creator1)],
        user1
      );
      expect(tipsReceived.result).toBeUint(tip1 + tip2 + tip3);

      const tipCount = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tip-count",
        [Cl.principal(creator1)],
        user1
      );
      expect(tipCount.result).toBeUint(3);
    });

    it("should track tips for multiple creators separately", () => {
      const tip1 = 100000;
      const tip2 = 200000;

      simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [Cl.uint(tip1), Cl.principal(creator1), Cl.none()],
        user1
      );

      simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [Cl.uint(tip2), Cl.principal(creator2), Cl.none()],
        user1
      );

      const creator1Tips = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tips-received",
        [Cl.principal(creator1)],
        user1
      );
      expect(creator1Tips.result).toBeUint(tip1);

      const creator2Tips = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tips-received",
        [Cl.principal(creator2)],
        user1
      );
      expect(creator2Tips.result).toBeUint(tip2);

      const user1Sent = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tips-sent",
        [Cl.principal(user1)],
        user1
      );
      expect(user1Sent.result).toBeUint(tip1 + tip2);
    });
  });

  describe("Validation Tests", () => {
    it("should fail when tip amount is zero", () => {
      const response = simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [
          Cl.uint(0),
          Cl.principal(creator1),
          Cl.none()
        ],
        user1
      );

      expect(response.result).toBeErr(Cl.uint(101)); // ERR-INVALID-AMOUNT
    });

    it("should fail when tipping yourself", () => {
      const response = simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [
          Cl.uint(100000),
          Cl.principal(user1), // Same as sender
          Cl.none()
        ],
        user1
      );

      expect(response.result).toBeErr(Cl.uint(102)); // ERR-INVALID-RECIPIENT
    });

    it("should fail when user has insufficient balance", () => {
      const response = simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [
          Cl.uint(2000000000), // More than user1's balance
          Cl.principal(creator1),
          Cl.none()
        ],
        user1
      );

      expect(response.result).toBeErr(Cl.uint(103)); // ERR-TRANSFER-FAILED
    });

    it("should accept memo up to 256 characters", () => {
      const longMemo = "A".repeat(256);

      const response = simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [
          Cl.uint(100000),
          Cl.principal(creator1),
          Cl.some(Cl.stringUtf8(longMemo))
        ],
        user1
      );

      expect(response.result).toBeOk(Cl.bool(true));
    });
  });

  describe("Read-Only Functions", () => {
    it("should return 0 for creators with no tips", () => {
      const tipsReceived = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tips-received",
        [Cl.principal(creator1)],
        user1
      );
      expect(tipsReceived.result).toBeUint(0);

      const tipCount = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tip-count",
        [Cl.principal(creator1)],
        user1
      );
      expect(tipCount.result).toBeUint(0);
    });

    it("should return 0 for users who haven't sent tips", () => {
      const tipsSent = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tips-sent",
        [Cl.principal(user1)],
        user1
      );
      expect(tipsSent.result).toBeUint(0);
    });

    it("should return contract owner correctly", () => {
      const owner = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-contract-owner",
        [],
        user1
      );
      expect(owner.result).toBePrincipal(deployer);
    });

    it("should track tip counter correctly", () => {
      // Initially 0
      let counter = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tip-counter",
        [],
        user1
      );
      expect(counter.result).toBeUint(0);

      // After one tip
      simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [Cl.uint(100000), Cl.principal(creator1), Cl.none()],
        user1
      );

      counter = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tip-counter",
        [],
        user1
      );
      expect(counter.result).toBeUint(1);

      // After second tip
      simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [Cl.uint(100000), Cl.principal(creator2), Cl.none()],
        user2
      );

      counter = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tip-counter",
        [],
        user1
      );
      expect(counter.result).toBeUint(2);
    });

    it("should retrieve tip details correctly", () => {
      const tipAmount = 100000;
      const memo = "Great work!";

      // Send tip
      simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [
          Cl.uint(tipAmount),
          Cl.principal(creator1),
          Cl.some(Cl.stringUtf8(memo))
        ],
        user1
      );

      // Get tip details
      const tipDetails = simnet.callReadOnlyFn(
        "bitvibe-tipping",
        "get-tip-details",
        [
          Cl.principal(user1),
          Cl.principal(creator1),
          Cl.uint(0) // First tip has ID 0
        ],
        user1
      );

      expect(tipDetails.result).toBeSome(
        Cl.tuple({
          amount: Cl.uint(tipAmount),
          memo: Cl.some(Cl.stringUtf8(memo)),
          "block-height": Cl.uint(simnet.blockHeight),
          timestamp: Cl.uint(simnet.blockHeight)
        })
      );
    });
  });

  describe("Event Emission", () => {
    it("should emit tip event with correct data", () => {
      const tipAmount = 100000;
      const memo = "Amazing!";

      const response = simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [
          Cl.uint(tipAmount),
          Cl.principal(creator1),
          Cl.some(Cl.stringUtf8(memo))
        ],
        user1
      );

      expect(response.events).toHaveLength(2); // ft-transfer + print event

      const printEvent = response.events.find(e => e.event === "print_event");
      expect(printEvent).toBeDefined();

      // Check the value property which contains the Clarity tuple
      expect(printEvent.data.value.value.event.value).toBe("tip");
      expect(printEvent.data.value.value.amount.value).toBe(BigInt(tipAmount));
      expect(printEvent.data.value.value.sender.value).toBe(user1);
      expect(printEvent.data.value.value.recipient.value).toBe(creator1);
      expect(printEvent.data.value.value["tip-id"].value).toBe(0n);
    });
  });

  describe("Token Balance Verification", () => {
    it("should correctly transfer sBTC from sender to recipient", () => {
      const tipAmount = 100000;

      // Get initial balances
      const initialSenderBalance = simnet.callReadOnlyFn(
        "sbtc-token",
        "get-balance",
        [Cl.principal(user1)],
        user1
      );

      const initialRecipientBalance = simnet.callReadOnlyFn(
        "sbtc-token",
        "get-balance",
        [Cl.principal(creator1)],
        user1
      );

      // Send tip
      simnet.callPublicFn(
        "bitvibe-tipping",
        "tip",
        [Cl.uint(tipAmount), Cl.principal(creator1), Cl.none()],
        user1
      );

      // Get final balances
      const finalSenderBalance = simnet.callReadOnlyFn(
        "sbtc-token",
        "get-balance",
        [Cl.principal(user1)],
        user1
      );

      const finalRecipientBalance = simnet.callReadOnlyFn(
        "sbtc-token",
        "get-balance",
        [Cl.principal(creator1)],
        user1
      );

      // Verify balances changed correctly
      // Extract BigInt values from Clarity response
      const initialSender = Number(initialSenderBalance.result.value);
      const finalSender = Number(finalSenderBalance.result.value);
      const initialRecipient = Number(initialRecipientBalance.result.value);
      const finalRecipient = Number(finalRecipientBalance.result.value);

      expect(finalSender).toBe(initialSender - tipAmount);
      expect(finalRecipient).toBe(initialRecipient + tipAmount);
    });
  });
});
