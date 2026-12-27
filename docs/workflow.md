# Workflow

How we work together in Git. Tasks, days, branch names and merge points are in `plan.md`.

- Work only on your own tasks. If you need a change in another person's task, ask them.
- An agent works only on the tasks of the person it helps, and asks when it does not know who
  that is.
- Do not wait for each other. Use the mock data until the real part is ready. The only
  exceptions are the merge points in `plan.md`.

## Branches

- One branch for each person in each stage, such as `feat/sina-1`.
- Work that must be merged earlier has its own branch, such as `feat/S4-order`.
- A bug fix has its own small branch, such as `fix/A8-price-filter`.
- Other types: `docs`, `chore`, `test`.
- Start from the latest `main`, never from another person's branch.
- Create only branches for your own tasks. Keep one open, two at most.
- Commit in small steps and push every day, so your work is not only on your computer.
- Delete the branch after it is merged.

```sh
git switch main
git pull
git switch -c feat/sina-1
```

## Commits and PRs

We find work by its task number, so it is always written in the same form.

| What | Form | Example |
|---|---|---|
| Commit | type, what changed, task number | `feat: add checkout form (S4)` |
| Bug fix | the same, with the task that had the bug | `fix: correct price filter (A8)` |
| Work outside the tasks | without a number | `docs: explain the reset button` |
| PR for a merge point | type, what changed, merge point and its tasks | `feat: add cart and profile (G1: S1, S2, S3, S6)` |
| Any other PR | the same form as a commit | `fix: correct price filter (A8)` |

- Types: `feat`, `fix`, `docs`, `chore`, `test`.
- One change in each commit. Never put two tasks in one commit.
- Never commit passwords, keys or `.env` files.
- Never rewrite pushed commits. If a number is wrong, leave it and write the correct
  numbers in the PR title.

To find something later:

```sh
git fetch --tags
git tag -l "G*"                              # merge points that are finished
git log origin/main --oneline --grep="(S4)"  # commits of one task
git log origin/main --merges --grep="G1:"    # PRs of one merge point
```

## Reviews

- Every PR needs one approval.
- Sina reviews Arman, Maryam reviews Sina, and Arman reviews Maryam.
- If there is no answer by 21:00 on a merge day, or in 6 hours on other days, the third
  person reviews.
- Open the PR early as a draft if you want comments sooner.

## Merging

We do not merge every day. There are four kinds of merges:

- **Checkpoint**: all three merge in the given order, then test the whole site together.
- **Needed merge**: one person merges alone, because someone needs that work the next day.
- **Fix**: a small bug fix is merged when it is ready.
- **Shared change**: a small change in a shared file is merged when it is ready. The
  others then bring the new `main` into their branches.

On a checkpoint day, PRs are ready at 20:00, merges start at 21:00 and the test is at
22:00. A needed merge is done by 22:00.

Before you merge, bring the latest `main` into your branch and run the checks:

```sh
git fetch
git merge origin/main
npm run format
npm run lint
npm test
npm run build
```

- Never push to `main`. Every change goes through a PR.
- Merge one PR at a time. The next person then repeats the steps above.
- Use a merge commit, not squash, because squash removes the task numbers. Keep the PR
  title in it. GitHub adds it by itself.
- If `main` is broken, nobody merges anything else until it is fixed. If it cannot be
  fixed quickly, use the Revert button of that PR.

## Merge points

When a merge point is finished and works, the last person in its row adds its number as a tag
on `main`:

```sh
git switch main
git pull
git tag G1
git push origin G1
```

- The last tag is where the team is now. No `G1` tag means checkpoint 1 is not finished,
  whatever the date is.
- If the test fails, there is no tag yet. The owner of that part fixes it first, and the
  others help or review. The next stage starts after the tag.
- If a needed merge is late and joins the next checkpoint, add both tags after the
  checkpoint works.
- If the last person is not there, the one before them adds the tag.
- Never move or delete a tag. A bug found later is fixed in a `fix` branch.

## Shared files

Everyone uses `src/shared`, `src/app`, `src/index.css`, `package.json` and the documents.
Tell the group first, then change them in a small separate PR.

There are two exceptions: the status of your own tasks in `plan.md`, and the small parts
in another person's page, which are listed there too.

## Conflicts

- In your own file: fix it yourself, then run the tests.
- In another person's file: ask them before choosing. An agent must stop and ask too.
- Never delete another person's code just to remove a conflict.
- Never force push.
- Not sure? `git merge --abort` takes you back to before the merge. Then ask for help.
- In `package-lock.json`: do not edit it by hand. Take the version from `main`, then let
  npm update it:

```sh
git checkout --theirs package-lock.json
npm install
git add package-lock.json
```
