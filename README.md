# Mock Board Examination: teacher guide

## Two kinds of files
**Website folder (`mockboard/`)**: upload this to GitHub Pages or Cloudflare Pages, or copy it to exam PCs or a USB drive. It has **no answer key**, so students can't find the answers.
| File | What it is |
|---|---|
| `index.html` | The exam students take |
| `questions.js` | The exams and questions, with no answers. **This is the only file you replace.** |
| `teacher.html` | Your page for exams, settings and results (PIN-protected) |
| `common.js`, `sw.js`, `manifest.webmanifest` | Supporting files. Leave them alone. |
| `google-sheet-script.gs` | The script you paste into your Google Sheet (one time) |

**Teacher file (`teacher-file-….json`)**: the questions **with** the answer key and your settings. Keep it private (on your laptop or Google Drive) and **never** put it in the website folder.

## Before each exam day
1. Open `teacher.html` → **Exams** → **Open teacher file**.
2. To add an exam, drop its Word file (with an answer key) in the box at the bottom. Each exam gets its own **code**, **date**, **opening and closing time**, **minutes** and **passing %**. You can have as many exams per day as you like.
3. Click **Save teacher file** to keep your changes.
4. Click **Download questions.js for students** and replace the old `questions.js` on your website (GitHub: Add file → Upload files) or on the exam PCs.

## Class list (only your students can log in)
1. In `teacher.html`, open **Students**. Paste three columns from Excel (**Student no. · Name · Section**) or upload a .csv file. Each student gets a random 6-character PIN.
2. Click **Print PIN slips** (cut and hand out) or **Download list with PINs (CSV)**.
3. To limit an exam to some sections, type them in that exam's **Sections** box (e.g. `3A, 3B`).
4. Click **Save teacher file**, then **Download questions.js for students** and upload it.

Students then log in with their **student number + PIN + exam code**. Names and PINs are not in the website files, only a scrambled code. If you leave the list empty, anyone can log in by typing their name.

## On the exam day
- Give students the **exam code** when the exam starts. The code only works on the set date between the opening and closing times.
- They **can't submit until every item is answered**. If time runs out, the exam submits automatically.
- Students see a **receipt number** after submitting, not their score.

## Getting the results
- **With the Google Sheet (recommended):** set it up once under **Settings & Google Sheet** (steps are on that page). Every submission goes to your Sheet with its score. If a PC is offline, the result is saved and sent automatically when it reconnects. In **Results**, click **Get results from Google Sheet**.
- **PCs that never go online:** open `teacher.html` on that PC → **Results** → **Export this computer's results**. Then on your own computer, use **Import results file(s)**.
- Click a student to see every answer next to the correct one. **Item analysis** shows which questions most students got wrong. **Download scores / answers (CSV)** opens in Excel.

## Hosting
- **GitHub Pages:** in a public repository, upload the files *inside* `mockboard/`. Then go to Settings → Pages → Deploy from a branch → main → / (root). Your link is `https://YOUR-USERNAME.github.io/REPO-NAME/`.
- **Cloudflare Pages:** go to Workers & Pages → Create application → Drag and drop your files → drop the `mockboard` folder.
- **No internet:** copy the `mockboard` folder to each PC and double-click `index.html`.

## Word file format
```
Subject: Proteins and Enzymes        (optional)
1. Question text?
a) choice   b) choice
c) choice   d) choice
Answer: C
```
Instead of `Answer:` lines, you can end the document with **Answer Key** followed by `1. C  2. B  3. A …`.
