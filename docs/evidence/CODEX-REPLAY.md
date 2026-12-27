# Codex replay — six tasks in Codex inside ChatGPT

The build is finished. These six tasks run the eight lifecycle stages through Codex in ChatGPT, so the evidence pack is built from real sessions: real model, real reasoning effort, real task links.

Two things to know before you start:

- **Codex works on the GitHub repository, not on your laptop.** It needs the repo pushed to GitHub first. The repository is ready and waiting locally; the moment the repo exists under your account, connect it and start with task 1.
- **Record what you actually selected.** The model and effort you pick are visible in the task; write them down when you start, not afterwards from memory. If a model is not offered, pick the nearest and record that.

## Before task 1

1. Push the repository to `github.com/Farooqbasha008/intake-note-auditor` (the local copy is ready, one command once you say go).
2. Open ChatGPT, go to **Codex**, and connect GitHub if it is not already connected.
3. Create a new Codex environment for this repository. It needs Node 22 or newer so `node --test tests/*.test.mjs` and `node scripts/eval.mjs` can run inside the task; if the environment cannot install Node, tell Codex to make the change and run both commands yourself afterwards.
4. Keep `docs/evidence/EVIDENCE-PACK.md` open in another tab. You add one row per task.

**Model and effort control:** under the message box in a Codex task, the model control shows the current model and a reasoning slider (for example `6.2 Sol Medium`). Open **Advanced** to choose a specific model and effort. The six tasks below name what to select; the slider is the thing to set before you send the prompt.

**What to save from every task:** the task link (share/copy link in the task), the model, the reasoning effort, and what changed in the repository. That is one row in the evidence pack.

---

## Task 1 — Understand and Plan

Select: **GPT-6.2 Sol**, reasoning **Medium**.

Paste:

> Read AGENTS.md, docs/BRIEF.md, docs/PLAN.md and docs/DESIGN.md in this repository. Do not change any code in this task. Do two things. First, list every assumption in the brief that the code does not actually honour. Second, propose the single smallest change that would make this tool meaningfully more useful to a clinic front desk, naming the file it touches and the test that would prove it. Put the answer in a file `docs/codex/01-understand-plan.md` and open a pull request.

Save: task link, model, effort, the pull request number.

## Task 2 — Build

Select: **GPT-6.2 Sol**, reasoning **Medium**.

Paste:

> Implement turn-aware evidence. Today a claim cites a single transcript line (see bestEvidence in src/audit.mjs). Change it so a claim cites the exchange: the cited line plus the turn before it when that turn is the question that produced the answer. Keep the module boundaries in AGENTS.md, keep everything deterministic, add unit tests in tests/, and do not change any expected verdict in data/cases/. Run node --test tests/*.test.mjs and node scripts/eval.mjs and paste both results into the pull request description.

Save: task link, model, effort, the diff summary, the two command results.

## Task 3 — Test

Select: **GPT-6.2 Sol**, reasoning **Medium**.

Paste:

> Add eight labelled cases to data/cases/ in a new file cases-04.json, in the same schema as the existing files. Cover: a Tanglish transcript where the danger sign is split across two turns; a paediatric case where the note inflates severity; a note that invents a medication the patient never mentioned; a clean elderly case that must pass; a case where the note is right and the transcript contradicts itself, where the correct verdict is review; a pregnancy case with bleeding captured correctly; a case with a two-digit temperature in Fahrenheit; a case where the only clinical content is a negative. Every expected verdict must be defensible from the transcript alone. Run node scripts/eval.mjs and report whether the new cases changed any metric.

Save: task link, model, effort, the metric before and after.

## Task 4 — Review

Select: **GPT-6.2 Sol**, reasoning **High**. This is the task where effort matters: the subtle bugs are here.

Paste:

> Review src/audit.mjs, src/normalize.mjs and src/claims.mjs against docs/TEST-PLAN.md. For each finding give the file and line, the input that breaks it, and what the correct verdict should be. Rank by clinical risk, worst first. Add the findings to docs/REVIEW.md under a new heading "Findings from the Codex review", including the ones you are unsure about. Do not fix anything in this task.

Save: task link, model, effort, number of findings, the highest-risk one in one line.

## Task 5 — Debug and Automate

Select: **GPT-6.2 Sol**, reasoning **Medium**.

Paste:

> Fix the highest-risk finding from the Codex review in docs/REVIEW.md, adding a failing case first. Then add a GitHub Action in .github/workflows/eval-comment.yml that runs node scripts/eval.mjs on every pull request and posts the metrics table as a comment, pinned action versions, no dependency added to the app itself. Run node --test tests/*.test.mjs, node scripts/eval.mjs and node scripts/check-no-network.mjs before you finish and paste the results.

Save: task link, model, effort, what was fixed, whether the workflow ran.

## Task 6 — Ship and Document

Select: **GPT-6.2 Sol**, reasoning **Low**.

Paste:

> Update README.md with the current metrics from reports/eval.md and the new capability. Add one row to docs/BUILD-LOG.md for each of today's Codex tasks. Fill the Codex session table in docs/evidence/EVIDENCE-PACK.md using only what the pull requests and task links show; if something is missing, write "no record" rather than guessing.

Save: task link, model, effort, the final README metrics.

---

## After the six tasks

Merge the pull requests in order. Then:

- **Repository:** public, with the merged history and `AGENTS.md` at the root.
- **Evidence pack:** `docs/evidence/EVIDENCE-PACK.md`, one row per task, filled from what you saved.
- **Live URL:** https://farooqbasha008.github.io/intake-note-auditor/ (GitHub Pages serves `main`, so it updates as you merge).

## If a task goes badly

Do not hide it. A task that found nothing, or that went the wrong way and was re-run with a sharper prompt, is stronger evidence than six clean ones: the judging is on how you directed the tool. Add a line to the row saying what you changed and why.

## Practical notes

- Codex tasks take a few minutes each; run them one at a time and read the diff before merging.
- Keep the prompts as they are the first time. If a result is poor, the re-run is the interesting part: change one thing, note it, run again.
- If Codex cannot run Node in its environment, it will still produce the diff; run the three commands locally before merging and paste the output into the pull request yourself.
