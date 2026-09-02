# Reflection

## What was hardest, and why

The hardest part of this project was not writing code - it was getting the
Netlify deployment actually working. The app built and ran fine locally
almost immediately, but the live deploy kept failing in ways that had
nothing to do with my code and everything to do with configuration I did not
know I needed to get right.

The root problem was that my project lives inside a subfolder of the repo
(triage/, not the repo root), which meant Netlify needed the base
directory pointed at that subfolder from the very start. Because that
was not set correctly from the first deploy, everything downstream broke in
a way that looked like a different problem each time: first Netlify was not
even finding my config file, then a stray invisible BOM character at the
start of netlify.toml broke its parser with a confusing error, then once
that was fixed, the publish directory ended up defaulting to the exact same
path as the base directory, which the Next.js plugin explicitly refuses to
allow. Even after all of that was resolved and the build succeeded, the
site still 404d on a fresh load because Netlify's CDN had cached the old
broken response for the homepage.

Each of these was a small, specific thing, but they stacked on top of each
other, and the error messages rarely pointed straight at the actual cause.
Reading the full deploy log line-by-line (not just the final error) turned
out to be the only reliable way to figure out what was actually happening
at each stage.

## What I would do differently next time

I would set the base directory and publish directory correctly in Netlify's
settings on the very first deploy, before pushing any code, rather than
discovering the need for them one failed deploy at a time. Since my project
structure (app inside a subfolder) was decided before I ever touched
Netlify, that configuration should have been the first thing I set up, not
something I backed into through trial and error. If I had checked Netlify's
own docs on monorepo/subfolder deployments upfront, I probably would have
caught this in one pass instead of four or five.

## What surprised me

What actually surprised me was how many small, independent things had to
align for a single deploy to succeed - the base directory, the publish
directory, file encoding, and even CDN caching all had to be correct at the
same time, and getting three out of four right still meant a broken site.
I went into this expecting deployment to be the easy part compared to
writing the actual AI integration, but it ended up being the opposite: the
AI integration worked on the first real attempt once the API route was
written correctly, while the deployment configuration took far longer to
get right than the feature it was supposed to be shipping.
