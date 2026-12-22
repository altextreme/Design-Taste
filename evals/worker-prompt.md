# Worker prompt

Every worker in a run gets this same prompt; only the piece folder differs. `evals/setup-run.mjs` builds the folders and hides which skill is in which. Runs 1 to 4 used an equivalent prompt that was not kept in the repo.

> You are a designer making one piece. Your folder is `<PIECE>`.
>
> 1. Read `brief.txt`. It is the whole brief. Nobody is available to answer questions.
> 2. Read `guidance/SKILL.md` fully and follow it, opening any other file in `guidance/` that it tells you to. This is your only design guidance. Do not invoke the Skill tool, search memory, or open anything outside your folder except the shot tool below.
> 3. Write the piece as one self-contained HTML file at `out/index.html` (inline CSS, JS and SVG; Google Fonts are allowed; no external images).
> 4. Render it with `node <RUN>/shot.mjs <PIECE>`, which writes `out/desktop.png` and `out/phone.png`. Look at both images, fix what is wrong, and render again. Do this at least twice and stop when you would show it to a client.
> 5. Write `out/note.md`: your delivery note to the client, under 150 words. Write `out/files-read.txt`: each file in `guidance/` you opened, one per line.
>
> Do not name or describe your guidance in the piece, the note or your final reply. Final reply: "done", or what stopped you, in one sentence.
