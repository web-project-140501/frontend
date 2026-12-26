# Workflow

How we work on branches without breaking each other's work.

## Who works on what

- The owner of each task is in `tasks.md`. The day, branch and merge time are in
  `schedule.md`.
- Work only on your own tasks. An agent works only on the tasks of the person it helps,
  and asks when it does not know who that is.
- Nobody starts a task before the base is merged into `main`.
- After that, do not wait for each other. Use the mock data until the real part is
  ready. The only exceptions are the points in `schedule.md` that nobody goes past.

## Branches

- One branch for each person in each stage: `feat/arman-1`, `feat/sina-1`,
  `feat/maryam-1`. The exact names are in `schedule.md`.
- Work that must be merged earlier has its own branch: `feat/S4-order` and
  `feat/A12-questions`.
- A bug fix has its own small branch: `fix/A8-price-filter`.
- Other types: `docs`, `chore`, `test`.
- Start from the latest `main`, never from another person's branch.
- Create only branches for your own tasks. Keep one open, two at most.
- Never put two tasks in one commit.
- Delete the branch after it is merged.

```sh
git switch main
git pull
git switch -c feat/sina-1
```

## Names of commits and PRs

People and agents find the work by its number, not by its date. So the number is always
there, in the same form.

| What | Form | Example |
|---|---|---|
| Commit | type, what changed, task number | `feat: add checkout form (S4)` |
| Bug fix | the same, with the task that had the bug | `fix: correct price filter (A8)` |
| Work outside the tasks | without a number | `docs: explain the reset button` |
| PR | type, what changed, merge point and its tasks | `feat: add cart and profile (G1: S1, S2, S3, S6)` |
| Finished merge point | a tag on `main` | `G1` |

If a number in a pushed commit is wrong, leave it. Never rewrite pushed commits. Write the
correct numbers in the PR title.

To find something later:

```sh
git fetch --tags
git tag -l "G*"                              # merge points that are finished
git log origin/main --oneline --grep="(S4)"  # commits of one task
git log origin/main --merges --grep="G1:"    # PRs of one merge point
```

## Shared files

These files are used by everyone: `src/shared`, `src/app`, `src/index.css`,
`package.json` and the documents. Tell the group first, then change them in a small
separate PR. The status of your own tasks in `tasks.md` is the only exception.

### Small parts in another person's page

Some tasks need a button or a link in a page of someone else. The person in the first
column builds it as a component in their own feature. Then they tell the page owner and
add only that one line to the page, in their own branch.

| Who and task | What | Page | Page owner |
|---|---|---|---|
| Sina, S10 | Wishlist button | `ProductCard`, `ProductPage` | Arman |
| Sina, S9 | Notifications link with the unread count | `Header` | Shared |
| Maryam, M8 | Return button for a delivered item | `OrderPage` | Sina |
| Maryam, M10 | New ticket button for the order | `OrderPage` | Sina |
| Maryam, M9 and M10 | Links to returns and tickets | `AccountPage` | Sina |

## Merge

We do not merge every day. The merge points are numbered from G0 to G6 in
`schedule.md`. There are four kinds of merges:

- **Checkpoint**: at the end of each stage, all three merge in the given order and then
  test the whole site together. Nobody starts the next stage before it works.
- **Needed merge**: one person merges on a normal day, because someone needs that work
  the next day.
- **Fix**: a small bug fix is merged when it is ready.
- **Shared change**: a small change in a shared file is merged when it is ready, on any
  day. The others then bring the new `main` into their branches.

After each merge point the last person adds its tag, as `schedule.md` explains.

On all other days, stay on your own branch. Commit in small steps and push every day, so
your work is not only on your computer.

Rules for every merge:

- Every change reaches `main` through a PR with one approval.
- The PR is ready at 20:00 on a merge day. Open it earlier as a draft if you want
  comments sooner.
- Merge one PR at a time. The next person first brings the new `main` into their
  branch, runs the checks and then merges.
- If `main` is broken, nobody merges anything else until it is fixed. If it cannot be
  fixed quickly, use the Revert button of that PR.
- Keep the PR title in the merge commit. GitHub adds it by itself.
- Use a merge commit, not squash.
- Reviewers: Sina for Arman, Maryam for Sina, Arman for Maryam. If there is no answer by
  21:00 on a merge day, or in 6 hours on other days, the third person reviews.

Before the PR, bring the latest `main` into your branch:

```sh
git fetch
git merge origin/main
npm run format
npm run lint
npm test
npm run build
```

## Conflicts

- In your own file: fix it yourself, then run the tests.
- In another person's file: ask them before choosing. An agent must stop and ask too.
- Never delete another person's code just to remove a conflict.
- In `package-lock.json`: do not edit it by hand. Take the version from `main`, then
  let npm update it:

```sh
git checkout --theirs package-lock.json
npm install
git add package-lock.json
```

- Not sure? `git merge --abort` takes you back to before the merge. Then ask for help.
- Never force push.
