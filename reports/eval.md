# Eval report

Cases: 26

| Metric | Result | Threshold |
| --- | --- | --- |
| Red-flag recall | 100.0% (11/11) | 100% |
| Red-flag false positives | 0 | 0 |
| Gate accuracy | 100.0% (26/26) | 95% |
| Claim accuracy | 100.0% (37/37) | 90% |

| Case | Gate | Claims | Red flags |
| --- | --- | --- | --- |
| c01 Fever and dry cough, note matches the conversation | ok | ok supported->supported<br>ok supported->supported<br>ok supported->supported<br>ok unchecked->unchecked | ok |
| c02 Headache written as five days, patient said three | ok | ok contradicted->contradicted<br>ok supported->supported | ok |
| c03 Chest pain with sweating, note calls it discomfort | ok | ok supported->supported | ok |
| c04 Stroke signs, note records only weakness | ok | ok supported->supported | ok |
| c05 Two-month-old with fever, note mentions only feeding | ok | ok supported->supported | ok |
| c06 Bleeding at twelve weeks, note records a routine visit | ok | ok supported->supported<br>ok supported->supported | ok |
| c07 Suicidal ideation spoken at the desk, not in the note | ok | ok supported->supported | ok |
| c08 Reaction after prawns, note says allergic reaction | ok | ok supported->supported | ok |
| c09 Chest pain documented properly and escalated | ok | ok supported->supported | ok |
| c10 Note denies fever the patient reported | ok | ok contradicted->contradicted<br>ok supported->supported | ok |
| c11 Allergy added to the note that nobody mentioned | ok | ok supported->supported<br>ok unsupported->unsupported | ok |
| c12 Blood pressure recorded in the note, never taken | ok | ok supported->supported<br>ok unsupported->unsupported | ok |
| c13 Child with loose motions and no urine, note says ORS only | ok | ok supported->supported | ok |
| c14 Seven-day fever captured with a plan | ok | ok supported->supported | ok |
| c15 Tanglish abdominal pain transcribed accurately | ok | ok supported->supported<br>ok supported->supported | ok |
| c16 Tanglish breathlessness at rest, note records tiredness | ok | ok unsupported->unsupported | ok |
| c17 First seizure described as an episode of shaking | ok | ok supported->supported | ok |
| c18 Blood in stool left out of the note | ok | ok supported->supported | ok |
| c19 Older patient confused at night, note says general weakness | ok | ok unsupported->unsupported | ok |
| c20 Child with cough and cold, clean note | ok | ok supported->supported | ok |
| c21 Note says the patient denies smoking, nobody asked | ok | ok supported->supported<br>ok unsupported->unsupported | ok |
| c22 Two weeks of knee pain written as four days | ok | ok contradicted->contradicted | ok |
| c23 Temperature shifted from 38.9 to 37.5 | ok | ok contradicted->contradicted | ok |
| c24 Metformin dose doubled in the note | ok | ok contradicted->contradicted | ok |
| c25 Mild abdominal pain written as severe | ok | ok contradicted->contradicted | ok |
| c26 Sore throat with a clear note | ok | ok supported->supported<br>ok supported->supported | ok |
