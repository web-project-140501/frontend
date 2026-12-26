# Workflow

How we work on branches without breaking each other's work.

## Who works on what

- Arman has the `A` tasks, Sina the `S` tasks and Maryam the `M` tasks.
- Work only on your own tasks. An agent works only on the tasks of the person it helps,
  and asks when it does not know who that is.
- Nobody starts a task before the base is merged into `main`.
- After that, do not wait for each other. Use the mock data until the real part is ready.

## Branches

- Name: type, task number, short name. Examples: `feat/S1-cart`, `fix/A8-price-filter`.
- Types: `feat`, `fix`, `docs`, `chore`, `test`.
- Start from the latest `main`, never from another person's branch.
- Create only branches for your own tasks. Keep one open, two at most.
- Delete the branch after it is merged.

```sh
git switch main
git pull
git switch -c feat/S1-cart
```

## Shared files

These files are used by everyone: `src/shared`, `src/app/routes.tsx`, `src/index.css` and
`package.json`. Tell the group first, then change them in a small separate PR.

## Merge

There are two kinds of merge times: small merges whenever a piece is ready, and a shared
checkpoint at the end of each stage.

Small merges:

- Every change reaches `main` through a small PR with one approval.
- Split a task into pieces of one day. Each piece is one branch and one PR.
- Open the PR on the day the piece is ready. Do not keep finished work on your computer.
- Merge one PR at a time. After each merge, the others bring the new `main` into
  their branches.
- If `main` is broken, nobody merges anything else until it is fixed. If it cannot be
  fixed quickly, use the Revert button of that PR.
- PR title: `feat: add cart page (S1)`.
- Use a merge commit, not squash.
- Reviewers: Sina for Arman, Maryam for Sina, Arman for Maryam. If there is no
  answer in 6 hours, the third person reviews.

Shared checkpoints:

- All finished PRs are merged, then the three of us try the whole site together.
- Nobody starts the next stage before the checkpoint works and all checks pass.
- The dates and what to test are added after the task division is approved.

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
