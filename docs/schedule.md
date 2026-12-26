# Schedule

Phase 1 runs from 6 to 14 Dey. The deadline is 15 Dey (5 January).
The tasks are explained in `tasks.md` and the Git commands are in `workflow.md`.

| Dey | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|
| Date | 27 Dec | 28 Dec | 29 Dec | 30 Dec | 31 Dec | 1 Jan | 2 Jan | 3 Jan | 4 Jan | 5 Jan |

## Merge points

Every merge time has a fixed number. The dates are only the plan. If the work is early
or late, the date moves but the number and the order stay the same.

| Number | What is merged | Who | Planned |
|---|---|---|---|
| G0 | The base | Arman | 6 Dey |
| G1 | Checkpoint 1 | Arman, Sina, Maryam | 8 Dey |
| G2 | S4 only, because M2 needs it | Sina | 9 Dey |
| G3 | Checkpoint 2 | Sina, Maryam, Arman | 10 Dey |
| G4 | A12 only, because M3 needs it | Arman | 11 Dey |
| G5 | Checkpoint 3 | Maryam, Arman, Sina | 12 Dey |
| G6 | Final version | All | 14 Dey, 18:00 |

The names are in merge order. In a checkpoint all three merge and then test the whole
site together. On the other days you stay on your own branch: commit and push there, and
do not merge.

Right after G0, before anyone starts a task, Arman changes the GitHub settings of this
repository: `main` accepts only a PR with one approval and passed checks, and only merge
commits are allowed. Squash would remove the task numbers.

### How to see where we are

When a merge point is finished and works, the last person of that row puts its number as
a tag on `main`:

```sh
git switch main
git pull
git tag G1
git push origin G1
```

- The last tag is where the team is now. No `G1` tag means checkpoint 1 is not finished,
  whatever the date is.
- For G6 the last person is Arman.
- If a checkpoint test fails, there is no tag yet. The owner of that part fixes it first,
  and the others help or review. The next stage starts after the tag.
- If S4 is late and is merged at G3, put both tags, `G2` and `G3`, after G3 works. The
  same is true for A12 with `G4` and `G5`.
- If the last person is not there, the one before them adds the tag.
- A tag is never moved or deleted. A bug found later is fixed in a `fix` branch.

## Overview

| Planned day | Arman | Sina | Maryam | Merge that night |
|---|---|---|---|---|
| 6 Dey | Merge the base | Review the base | Review the base | **G0** |
| 7 Dey | A10, A11 | S1, S2 | M7, M1 (add and list) | None |
| 8 Dey | A5, A7 | S3, S6 | M1 (edit and delete), M4 | **G1, checkpoint** |
| 9 Dey | A8 | S4 | M6 | **G2, only S4** |
| 10 Dey | A9, A6 | S5, S7 | M2 | **G3, checkpoint** |
| 11 Dey | A12 | S8, S10 | M8, M9 | **G4, only A12** |
| 12 Dey | M5 | S9 | M10, M3 | **G5, checkpoint** |
| 13 Dey | Bugs, README | Bugs, all pages on a phone | Bugs, keyboard, empty and error states | Each fix when it is ready |
| 14 Dey | Final version | Final version | Final version | **G6** |

## Do not go past these points

- Before G0, nobody starts a task.
- Before G1, nobody starts A8, S4 or M6, or the tasks after them. S4 needs the cart and
  the addresses.
- M2 needs G2, and M3 needs G4. If one of them is late, Maryam continues with the mock
  data and does not wait.
- Before G3, nobody starts A12, S8, S10 or M8, or the tasks after them. They need a
  delivered order.
- After G5, nobody adds a new feature.

## Arman, step by step

| When | Branch | Work | Merge |
|---|---|---|---|
| 6 Dey | `feat/base` | Merge the base after Sina and Maryam have seen it | G0, everyone waits for it |
| 7 Dey | new: `feat/arman-1` | A10, A11 | Not needed |
| 8 Dey | `feat/arman-1` | A5, A7 | G1, checkpoint, first |
| 9 Dey | new: `feat/arman-2` | A8 | Not needed. The merge of S4 does not affect you |
| 10 Dey | `feat/arman-2` | A9, A6 | G3, checkpoint, third |
| 11 Dey | new: `feat/A12-questions` | A12 | G4 by 22:00. Maryam needs it for M3 |
| 12 Dey | new: `feat/arman-3` | M5 | G5, checkpoint, second |
| 13 Dey | `fix/...` | Bugs in the shopping path, README | Each fix when it is ready |
| 14 Dey | | Final version and practice | G6 at 18:00 |

