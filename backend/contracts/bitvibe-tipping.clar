;; BitVibe Tipping Contract
;; Enables trustless sBTC tipping from fans to creators

;; Constants
(define-constant CONTRACT-OWNER tx-sender)
(define-constant ERR-INSUFFICIENT-BALANCE (err u100))
(define-constant ERR-INVALID-AMOUNT (err u101))
(define-constant ERR-INVALID-RECIPIENT (err u102))
(define-constant ERR-TRANSFER-FAILED (err u103))

;; Data Variables
(define-data-var tip-counter uint u0)

;; Data Maps
;; Track total tips received per creator
(define-map tips-received principal uint)

;; Track total tips sent per user
(define-map tips-sent principal uint)

;; Track tip count per creator
(define-map tip-count principal uint)

;; Track individual tip history
(define-map tip-history
  {sender: principal, recipient: principal, id: uint}
  {
    amount: uint,
    memo: (optional (string-utf8 256)),
    block-height: uint,
    timestamp: uint
  }
)

;; Private Functions

;; Update tips received for a creator
(define-private (update-tips-received (recipient principal) (amount uint))
  (let ((current-total (default-to u0 (map-get? tips-received recipient))))
    (map-set tips-received recipient (+ current-total amount))
  )
)

;; Update tips sent for a sender
(define-private (update-tips-sent (sender principal) (amount uint))
  (let ((current-total (default-to u0 (map-get? tips-sent sender))))
    (map-set tips-sent sender (+ current-total amount))
  )
)

;; Update tip count for a creator
(define-private (update-tip-count (recipient principal))
  (let ((current-count (default-to u0 (map-get? tip-count recipient))))
    (map-set tip-count recipient (+ current-count u1))
  )
)

;; Public Functions

;; Send sBTC tip to a creator
;; @param amount: Amount in satoshis (sBTC base unit)
;; @param recipient: Creator's principal address
;; @param memo: Optional message (max 256 chars)
;; @returns (response bool uint) - Success or error code
(define-public (tip (amount uint) (recipient principal) (memo (optional (string-utf8 256))))
  (let
    (
      (sender tx-sender)
      (tip-id (var-get tip-counter))
    )

    ;; Validation checks
    (asserts! (> amount u0) ERR-INVALID-AMOUNT)
    (asserts! (not (is-eq sender recipient)) ERR-INVALID-RECIPIENT)

    ;; Transfer sBTC from sender to recipient
    ;; Note: This assumes sBTC follows SIP-010 fungible token standard
    ;; The actual sBTC contract will need to be referenced
    ;; For now, we'll use a placeholder that will be replaced with actual sBTC contract
    (match (contract-call? .sbtc-token transfer amount sender recipient none)
      success
        (begin
          ;; Update tracking maps
          (update-tips-received recipient amount)
          (update-tips-sent sender amount)
          (update-tip-count recipient)

          ;; Store tip history
          (map-set tip-history
            {sender: sender, recipient: recipient, id: tip-id}
            {
              amount: amount,
              memo: memo,
              block-height: stacks-block-height,
              timestamp: stacks-block-height
            }
          )

          ;; Increment tip counter
          (var-set tip-counter (+ tip-id u1))

          ;; Emit event
          (print {
            event: "tip",
            sender: sender,
            recipient: recipient,
            amount: amount,
            memo: memo,
            tip-id: tip-id,
            block-height: stacks-block-height
          })

          (ok true)
        )
      error ERR-TRANSFER-FAILED
    )
  )
)

;; Read-Only Functions

;; Get total tips received by a creator
;; @param creator: Creator's principal address
;; @returns uint - Total amount in satoshis
(define-read-only (get-tips-received (creator principal))
  (default-to u0 (map-get? tips-received creator))
)

;; Get total tips sent by a user
;; @param sender: User's principal address
;; @returns uint - Total amount in satoshis
(define-read-only (get-tips-sent (sender principal))
  (default-to u0 (map-get? tips-sent sender))
)

;; Get number of tips received by a creator
;; @param creator: Creator's principal address
;; @returns uint - Number of tips
(define-read-only (get-tip-count (creator principal))
  (default-to u0 (map-get? tip-count creator))
)

;; Get details of a specific tip
;; @param sender: Sender's principal
;; @param recipient: Recipient's principal
;; @param tip-id: ID of the tip
;; @returns (optional tip-details)
(define-read-only (get-tip-details (sender principal) (recipient principal) (tip-id uint))
  (map-get? tip-history {sender: sender, recipient: recipient, id: tip-id})
)

;; Get current tip counter value
;; @returns uint - Current counter
(define-read-only (get-tip-counter)
  (var-get tip-counter)
)

;; Get contract owner
;; @returns principal - Owner address
(define-read-only (get-contract-owner)
  CONTRACT-OWNER
)
