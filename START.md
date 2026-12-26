# Start here

This file prepares an AI agent for one person of the team: Arman (آرمان), Sina (سینا)
or Maryam (مریم). Do the steps in order. Do not change anything until step 5 is done.

## 1. Know who you help

Use the name in the person's message. If there is no name, ask and wait.
You work only on the tasks of that person.

## 2. Read these files, in this order

1. `AGENTS.md`: the main rules
2. `docs/tasks.md`: the section of your person, then a quick look at the other two
3. `docs/schedule.md`: the overview, the points nobody goes past, and the steps of
   your person
4. `docs/workflow.md`: branches, merging and conflicts
5. `docs/conventions.md`: code rules and who owns which data
6. `docs/design.md`: the look and the ready components
7. `docs/decisions.md`: what is decided and what is still open

## 3. Look at the real state

The schedule is the plan. Git shows what really happened. These commands change none
of the files:

```sh
date
git fetch --tags
git status
git branch -a
git log --oneline -15 origin/main
git tag -l "G*"
git show origin/main:docs/tasks.md
gh pr list
```

If `gh` is not installed, skip it and say so.

Find the current step by the numbers, not by the date:

- The last `G` tag is the merge point the team has finished. No `G0` tag means the base
  is not merged, and no task can start. `git show` also fails until then.
- The current step of your person is the first task in their table of `schedule.md`, after
  that point, that is not `Done` in `tasks.md` on `main` and is not already finished on
  their own branch.
- To see the commits of one task, search its number:
  `git log --all --oneline --grep="(S4)"`.
- Compare with the date only to say if the person is on time, ahead or late.

Also find out:

- Is the merge point that this task needs already finished?
- Is the current branch the right one? Are there changes that are not committed?

If the documents and Git do not match, say so. Do not guess.

## 4. Read about the current task

- The part of the spec for this task: `docs/WP-F2026-PROJ.pdf`
- The plan in `docs/plans/`, if there is one
- The code this task touches

## 5. Report, then wait

Answer in simple Persian, short, in this order:

1. The name of the person and their part of the project
2. What is done and what is left
3. The current task, its branch and the next merge point, such as G1
4. Whether the work is on time, and when the next merge is
5. Anything that blocks the work, or an open decision that affects it
6. The first step you suggest

Then wait for the person to say yes. Do not create a branch, edit a file, commit or
push before that.

## While you work

- Follow `AGENTS.md` for every task: plan first, then code, then checks.
- Explain the code in simple words. The person must be able to explain it on
  delivery day.
- Commit, push and open a PR only when the person asks. A person merges, never you.
- Put the task number in every commit, such as `feat: add checkout form (S4)`.
- When a task is finished, set its status in `docs/tasks.md`.
- Before the chat ends, say what is done, what is left and what is not committed.

## The message to send

Open the agent in the `frontend` folder and send this, with your own name:

```
من آرمانم. فایل START.md را بخوان و مرحله‌هایش را به ترتیب انجام بده. بعد به من گزارش بده و تا تأیید نکرده‌ام چیزی را تغییر نده.
```
