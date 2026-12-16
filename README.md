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
| 1904 | in progress | | |

## Running locally

Any static file server works, for example `python -m http.server` in the repository root, then open
`http://localhost:8000/1904/` in a browser.

## License

MIT, see `LICENSE`. three.js is MIT licensed by its authors.
