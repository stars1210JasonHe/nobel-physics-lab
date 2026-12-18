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
| `1901/` … `1913/` | one folder per prize year, one sub-folder per apparatus |

Every apparatus is a static page (HTML + JavaScript, three.js served locally). It makes no requests to other sites.
Each folder's README says which quantities are drawn to be seen and which use real values or real ratios.

## Episodes

| year | apparatus | blog | video |
|---|---|---|---|
| 1901 | Röntgen's screen: what stops the new rays (`1901/?d=screen`)<br>The tube's voltage and the shortest X-ray wavelength (`1901/?d=tube`)<br>Why bone shows: two slabs of the same thickness (`1901/?d=slabs`) | [zh](https://timeobserver137.cyou/zh/writing/nobel-physics-1901/) · [en](https://timeobserver137.cyou/writing/nobel-physics-1901/) | A Century of Nobel Physics · 1901 |
| 1902 | Zeeman's electromagnet: a spectral line in a magnetic field (`1902/?d=magnet`)<br>Lorentz's model: an electron on a spring (`1902/?d=oscillator`)<br>Quarter-wave plate and Nicol: is the charge positive or negative? (`1902/?d=plate`)<br>Zeeman slower: a magnetic field keeps up with the Doppler shift (`1902/?d=slower`) | [zh](https://timeobserver137.cyou/zh/writing/nobel-physics-1902/) · [en](https://timeobserver137.cyou/writing/nobel-physics-1902/) | A Century of Nobel Physics · 1902 |
| 1903 | Becquerel's plate: what the black paper stops (`1903/?d=plate`)<br>Marie Curie's chamber: reading a current with weights and a stopwatch (`1903/?d=chamber`)<br>Radium gives off heat: a tube of salt in an ice calorimeter (`1903/?d=heat`)<br>Becquerel's magnet: three rays, bent differently (`1903/?d=magnet`)<br>Why radium is so much stronger than uranium: two counters (`1903/?d=counters`) | [zh](https://timeobserver137.cyou/zh/writing/nobel-physics-1903/) · [en](https://timeobserver137.cyou/writing/nobel-physics-1903/) | A Century of Nobel Physics · 1903 |
| 1904 | Rayleigh's two nitrogens: weighing a globe of gas (`1904/?d=globe`)<br>The ammonia method: one part in a thousand made five (`1904/?d=furnace`)<br>Why the sky is blue and the setting sun red (`1904/?d=sky`)<br>Rayleigh's colour match: red plus green against yellow (`1904/?d=match`)<br>The same note in air and in argon (`1904/?d=kundt`) | [zh](https://timeobserver137.cyou/zh/writing/nobel-physics-1904/) · [en](https://timeobserver137.cyou/writing/nobel-physics-1904/) | A Century of Nobel Physics · 1904 |
| 1905 | Lenard's window: rays through aluminium foil, into air and vacuum (`1905/?d=window`)<br>Magnet and charged plates: which way the rays bend, and how much (`1905/?d=deflect`)<br>What stops the rays is the mass on each square centimetre (`1905/?d=absorb`)<br>Light knocks out electrons: speed from the frequency, number from the brightness (`1905/?d=photo`) | [zh](https://timeobserver137.cyou/zh/writing/nobel-physics-1905/) · [en](https://timeobserver137.cyou/writing/nobel-physics-1905/) | A Century of Nobel Physics · 1905 |
| 1906 | Thomson's tube: an electric and a magnetic push (`1906/?d=cross`)<br>X-rays make a gas conduct: the current saturates (`1906/?d=conduct`)<br>Counting the drops in a cloud: the charge of one ion (`1906/?d=cloud`)<br>A cup of charge, a little heat, one arc: m/e (`1906/?d=cup`) | [zh](https://timeobserver137.cyou/zh/writing/nobel-physics-1906/) · [en](https://timeobserver137.cyou/writing/nobel-physics-1906/) | A Century of Nobel Physics · 1906 |
| 1907 | Michelson's interferometer: move a mirror, count the bands (`1907/?d=interferometer`)<br>Young's two slits: where two beams overlap, some places grow darker (`1907/?d=young`)<br>The revolving mirror of 1879: how far the mirror turns while light goes and returns (`1907/?d=mirror`)<br>The slab on mercury: looking for the ether wind, 1887 (`1907/?d=drift`)<br>How wide a star looks: Betelgeuse, 1920 (`1907/?d=star`) | [zh](https://timeobserver137.cyou/zh/writing/nobel-physics-1907/) · [en](https://timeobserver137.cyou/writing/nobel-physics-1907/) | A Century of Nobel Physics · 1907 |
| 1908 | A Lippmann plate: tilt it and it turns blue, wet it and the colour goes (`1908/?d=plate`)<br>The capillary electrometer: a voltage changes mercury's surface tension, and the meniscus moves (`1908/?d=electrometer`)<br>A standing wave on a rope: the wave going out and the wave back from the wall add up (`1908/?d=rope`)<br>Wiener, 1890: a film tilted on a mirror cuts through the standing wave and comes out striped (`1908/?d=wiener`)<br>The mercury holder: light stands still in the layer, and once developed sends its colour back (`1908/?d=holder`)<br>The Lumières' autochrome: dyed starch grains that merge into one colour only from afar (`1908/?d=autochrome`) | [zh](https://timeobserver137.cyou/zh/writing/nobel-physics-1908/) · [en](https://timeobserver137.cyou/writing/nobel-physics-1908/) | A Century of Nobel Physics · 1908 |
| 1909 | Marconi's poles: the higher, the farther (`1909/?d=pole`)<br>The Earth's curve: 299 km from the Isle of Wight to the Lizard (`1909/?d=curve`)<br>The spark eats the wave: one spark, a few swings (`1909/?d=spark`)<br>Braun's closed circuit: the spark leaves the antenna (`1909/?d=braun`)<br>Strasbourg 1902: pull the coils apart, and it reads more (`1909/?d=receiver`) | [zh](https://timeobserver137.cyou/zh/writing/nobel-physics-1909/) · [en](https://timeobserver137.cyou/writing/nobel-physics-1909/) | A Century of Nobel Physics · 1909 |
| 1910 | A box of flying molecules: the ideal gas and van der Waals' two corrections (`1910/?d=box`)<br>Andrews' compression tube: carbon dioxide from gas to liquid (`1910/?d=andrews`)<br>Through a small hole: throttling, the inversion temperature and Dewar's liquid hydrogen (`1910/?d=throttle`) | [zh](https://timeobserver137.cyou/zh/writing/nobel-physics-1910/) · [en](https://timeobserver137.cyou/writing/nobel-physics-1910/) | A Century of Nobel Physics · 1910 |
| 1911 | A small hole in a hot cavity: how black-body light changes with temperature (`1911/?d=cavity`)<br>Wien's mirror box: squeeze the light and it gets hotter (`1911/?d=box`)<br>A moving mirror: a mirror coming toward the light shortens its waves (`1911/?d=mirror`)<br>Taking the sun's temperature with the displacement law (`1911/?d=sun`)<br>Rubens and Kurlbaum's long waves: where Wien's formula is five times off (`1911/?d=reststrahlen`) | [zh](https://timeobserver137.cyou/zh/writing/nobel-physics-1911/) · [en](https://timeobserver137.cyou/writing/nobel-physics-1911/) | A Century of Nobel Physics · 1911 |
| 1912 | Dalén's sun valve: a black rod against bright ones (`1912/?d=valve`)<br>The acetylene cylinder: dissolved in acetone, held in a porous mass (`1912/?d=cylinder`)<br>Dalén's flasher: one litre of gas, thousands of flashes (`1912/?d=flasher`)<br>Two rods in the sun: what goes in equals what goes out (`1912/?d=rods`)<br>A rail grows in the heat: extension = coefficient × length × rise (`1912/?d=rail`) | [zh](https://timeobserver137.cyou/zh/writing/nobel-physics-1912/) · [en](https://timeobserver137.cyou/writing/nobel-physics-1912/) | A Century of Nobel Physics · 1912 |
| 1913 | A metal in liquid helium: the resistance that vanishes (`1913/?d=mercury`)<br>The helium liquefier of 1908 (`1913/?d=liquefier`)<br>The lead coil and its wall (`1913/?d=coil`)<br>A ring that keeps its current with no battery (`1913/?d=ring`)<br>The swing that turns: a pendulum in the cold (`1913/?d=pendulum`) | [zh](https://timeobserver137.cyou/zh/writing/nobel-physics-1913/) · [en](https://timeobserver137.cyou/writing/nobel-physics-1913/) | A Century of Nobel Physics · 1913 |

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
