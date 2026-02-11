# SECURITY_REVIEW.md

## Scope
Reviewed `contracts/SimpleToken.sol` for ERC-20 safety and common token implementation risks.

## Finding 1: Approval Race Condition
- Severity: `Medium`
- Description: `approve(spender, amount)` overwrites the current allowance directly. A spender can front-run an allowance change and spend both old and new allowance values in unlucky ordering.
- Recommendation: Require zeroing allowance before setting a new non-zero value, or add `increaseAllowance`/`decreaseAllowance` helpers and encourage their use.

## Finding 2: Missing Zero-Address Validation
- Severity: `Medium`
- Description: `transfer`, `approve`, and `transferFrom` do not reject `address(0)`. This allows accidental transfers to zero address (effectively burning tokens) and approvals to an unusable spender.
- Recommendation: Add `require(to != address(0))`, `require(from != address(0))`, and `require(spender != address(0))` checks where relevant.

## Finding 3: Allowance Spend Not Signaled with Approval Event
- Severity: `Low`
- Description: In `transferFrom`, allowance is reduced but no follow-up `Approval` event is emitted. Wallets/indexers that track allowance changes via events may display stale values.
- Recommendation: Emit `Approval(from, msg.sender, allowance[from][msg.sender])` after deducting allowance for better tooling compatibility.
