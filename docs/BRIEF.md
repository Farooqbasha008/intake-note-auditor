# Stage 1 — Understand

## The problem, in one paragraph

Clinics in Chennai are starting to let a voice agent take the intake. The agent transcribes, a model writes the note, and the doctor reads the note instead of the conversation. The note is fluent, so it is trusted. The failure is quiet: a duration drifts, a denial flips, a danger sign that the patient mentioned never reaches the note. Nobody catches it because checking means re-reading the conversation, and nobody has time to re-read every conversation.

## Who has the problem

- **Front desk / clinic assistant**: writes or accepts the AI note. Paid to move the queue, not to audit text.
- **Doctor**: reads the note in ninety seconds, decides. Has no way to know what the note left out.
- **The builder of the intake agent**: ships a demo that looks excellent and has no measurement of note fidelity.

## What exists already

- Ambient scribes (Abridge, Nuance DAX, local entrants) transcribe and summarise. Their output quality is good and their failure modes are documented, but the check is human reading.
- Generic LLM "fact-check" prompts: ask a second model whether the note matches. Non-deterministic, unexplainable, and it fails in the same direction as the first model often enough to be dangerous.
- Structured intake forms: avoid free text entirely by forcing fields. Works for booking, not for a patient describing chest pain in Tanglish.

## The gap this fills

A checker that is **deterministic**, **explainable line by line**, and **runs where the note is written** (the browser, no server, no key, no per-note cost). It does not try to be smarter than the model that wrote the note; it tries to be more pedantic than it.

## Constraints taken from the setting

1. **Tanglish is normal.** A Chennai front desk types `kaichal`, `moochu kashtam`, `vayiru vali`. Any checker that only understands English will miss exactly the patients who need it most.
2. **The audience will not read a dashboard.** The output has to be one verdict plus the reason, or it will be ignored.
3. **No PHI leaves the machine.** A tool that uploads transcripts to a vendor will not be adopted, and should not be. Everything runs locally in the page.
4. **Two days, solo, evenings.** Scope has to fit a finished small thing, not a large half-thing.

## What "done" means for this build

- A judge opens a URL, picks a case, and sees a verdict with evidence in under five seconds, with no setup.
- A wrong note produces a visibly different verdict from a right one.
- The rules are readable by a clinician who disagrees with them.
- The eval gate fails the build when a danger sign slips through.

## Explicitly out of scope

- Diagnosis, triage advice, or any recommendation to the patient.
- Real patient data of any kind.
- Multi-language beyond English and Tamil/Tanglish.
- Integration with any EMR. The unit of work is text in, audit out.
