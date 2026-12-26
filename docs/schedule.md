# Schedule

Phase 1 runs from 6 to 14 Dey. The deadline is 15 Dey (5 January).
The tasks are explained in `tasks.md` and the Git commands are in `workflow.md`.

| Dey | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|
| Date | 27 Dec | 28 Dec | 29 Dec | 30 Dec | 31 Dec | 1 Jan | 2 Jan | 3 Jan | 4 Jan | 5 Jan |

## Three kinds of days

| Kind | What you do |
|---|---|
| Own branch | Commit and push to your own branch. No merge is needed |
| Needed merge | One person merges the same night, because someone needs that work tomorrow |
| Checkpoint | All three merge in order, then test the whole site together |

## Overview

| Day | Arman | Sina | Maryam | Merge that night |
|---|---|---|---|---|
| 6 Dey | Merge the base | Review the base | Review the base | The base |
| 7 Dey | A10, A11 | S1, S2 | M7, M1 (add and list) | None |
| 8 Dey | A5, A7 | S3, S6 | M1 (edit and delete), M4 | **Checkpoint 1** |
| 9 Dey | A8 | S4 | M6 | **S4 only** |
| 10 Dey | A9, A6 | S5, S7 | M2 | **Checkpoint 2** |
| 11 Dey | A12 | S8, S10 | M8, M9 | **A12 only** |
| 12 Dey | M5 | S9 | M10, M3 | **Checkpoint 3** |
| 13 Dey | Bugs, README | Bugs, all pages on a phone | Bugs, keyboard, empty and error states | Each fix when it is ready |
| 14 Dey | Final version | Final version | Final version | The last merge is at 18:00 |

## Do not go past these points

- Nobody starts a task before the base is merged into `main`.
- S4 does not start before checkpoint 1 works. It needs the cart and the addresses.
- M5 does not start before M7 is in `main`.
- M2 needs S4, and M3 needs A12. If one of them is late, Maryam continues with the
  mock data and does not wait.
- S8, S10 and M8 do not start before checkpoint 2 works. They need a delivered order.
- Nobody adds a new feature after checkpoint 3.

## Arman, step by step

| When | Branch | Work | Merge |
|---|---|---|---|
| 6 Dey | `feat/base` | Merge the base after Sina and Maryam have seen it | Needed, everyone waits for it |
| 7 Dey | new: `feat/arman-1` | A10, A11 | Not needed |
| 8 Dey | `feat/arman-1` | A5, A7 | Checkpoint 1, first |
| 9 Dey | new: `feat/arman-2` | A8 | Not needed. The merge of S4 does not affect you |
| 10 Dey | `feat/arman-2` | A9, A6 | Checkpoint 2, third |
| 11 Dey | new: `feat/A12-questions` | A12 | Needed by 22:00. Maryam needs it for M3 |
| 12 Dey | new: `feat/arman-3` | M5 | Checkpoint 3, second |
| 13 Dey | `fix/...` | Bugs in the shopping path, README | Each fix when it is ready |
| 14 Dey | | Final version and practice | Last merge at 18:00 |

## Sina, step by step

| When | Branch | Work | Merge |
|---|---|---|---|
| 6 Dey | | Review the base and run it on your computer | Everyone waits for the base |
| 7 Dey | new: `feat/sina-1` | S1, S2 | Not needed |
| 8 Dey | `feat/sina-1` | S3, S6 | Checkpoint 1, second |
| 9 Dey | new: `feat/S4-order` | S4 and the function that adds a notification | Needed by 22:00. Maryam needs it for M2 |
| 10 Dey | new: `feat/sina-2` | S5, S7 | Checkpoint 2, first |
| 11 Dey | new: `feat/sina-3` | S8, S10 | Not needed. The merge of A12 does not affect you |
| 12 Dey | `feat/sina-3` | S9 | Checkpoint 3, third |
| 13 Dey | `fix/...` | Bugs, all pages on a phone | Each fix when it is ready |
| 14 Dey | | Final version and practice | Last merge at 18:00 |

## Maryam, step by step

| When | Branch | Work | Merge |
|---|---|---|---|
| 6 Dey | | Review the base and run it on your computer | Everyone waits for the base |
| 7 Dey | new: `feat/maryam-1` | M7, then M1: panel layout, add and list | Not needed |
| 8 Dey | `feat/maryam-1` | M1: edit and delete, M4 | Checkpoint 1, third |
| 9 Dey | new: `feat/maryam-2` | M6 | Not needed |
| 10 Dey, morning | `feat/maryam-2` | Bring the new `main` into your branch. It has S4 | You only take, you do not merge |
| 10 Dey | `feat/maryam-2` | M2 | Checkpoint 2, second |
| 11 Dey | new: `feat/maryam-3` | M8, M9 | Not needed |
| 12 Dey, morning | `feat/maryam-3` | Bring the new `main` into your branch. It has A12 | You only take, you do not merge |
| 12 Dey | `feat/maryam-3` | M10, M3 | Checkpoint 3, first |
| 13 Dey | `fix/...` | Bugs, keyboard, empty and error states | Each fix when it is ready |
| 14 Dey | | Final version and practice | Last merge at 18:00 |

## Checkpoints

PRs are ready at 20:00, merges start at 21:00 one by one, and the test is at 22:00.
Press the reset button in the footer before testing.

The last person usually gets the most conflicts, so it is a different person each time.

### Checkpoint 1: 8 Dey

Order: Arman, Sina, Maryam.

- [ ] Changing the variant changes the price and the stock
- [ ] Items of two sellers are grouped in the cart and the total is correct
- [ ] A valid and an expired discount code both behave correctly
- [ ] A guest adds a product, registers and keeps the cart
- [ ] A seller adds a product and it shows on the home page
- [ ] The admin rejects a seller and the reason shows in the history

### Checkpoint 2: 10 Dey

Order: Sina, Maryam, Arman.

- [ ] Search and filters find the product
- [ ] Buying from two sellers makes one order with two packages
- [ ] The stock goes down after the order
- [ ] A discount code made by the admin works in the cart
- [ ] A seller sees only their own package and marks it as delivered
- [ ] The customer sees the new status in the orders

### Checkpoint 3: 12 Dey

Order: Maryam, Arman, Sina.

- [ ] The package timeline shows every change
- [ ] A customer's review shows on the product page
- [ ] A customer's question shows with the seller's answer
- [ ] A return goes from the request to the refund
- [ ] A product is reported and the admin handles it
- [ ] All three roles write in one ticket
- [ ] A new notification arrives and can be marked as seen

### Final version: 13 and 14 Dey

- [ ] At least 10 tests cover the important behaviour
- [ ] The project installs and runs from zero on another computer
- [ ] Each person explains another person's part and makes one small live change

On 15 Dey we only deliver. No code changes.

## If someone is late

- Merge only the finished part. The rest moves to the next stage.
- Whoever has less work left helps. 13 Dey is also for catching up.
- When a date changes, update this file and tell the group.
