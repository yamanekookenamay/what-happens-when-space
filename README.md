# what-happens-when-space

A space website for curious kids: https://yamanekookenamay.github.io/what-happens-when-space/

Plain HTML, no build step. GitHub Pages serves the `main` branch as it is.

- `index.html`: the home page with the topics. Old links such as `#dark-earth` jump from here to the right question.
- `earth.html`, `moon.html`, `stars.html` and so on: one page per topic. `questions.js` has the full list. `planets.html` is the Solar System topic: it kept its old address so that links still work.
- `questions/`: one page per question, with its text, its animation and its sources.
- `questions.js`: the list of all questions. The cards on every page are built from it.
- `pages.js`: builds the cards. `drawing.js`: drawing helpers that several questions share. `site.css`: the look.
- `pictures/`: the card pictures.
- `ideas.html`, `apps-script/`: the page for sending ideas, and the script that receives them.

## Add a question

1. Copy a page in `questions/` and change the title, the description, the text, the animation and the sources.
   Planets, moons and stars get no eyes and no mouth. People and robots may have a face.
   The animation's drawing function must be named `draw` plus capital letters, such as `drawGX`: the video maker looks for it.
2. Add a line with the file name and a short title to its topic in `questions.js`, and put the file name at the front of `NEWEST` there: the home page shows the first three under "New".
3. Make the card picture: `node tools/picture.mjs <file name> <slider position in percent>`.
4. Add the address to `sitemap.xml`.

For a new topic, also copy a topic page, change its texts and its `data-topic`, and add the topic to `questions.js`.
