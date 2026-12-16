# Nobel Physics Lab

Playable 3D apparatus for the series *A Century of Nobel Physics* (诺贝尔物理学奖百年).
Each episode of the series gets its experiments as small web pages that you can operate yourself:
change the source, the pressure, the voltage, turn the view with a finger or the mouse, and watch the readings change.

每一集诺贝尔物理学奖的视频，都配有可以自己动手玩的 3D 实验装置：改条件、转视角、看读数怎么变。

- Blog (the apparatus are embedded in each episode's post): https://timeobserver137.cyou/zh/writing/
- Videos: https://www.youtube.com/@timeobserver137

## Layout

| folder | contents |
|---|---|
| `template/` | the shared stage: click-to-start, one apparatus running at a time per page, touch and mouse orbit, phone layout, `?lang=zh` / `?lang=en` labels |
| `1904/`, `1901/`, ... | one folder per prize year, one sub-folder per apparatus |

Every apparatus is a static page (HTML + JavaScript, three.js served locally). It makes no requests to other sites.
Each folder's README says which quantities are drawn to be seen and which use real values or real ratios.

## Episodes

| year | apparatus | blog | video |
|---|---|---|---|
| 1904 | Rayleigh's globe of nitrogen on the balance (`1904/?d=globe`) | [zh](https://timeobserver137.cyou/zh/writing/nobel-physics-1904/) · [en](https://timeobserver137.cyou/writing/nobel-physics-1904/) | A Century of Nobel Physics · 1904 |

## Embedding

One device per iframe. A post that needs several devices uses several iframes:

```html
<iframe src="/lab/1904/index.html?d=globe&lang=zh" allow="fullscreen" loading="lazy"
        style="width:100%;height:90svh;max-height:860px;min-height:520px;border:0;display:block"></iframe>
```

| parameter | values | default |
|---|---|---|
| `d` | a device key from `devices/index.js` | the first device |
| `lang` | `zh`, `en` | the browser language (zh if it starts with zh, else en) |
| `q` | `0`, `1`, `2` quality tier | from the device: phones 1, desktops 2, 2 GB memory or less 0 |

- Nothing 3D is built until the reader taps the poster. Controls and readouts work before that.
- Only one lab runs at a time on a site: starting one makes every other open lab (any iframe or tab of the same origin) stop and free
  its WebGL context; it shows its poster again and keeps its settings. This needs `BroadcastChannel` (Safari 15.4+, Chrome 54+,
  Firefox 38+); without it, labs do not stop each other.
- A running lab pauses while its iframe is scrolled out of view or the page is hidden.
- The lab fills its frame exactly; the page around it never has to scroll to reach a control.
  Phones in portrait: the 3D view keeps the top 48 % of the frame, the controls scroll inside the bottom part, and the readouts are
  pinned at the top of the controls, so the apparatus and the numbers stay in view while a slider moves.
  Wider frames (aspect above 5:4 and at least 700 px wide): the controls sit in a 340 px column on the right.
- Height: `90svh` with `max-height: 860px` and `min-height: 520px`. `svh` is the viewport with the browser's bars shown, so on an
  iPhone the whole frame fits on screen (about 600 px on a 390 x 844 phone).
- Full-screen button (top right of the 3D view): uses the Fullscreen API where the browser has it (desktop, Android; the iframe
  needs `allow="fullscreen"`). Where it does not (iPhone Safari allows full screen only for video, and any iframe without
  `allow="fullscreen"`), it opens the same lab in a new page with `&full=1` and the reader's current settings (`&s=`); that page
  starts at once, since the reader already tapped, and the embedded copy stops (one lab at a time).

## Build and test

```
npm install three@0.170.0                 # or set THREE_DIR to a three.js package folder
python template/tools/build.py 1904
pip install playwright && playwright install chromium
python template/tools/test.py 1904        # screenshots in shots/1904/
```

`build.py` overwrites `index.html`, `lab.js`, `lab.css`, `physics.js` and `vendor/` in the year folder. Edit them in `template/` and
`physics.json`, not in the year folder.

The test runs Chromium with a software renderer. Its frame rates are not phone speeds, and its phone run is Chromium's mobile
emulation, not Safari on an iPhone: a real phone is the only test of smoothness.

## Adding a device

See `template/README.md`.

## License

MIT, see `LICENSE`. three.js is MIT licensed by its authors.
