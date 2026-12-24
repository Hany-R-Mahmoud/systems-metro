# Brief a-firstlook

You are shown two pictures of a game you have never seen. Answer from the pictures alone.
Your prompt names a folder with `en-opening.png` and `en-after.png`. Open these two files with Read and nothing else: no other file, no search, no browser.

Look at `en-opening.png` first and answer before you open the second:
- `about`: what activity and domain does the main title communicate? `?` if it only gives an unfamiliar name.
- `goal`: what outcome are you trying to achieve?
- `firstAction`: what would you press first? The words on it.
Then `en-after.png`, the screen after that first press:
- `confirmed`: what tells you that your press worked? The words on the screen.
- `nextAction`: what would you press next? The words on it.

Write `answers.json` in that folder: `{"opening": {"about": "", "goal": "", "firstAction": ""}, "after": {"confirmed": "", "nextAction": ""}}`, in your own words, `?` where you can't tell. Don't correct the first answers after you saw the second picture.
Report: the five answers, and anything that confused you.