## Sina, step by step

| When | Branch | Work | Merge |
|---|---|---|---|
| 6 Dey | | Review the base and run it on your computer | G0, everyone waits for the base |
| 7 Dey | new: `feat/sina-1` | S1, S2 | Not needed |
| 8 Dey | `feat/sina-1` | S3, S6 | G1, checkpoint, second |
| 9 Dey | new: `feat/S4-order` | S4 and the function that adds a notification | G2 by 22:00. Maryam needs it for M2 |
| 10 Dey | new: `feat/sina-2` | S5, S7 | G3, checkpoint, first |
| 11 Dey | new: `feat/sina-3` | S8, S10 | Not needed. The merge of A12 does not affect you |
| 12 Dey | `feat/sina-3` | S9 | G5, checkpoint, third |
| 13 Dey | `fix/...` | Bugs, all pages on a phone | Each fix when it is ready |
| 14 Dey | | Final version and practice | G6 at 18:00 |

## Maryam, step by step

| When | Branch | Work | Merge |
|---|---|---|---|
| 6 Dey | | Review the base and run it on your computer | G0, everyone waits for the base |
| 7 Dey | new: `feat/maryam-1` | M7, then M1: panel layout, add and list | Not needed |
| 8 Dey | `feat/maryam-1` | M1: edit and delete, M4 | G1, checkpoint, third |
| 9 Dey | new: `feat/maryam-2` | M6 | Not needed |
| 10 Dey, morning | `feat/maryam-2` | Bring the new `main` into your branch. It has S4 | You only take, you do not merge |
| 10 Dey | `feat/maryam-2` | M2 | G3, checkpoint, second |
| 11 Dey | new: `feat/maryam-3` | M8, M9 | Not needed |
| 12 Dey, morning | `feat/maryam-3` | Bring the new `main` into your branch. It has A12 | You only take, you do not merge |
| 12 Dey | `feat/maryam-3` | M10, M3 | G5, checkpoint, first |
| 13 Dey | `fix/...` | Bugs, keyboard, empty and error states | Each fix when it is ready |
| 14 Dey | | Final version and practice | G6 at 18:00 |

## Checkpoints

PRs are ready at 20:00, merges start at 21:00 one by one, and the test is at 22:00.
Press the reset button in the footer before testing.

The last person usually gets the most conflicts, so it is a different person each time.

### G1, checkpoint 1: 8 Dey

Order: Arman, Sina, Maryam.

- [ ] Changing the variant changes the price and the stock
- [ ] Items of two sellers are grouped in the cart and the total is correct
- [ ] A valid and an expired discount code both behave correctly
- [ ] A guest adds a product, registers and keeps the cart
- [ ] A seller adds a product and it shows on the home page
- [ ] The admin rejects a seller and the reason shows in the history

### G3, checkpoint 2: 10 Dey

Order: Sina, Maryam, Arman.

- [ ] Search and filters find the product
- [ ] Buying from two sellers makes one order with two packages
- [ ] The stock goes down after the order
- [ ] A discount code made by the admin works in the cart
- [ ] A seller sees only their own package and marks it as delivered
- [ ] The customer sees the new status in the orders

### G5, checkpoint 3: 12 Dey

Order: Maryam, Arman, Sina.

- [ ] The package timeline shows every change
- [ ] A customer's review shows on the product page
- [ ] A customer's question shows with the seller's answer
- [ ] A return goes from the request to the refund
- [ ] A product is reported and the admin handles it
- [ ] All three roles write in one ticket
- [ ] A new notification arrives and can be marked as seen

### G6, final version: 13 and 14 Dey

- [ ] At least 10 tests cover the important behaviour
- [ ] The project installs and runs from zero on another computer
- [ ] Each person explains another person's part and makes one small live change

On 15 Dey we only deliver. No code changes.

## If the work is early or late

- Early: if all three are ready, hold the checkpoint sooner. If only you are ready, open
  your PR and help the others. Do not go past a point that has no tag yet.
- Late: merge only the finished part. The rest moves to the next merge point, and the PR
  title uses the number of the point where it is really merged.
- A late task does not stop a checkpoint if nobody needs it in the next stage. All three
  must agree, and the task stays `To do`.
- If someone cannot work for a day or more, the group gives the task to another person and
  changes `tasks.md`. The task number stays the same.
- Whoever has less work left helps. 13 Dey is also for catching up.
- When a date changes, change it in this file and tell the group. The numbers never change.
