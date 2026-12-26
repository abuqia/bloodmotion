# bloodmotion

**A motion engine: HTML to video, without a browser.** From [bikinmotion](https://bikinmotion.id).

[![Seven seconds of the launch film](examples/launch-film.webp)](https://bikinmotion.id/motion-engine)

You write a page the [HyperFrames](https://github.com/heygen-com/hyperframes) way: HTML, CSS, SVG, canvas, WebGL, GSAP timelines, clips with `data-start` and `data-duration`, `<video>` and `<audio>`. bloodmotion draws it itself and writes the film. Chrome is only the judge in our tests.

    bloodmotion render examples/launch-film/ -o film.mp4 --quality draft

## The same film, twice

The launch film above is a page in [`examples/launch-film`](examples/launch-film): 60 seconds, 1080p60, 3,600 frames.

| | Fastest of 5 | Middle of 5 |
|---|---|---|
| bloodmotion | **16.1 s** | 17.0 s |
| HyperFrames 0.10.69, 7 workers | 110.7 s | 143.7 s |
| HyperFrames 0.10.69, 8 workers | 114.3 s | 143.0 s |
| HyperFrames 0.10.69, 6 workers | 114.9 s | 142.7 s |
| HyperFrames 0.10.69, 5 workers | 130.1 s | 136.7 s |

Draft quality, the same type of cloud machine with 8 cores (Zen 4) and no GPU, measured on 2026-12-26. Films differ: over our productions it is 4 to 10 times.

- **The same picture.** 280 pictures of 70 real productions, each at SSIM 0.99 or more against Chrome, 0.9981 in the mean.
- **One changed word is not a new film.** Render again after a change, and only the frames that look different are drawn: 300 of 3,600 after one word in the launch film. The rest comes from `~/.cache/bloodmotion` (`--no-cache` turns that off).
- **It says what it cannot do.** `bloodmotion check` lists everything a page asks for that the engine does not draw, so nothing goes missing in silence.

## Use it

    bloodmotion render page.html -o film.mp4 --quality draft
    bloodmotion render film/ --format webm --resolution 4k --variables '{"title":"Halo"}'
    bloodmotion check film/ --json        # what is wrong with the page, and what this engine cannot do
    bloodmotion snapshot film/ --review   # sheets of beats and seams
    bloodmotion doctor

Get the program and the launch film with sound from [the releases](https://github.com/bikinmotion/bloodmotion/releases). It runs on Ubuntu 24.04 (x86-64) with ffmpeg installed. ffmpeg reads video files and encodes everything above draft quality.

## How it is made

Everything is written in [Blood](https://github.com/anomalyco/blood): the HTML and CSS engine, the text shaping, the rasterizer, the sound (it reads WAV and MP3, mixes, and writes AAC), and the H.264 encoder that drafts go through. Two things are not. JavaScriptCore runs the scripts of a page, and FFmpeg does what the line above says.

## Build and test

    tools/build          # out/bloodmotion, about 40 s from nothing
    tools/test           # unit tests
    tools/pages          # small pages against Chrome's stored pictures
    tools/score          # whole productions at four moments each, against Chrome's pictures of them. Bring your own, see tools/ref.mjs
    tools/export         # every format next to HyperFrames' own files
    tools/commands       # the command line, word by word
    tools/again          # a film made again after changes, against one made from nothing
    tools/ways <page>    # does a frame look the same, whichever way the page got there?
    tools/twice <page>   # the same bytes with another number of processes?
    tools/costs <page>   # where the processor time of a render goes
    tools/drawn <page>   # what the drawing spends its time on
    tools/alike <old program> <page>   # do two programs draw the same pixels, and how fast?
    tools/encoder <page> # the encoder of drafts against x264: time, size and looks
    tools/exact          # does every decoder see the pictures the encoder reckoned with?
    tools/steady <page>  # does a frame have the same pixels when nothing is kept from the ones before?
    tools/found          # check over the 70 productions
    tools/package        # dist/bloodmotion/, 81 MB, runs on Ubuntu 24.04 with only ffmpeg installed

`tests/export/README.md` compares the command line with HyperFrames, word by word.

`tools/env.sh` says where Blood 0.0.22 and the reference pictures are looked for. Set `BLOOD_HOME` and `REF` to change that.

## Where it stands (2026-12-26)

| What | Measured |
|---|---|
| 70 real productions, 280 pictures | all at SSIM 0.99 or more against Chrome, mean 0.9981 |
| Preview cards, style modules and canvas pages, 2208 pictures | 2183 at SSIM 0.99 or more |
| Whole films with sound | four films compared with HyperFrames renders: same length, loudness within 0.01 dB |
| Speed | 4 to 10 times HyperFrames for frames alone, on the same 8 core cloud machine. The launch film as a whole: 6.88 times |

`AGENTS.md` holds the map of the code, the rules and the known gaps. `NOTICE.md` lists the parts that others made.

## Thanks

[HyperFrames](https://github.com/heygen-com/hyperframes) by HeyGen (Apache-2.0) made the way of writing films that this engine reads, and parts of its runtime run in here unchanged. The launch film uses GSAP, Phosphor and Simple Icons, and the fonts Unbounded, Plus Jakarta Sans and JetBrains Mono. The marks in it belong to their owners.
