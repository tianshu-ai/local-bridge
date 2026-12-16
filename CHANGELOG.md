# Changelog

## [0.18.2](https://github.com/tianshu-ai/local-bridge/compare/v0.18.1...v0.18.2) (2026-12-16)


### Bug Fixes

* **connection:** unref reconnect timers so the process can actually exit ([e8af800](https://github.com/tianshu-ai/local-bridge/commit/e8af800c9074c88224337a726420dcdbdfaedd98))

## [0.18.1](https://github.com/tianshu-ai/local-bridge/compare/v0.18.0...v0.18.1) (2026-12-15)


### Bug Fixes

* **connection:** add handshake timeout and persistent state watchdog to prevent zombie sockets ([7967948](https://github.com/tianshu-ai/local-bridge/commit/796794811d7b418c418845a18701e18a5002a396))
* **connection:** add handshake timeout and persistent state watchdog to prevent zombie sockets after sleep/restart ([cb26aa6](https://github.com/tianshu-ai/local-bridge/commit/cb26aa6f90c8512c08d3ac7b9770c739be6c1500))

## [0.18.0](https://github.com/tianshu-ai/local-bridge/compare/v0.17.0...v0.18.0) (2026-11-03)


### Features

* exit permanently on close code 4002 (kicked by user) ([8c6c19b](https://github.com/tianshu-ai/local-bridge/commit/8c6c19b509054a32e42b9555817ac88011936d1f))


### Bug Fixes

* back off 60s on close code 4001 (device already connected) ([3f16e70](https://github.com/tianshu-ai/local-bridge/commit/3f16e7052ad2f852080448d811ec9013e07f8e3f))

## [0.17.0](https://github.com/tianshu-ai/local-bridge/compare/v0.16.0...v0.17.0) (2026-10-31)


### Features

* add move_file, delete_file, list_dir tools ([38f57b6](https://github.com/tianshu-ai/local-bridge/commit/38f57b664477047b882f1444633dd68a48c3c2b5))

## [0.16.0](https://github.com/tianshu-ai/local-bridge/compare/v0.15.0...v0.16.0) (2026-10-27)


### Features

* add edit_file tool for in-place text replacements ([0b4be0e](https://github.com/tianshu-ai/local-bridge/commit/0b4be0e3047cf12d199edbe5fe4767c1bfba1947))

## [0.15.0](https://github.com/tianshu-ai/local-bridge/compare/v0.14.1...v0.15.0) (2026-10-25)


### Features

* streaming progress for exec tool ([9e2bddf](https://github.com/tianshu-ai/local-bridge/commit/9e2bddf2a1db585dadb517575f2e16538a90a9be))

## [0.14.1](https://github.com/tianshu-ai/local-bridge/compare/v0.14.0...v0.14.1) (2026-10-21)


### Refactor

* bridge logs write to ~/.tianshu/logs/ (unified log dir) ([d02e71c](https://github.com/tianshu-ai/local-bridge/commit/d02e71c78c5446a7b24a2e18d6b2c0ccb86ade36))

## [0.14.0](https://github.com/tianshu-ai/local-bridge/compare/v0.13.0...v0.14.0) (2026-10-21)


### Features

* browser-bridge Docker image (Chrome + Playwright + Python + Local Bridge) ([8c5b439](https://github.com/tianshu-ai/local-bridge/commit/8c5b439cb9a4c3eec28e8e249bcc9d3851d6205c))
* full runtime stack - Go, Rust, Java, Ruby, PHP, GCC, Deno, Bun, pnpm ([2e7db30](https://github.com/tianshu-ai/local-bridge/commit/2e7db308f16f25ace8014938eaea17f01b0ed662))
* migrate to pino structured logger ([d3625bf](https://github.com/tianshu-ai/local-bridge/commit/d3625bfa28f1c51706ea3fb6dadfbe1445c77911))


### Bug Fixes

* /opt/google/chrome/chrome symlink - use find to resolve exact path, handle pre-existing dir ([af441a3](https://github.com/tianshu-ai/local-bridge/commit/af441a3e28e12e47e9324258ef839d1be9c47718))
* add --no-sandbox when running as root (Docker containers) ([8454d07](https://github.com/tianshu-ai/local-bridge/commit/8454d071fd5eccaee9d5c41518327f5f547b694f))
* Dockerfile uses local tgz with --no-sandbox fix, proper chrome symlinks ([afdd244](https://github.com/tianshu-ai/local-bridge/commit/afdd24467f8edf1234497ff14325b72d8d264fce))
* entrypoint supports both CLI args and env-var mode ([1c12faa](https://github.com/tianshu-ai/local-bridge/commit/1c12faa54fe55aca49daa85be669f1c31328153d))
* resolve glob before ln -s so /opt/google/chrome symlink actually works ([32d17d1](https://github.com/tianshu-ai/local-bridge/commit/32d17d1cb9ad3c4fe1c9692c0776af96a1dbb210))
* symlink /opt/google/chrome so Playwright MCP finds Chromium ([7dc397e](https://github.com/tianshu-ai/local-bridge/commit/7dc397e933a457537466d2d640f8554e5ccaa177))
* symlink chromium to PATH so agents can run chrome/chromium directly ([c9ff0b9](https://github.com/tianshu-ai/local-bridge/commit/c9ff0b981ae97aa6992a11bbc7ee174a048f38bc))

## [0.13.0](https://github.com/tianshu-ai/local-bridge/compare/v0.12.8...v0.13.0) (2026-10-10)


### Features

* publish-next CI job + promote workflow ([69929e7](https://github.com/tianshu-ai/local-bridge/commit/69929e7f994838eb19486949f5cf316a096d5338))


### Bug Fixes

* add @playwright/mcp to dependencies for npm installs ([95f6c41](https://github.com/tianshu-ai/local-bridge/commit/95f6c41bacd1dc63d544a0cc158d20a76fe4a83f))

## [0.12.8](https://github.com/tianshu-ai/local-bridge/compare/v0.12.7...v0.12.8) (2026-10-07)


### Bug Fixes

* **windows:** sanitise smart quotes in shell commands before exec ([144dc1b](https://github.com/tianshu-ai/local-bridge/commit/144dc1baa60d37a5439a458df322e38a6e2ae4b7))

## [0.12.7](https://github.com/tianshu-ai/local-bridge/compare/v0.12.6...v0.12.7) (2026-10-06)


### Bug Fixes

* don't exit(1) when browser engine is unavailable ([e8ffbd5](https://github.com/tianshu-ai/local-bridge/commit/e8ffbd50fd1ff745aa5f15361f988a9dc901d33f))

## [0.12.0](https://github.com/tianshu-ai/local-bridge/compare/v0.11.0...v0.12.0) (2026-09-13)


### Features

* abort signal support — $/cancel kills running exec ([57e7056](https://github.com/tianshu-ai/local-bridge/commit/57e7056ccd5a31bd8250007c6d2723e1da0f1530))
* activity heartbeat every 2s during tool execution (v0.12.4) ([2ac5dc9](https://github.com/tianshu-ai/local-bridge/commit/2ac5dc99866757118e2292dc8ddf22a16235d31c))
* bump MAX_FILE_BYTES from 8MB to 32MB ([c2d24aa](https://github.com/tianshu-ai/local-bridge/commit/c2d24aa8a8fb51b4fe0fa5f84f24aca6798426df))
* **log:** rolling-file log tee under ~/.tianshu-bridge/logs ([928acf3](https://github.com/tianshu-ai/local-bridge/commit/928acf3f4ae99ecafe7767d98e6a17f329be3884))
* multi-profile support for bridge desktop (v0.12.0) ([dbb8624](https://github.com/tianshu-ai/local-bridge/commit/dbb862455f7ac000794c36ba8d7bece048460d2f))
* remove per-file size cap entirely ([e6a2efe](https://github.com/tianshu-ai/local-bridge/commit/e6a2efe6821b289f9a854f0ea8919f569454f16d))
* sync_up now returns file content (base64), not just manifest ([9509a13](https://github.com/tianshu-ai/local-bridge/commit/9509a13bbcc6d1fe648c1461478b669704915555))
* tray icon animation during tool execution (v0.12.1) ([6c015f1](https://github.com/tianshu-ai/local-bridge/commit/6c015f14b5b250d94e63270e66b5fa72de8f4b6f))


### Bug Fixes

* also emit tool_activity as stdout JSON line (v0.12.2) ([1c79321](https://github.com/tianshu-ai/local-bridge/commit/1c79321514e1f706dd37f5232b23322ebc47179b))
* use process.stdout.write for tool_activity (no buffering) (v0.12.3) ([0cfd005](https://github.com/tianshu-ai/local-bridge/commit/0cfd005afadea34f0a5dbd26b269ea8e2f394c55))


### Refactor

* remove sync_up/sync_down tools, keep only exec/read_file/write_file ([73da3b9](https://github.com/tianshu-ai/local-bridge/commit/73da3b95cecdda5300ae79ccbb9c443cafeb28f2))
* sync_up returns manifest only, sync_down verifies paths only ([492b585](https://github.com/tianshu-ai/local-bridge/commit/492b5852cf25badb1cc6b94da8e5ec582f77b407))

## [0.11.0](https://github.com/tianshu-ai/local-bridge/compare/v0.10.3...v0.11.0) (2026-08-31)


### Features

* add read_file and write_file native tools ([#39](https://github.com/tianshu-ai/local-bridge/issues/39)) ([8a7d15a](https://github.com/tianshu-ai/local-bridge/commit/8a7d15a5f165952dfed6fd6146e41cc4db5bfe79))
* increase exec stdout cap (200→2000 lines, 8KB→512KB) ([5308bf0](https://github.com/tianshu-ai/local-bridge/commit/5308bf00d641dc637142ef1ec4e6620e60ca1d06))


### Bug Fixes

* sync_up no longer returns base64 file contents ([70bed1b](https://github.com/tianshu-ai/local-bridge/commit/70bed1b955504e641766bb4d55f0e4e604b0e302))

## [0.7.4](https://github.com/tianshu-ai/local-bridge/compare/v0.10.1...v0.7.4) (2026-07-28)


### Features

* 'tsbridge install-app' subcommand builds the macOS menu-bar app ([5eafd11](https://github.com/tianshu-ai/local-bridge/commit/5eafd11bc1734a4268e284ef5bc5d7db00465355))
* 'tsbridge update' command to check + self-update ([811ea54](https://github.com/tianshu-ai/local-bridge/commit/811ea542d8cc7f6c01ccba34f3712254950478a4))
* add short 'tsbridge' command + promote global install ([49cc688](https://github.com/tianshu-ai/local-bridge/commit/49cc688f68eabf93631260bd4f132079cea8dcea))
* **app:** 'Paste from tianshu' button in Settings ([23a4e2a](https://github.com/tianshu-ai/local-bridge/commit/23a4e2a5d7fab1ad430767fe7cb4f6f7943e6adf))
* Browser as a top-level optional capability in the app ([#13](https://github.com/tianshu-ai/local-bridge/issues/13)) ([13f2975](https://github.com/tianshu-ai/local-bridge/commit/13f2975b1547418dafbe7f0099fa86f73b6d19f5))
* browser_screenshot returns PNG bytes as an MCP image block ([65a652a](https://github.com/tianshu-ai/local-bridge/commit/65a652aa8d1848460e54ea8669611030846e5f17))
* cross-platform system-tray app via systray2 (Windows/macOS/Linux) ([#23](https://github.com/tianshu-ai/local-bridge/issues/23)) ([b617585](https://github.com/tianshu-ai/local-bridge/commit/b61758517ce140b1a19de56945dcb08eecbee9be))
* embedded MCP fallback (no npx required) ([d7adf98](https://github.com/tianshu-ai/local-bridge/commit/d7adf982817efaa67c9cd2b01fe8f5ae0329fc0e))
* macOS menu-bar app (build via install-app.sh) wrapping the CLI ([8b3c56a](https://github.com/tianshu-ai/local-bridge/commit/8b3c56a18cd834b61409d8b84e32cb333c857bca))
* native shell exec + sync_up/sync_down tools (openshell parity) ([#7](https://github.com/tianshu-ai/local-bridge/issues/7)) ([90d5d4b](https://github.com/tianshu-ai/local-bridge/commit/90d5d4b0521d9576642cea4c442c25dc78de189d))
* own engine uses full @playwright/mcp toolset (parity with stealth) ([e3df918](https://github.com/tianshu-ai/local-bridge/commit/e3df9185993f168d7c16e2567e90359fd746bf3c))
* stealth browser engine via cloakbrowser-mcp (full Playwright-MCP toolset) ([8cb59c1](https://github.com/tianshu-ai/local-bridge/commit/8cb59c1baedfc474e7c735dd707b6cf1b031033e))
* tianshu-bridge — local reverse-MCP client (echo + browser tools) ([2eaeeec](https://github.com/tianshu-ai/local-bridge/commit/2eaeeec732f69b331e03c00cd65f859e27c1a02d))
* **tray:** native Settings window (WinForms on Windows, AppleScript on macOS) ([#27](https://github.com/tianshu-ai/local-bridge/issues/27)) ([929f6f6](https://github.com/tianshu-ai/local-bridge/commit/929f6f63005a8472b3db3d954ad15c71d118ad75))
* use the user's own Chrome (CDP connect or system-Chrome launch), no download ([ae48076](https://github.com/tianshu-ai/local-bridge/commit/ae480768878b9f7abe398388d0eca41c4648f2b7))


### Bug Fixes

* add repository/homepage/bugs metadata for npm provenance ([fb09ba4](https://github.com/tianshu-ai/local-bridge/commit/fb09ba476233c99ef15c576e0ed2c0d89bb882f1))
* add Shell toggle to the menu-bar app settings ([#11](https://github.com/tianshu-ai/local-bridge/issues/11)) ([041ab5f](https://github.com/tianshu-ai/local-bridge/commit/041ab5f03d1e223de45f00743007d6043b74f072))
* **app:** reliable menu-bar icon + clear quarantine on install ([2ef67e5](https://github.com/tianshu-ai/local-bridge/commit/2ef67e510feb9ca65e8b49a8123cbe77edc53a6c))
* detect dead WS links via heartbeat + reconnect ([#15](https://github.com/tianshu-ai/local-bridge/issues/15)) ([a67b0c9](https://github.com/tianshu-ai/local-bridge/commit/a67b0c9c00712e4baa222befd95e4cc89c2ff4b6))
* faster reconnect + diagnostic logging for drops ([#17](https://github.com/tianshu-ai/local-bridge/issues/17)) ([83f97eb](https://github.com/tianshu-ai/local-bridge/commit/83f97ebf0cf9e67981f7398be19567cd9319125f))
* heartbeat re-registers instead of WS ping (recover tools after server restart) ([#19](https://github.com/tianshu-ai/local-bridge/issues/19)) ([5eca50c](https://github.com/tianshu-ai/local-bridge/commit/5eca50c2db07a01e08ea2c5d3ed9fac99803af90))
* make shell opt-in (--shell), off by default ([#9](https://github.com/tianshu-ai/local-bridge/issues/9)) ([5e9b854](https://github.com/tianshu-ai/local-bridge/commit/5e9b854774385cdca580133302272904a9ce3426))
* pin browser MCP output dir to ~/.tianshu-bridge (real root cause) ([04ecef6](https://github.com/tianshu-ai/local-bridge/commit/04ecef6fbbb4f3363e283e444d00e4335c9e3a44))
* prefer local node_modules over npx (avoid network timeout) ([33bf94f](https://github.com/tianshu-ai/local-bridge/commit/33bf94fc4efdfbafb2d4cbe799d54b388e0b5d13))
* set HOME for the browser MCP child (menu-bar app launch) ([fa2c86a](https://github.com/tianshu-ai/local-bridge/commit/fa2c86afc3f71a1f40743407680c71254d3dce73))
* stealth browser respects --headless (correct env var) ([fc8bfc5](https://github.com/tianshu-ai/local-bridge/commit/fc8bfc56601326ee9cf685cf0349dc5e8337d175))
* **tray:** actually call openSettingsWindow (wire-up was lost in [#27](https://github.com/tianshu-ai/local-bridge/issues/27)) ([#29](https://github.com/tianshu-ai/local-bridge/issues/29)) ([44eb015](https://github.com/tianshu-ai/local-bridge/commit/44eb01514dcb426e0cc0fbcc405e5c794ca83bd4))
* **tray:** make 'Edit settings' open reliably on Windows ([#25](https://github.com/tianshu-ai/local-bridge/issues/25)) ([250007b](https://github.com/tianshu-ai/local-bridge/commit/250007bb4c3745b159fe158c828db3833556dc7f))
* **tray:** make the Windows settings window actually appear ([#31](https://github.com/tianshu-ai/local-bridge/issues/31)) ([158c094](https://github.com/tianshu-ai/local-bridge/commit/158c094e682a70e4d050aebeea2181063fd1d084))
* use import.meta.url instead of __dirname (ESM compat) ([877efef](https://github.com/tianshu-ai/local-bridge/commit/877efeff4cc419bacb8b1f8b4de6066dcb172313))
* use login shell (bash -l -c) for full user PATH ([6c3e6bd](https://github.com/tianshu-ai/local-bridge/commit/6c3e6bde5ff11b549c84d7b4bb46b31ca04f2fbe))


### Documentation

* document tsbridge update/version commands ([3a2ff38](https://github.com/tianshu-ai/local-bridge/commit/3a2ff388edc9271553930b804e8a41c4c6da1169))


### Refactor

* align 'tsbridge update' with 'tianshu update' semantics ([25941e9](https://github.com/tianshu-ai/local-bridge/commit/25941e928a3928f19254d134c6045ee7012ae65c))
* drop the echo connectivity tool ([1715871](https://github.com/tianshu-ai/local-bridge/commit/17158716b881ed42dd0f06876a00c040aa86b2a8))


### Chores

* release 0.7.4 ([99b38b7](https://github.com/tianshu-ai/local-bridge/commit/99b38b7378e6184fc999d7e4539718154c9e021f))

## [0.10.1](https://github.com/tianshu-ai/local-bridge/compare/v0.10.0...v0.10.1) (2026-07-26)


### Bug Fixes

* prefer local node_modules over npx (avoid network timeout) ([33bf94f](https://github.com/tianshu-ai/local-bridge/commit/33bf94fc4efdfbafb2d4cbe799d54b388e0b5d13))
* use import.meta.url instead of __dirname (ESM compat) ([877efef](https://github.com/tianshu-ai/local-bridge/commit/877efeff4cc419bacb8b1f8b4de6066dcb172313))

## [0.10.0](https://github.com/tianshu-ai/local-bridge/compare/v0.9.2...v0.10.0) (2026-07-26)


### Features

* embedded MCP fallback (no npx required) ([d7adf98](https://github.com/tianshu-ai/local-bridge/commit/d7adf982817efaa67c9cd2b01fe8f5ae0329fc0e))

## [0.9.2](https://github.com/tianshu-ai/local-bridge/compare/v0.9.1...v0.9.2) (2026-07-23)


### Bug Fixes

* **tray:** make the Windows settings window actually appear ([#31](https://github.com/tianshu-ai/local-bridge/issues/31)) ([158c094](https://github.com/tianshu-ai/local-bridge/commit/158c094e682a70e4d050aebeea2181063fd1d084))

## [0.9.1](https://github.com/tianshu-ai/local-bridge/compare/v0.9.0...v0.9.1) (2026-07-23)


### Bug Fixes

* **tray:** actually call openSettingsWindow (wire-up was lost in [#27](https://github.com/tianshu-ai/local-bridge/issues/27)) ([#29](https://github.com/tianshu-ai/local-bridge/issues/29)) ([44eb015](https://github.com/tianshu-ai/local-bridge/commit/44eb01514dcb426e0cc0fbcc405e5c794ca83bd4))

## [0.9.0](https://github.com/tianshu-ai/local-bridge/compare/v0.8.1...v0.9.0) (2026-07-23)


### Features

* **tray:** native Settings window (WinForms on Windows, AppleScript on macOS) ([#27](https://github.com/tianshu-ai/local-bridge/issues/27)) ([929f6f6](https://github.com/tianshu-ai/local-bridge/commit/929f6f63005a8472b3db3d954ad15c71d118ad75))

## [0.8.1](https://github.com/tianshu-ai/local-bridge/compare/v0.8.0...v0.8.1) (2026-07-23)


### Bug Fixes

* **tray:** make 'Edit settings' open reliably on Windows ([#25](https://github.com/tianshu-ai/local-bridge/issues/25)) ([250007b](https://github.com/tianshu-ai/local-bridge/commit/250007bb4c3745b159fe158c828db3833556dc7f))

## [0.8.0](https://github.com/tianshu-ai/local-bridge/compare/v0.7.4...v0.8.0) (2026-07-23)


### Features

* cross-platform system-tray app via systray2 (Windows/macOS/Linux) ([#23](https://github.com/tianshu-ai/local-bridge/issues/23)) ([b617585](https://github.com/tianshu-ai/local-bridge/commit/b61758517ce140b1a19de56945dcb08eecbee9be))

## [0.7.4](https://github.com/tianshu-ai/local-bridge/compare/v0.7.3...v0.7.4) (2026-07-22)


### Chores

* release 0.7.4 ([99b38b7](https://github.com/tianshu-ai/local-bridge/commit/99b38b7378e6184fc999d7e4539718154c9e021f))

## [0.7.3](https://github.com/tianshu-ai/local-bridge/compare/v0.7.2...v0.7.3) (2026-07-22)


### Bug Fixes

* heartbeat re-registers instead of WS ping (recover tools after server restart) ([#19](https://github.com/tianshu-ai/local-bridge/issues/19)) ([5eca50c](https://github.com/tianshu-ai/local-bridge/commit/5eca50c2db07a01e08ea2c5d3ed9fac99803af90))

## [0.7.2](https://github.com/tianshu-ai/local-bridge/compare/v0.7.1...v0.7.2) (2026-07-22)


### Bug Fixes

* faster reconnect + diagnostic logging for drops ([#17](https://github.com/tianshu-ai/local-bridge/issues/17)) ([83f97eb](https://github.com/tianshu-ai/local-bridge/commit/83f97ebf0cf9e67981f7398be19567cd9319125f))

## [0.7.1](https://github.com/tianshu-ai/local-bridge/compare/v0.7.0...v0.7.1) (2026-07-22)


### Bug Fixes

* detect dead WS links via heartbeat + reconnect ([#15](https://github.com/tianshu-ai/local-bridge/issues/15)) ([a67b0c9](https://github.com/tianshu-ai/local-bridge/commit/a67b0c9c00712e4baa222befd95e4cc89c2ff4b6))

## [0.7.0](https://github.com/tianshu-ai/local-bridge/compare/v0.6.2...v0.7.0) (2026-07-21)


### Features

* Browser as a top-level optional capability in the app ([#13](https://github.com/tianshu-ai/local-bridge/issues/13)) ([13f2975](https://github.com/tianshu-ai/local-bridge/commit/13f2975b1547418dafbe7f0099fa86f73b6d19f5))

## [0.6.2](https://github.com/tianshu-ai/local-bridge/compare/v0.6.1...v0.6.2) (2026-07-21)


### Bug Fixes

* add Shell toggle to the menu-bar app settings ([#11](https://github.com/tianshu-ai/local-bridge/issues/11)) ([041ab5f](https://github.com/tianshu-ai/local-bridge/commit/041ab5f03d1e223de45f00743007d6043b74f072))

## [0.6.1](https://github.com/tianshu-ai/local-bridge/compare/v0.6.0...v0.6.1) (2026-07-21)


### Bug Fixes

* make shell opt-in (--shell), off by default ([#9](https://github.com/tianshu-ai/local-bridge/issues/9)) ([5e9b854](https://github.com/tianshu-ai/local-bridge/commit/5e9b854774385cdca580133302272904a9ce3426))

## [0.6.0](https://github.com/tianshu-ai/local-bridge/compare/v0.5.0...v0.6.0) (2026-07-20)


### Features

* native shell exec + sync_up/sync_down tools (openshell parity) ([#7](https://github.com/tianshu-ai/local-bridge/issues/7)) ([90d5d4b](https://github.com/tianshu-ai/local-bridge/commit/90d5d4b0521d9576642cea4c442c25dc78de189d))

## [0.5.0](https://github.com/tianshu-ai/local-bridge/compare/v0.4.1...v0.5.0) (2026-07-19)


### Features

* 'tsbridge install-app' subcommand builds the macOS menu-bar app ([5eafd11](https://github.com/tianshu-ai/local-bridge/commit/5eafd11bc1734a4268e284ef5bc5d7db00465355))
* **app:** 'Paste from tianshu' button in Settings ([23a4e2a](https://github.com/tianshu-ai/local-bridge/commit/23a4e2a5d7fab1ad430767fe7cb4f6f7943e6adf))
* macOS menu-bar app (build via install-app.sh) wrapping the CLI ([8b3c56a](https://github.com/tianshu-ai/local-bridge/commit/8b3c56a18cd834b61409d8b84e32cb333c857bca))
* own engine uses full @playwright/mcp toolset (parity with stealth) ([e3df918](https://github.com/tianshu-ai/local-bridge/commit/e3df9185993f168d7c16e2567e90359fd746bf3c))


### Bug Fixes

* **app:** reliable menu-bar icon + clear quarantine on install ([2ef67e5](https://github.com/tianshu-ai/local-bridge/commit/2ef67e510feb9ca65e8b49a8123cbe77edc53a6c))
* pin browser MCP output dir to ~/.tianshu-bridge (real root cause) ([04ecef6](https://github.com/tianshu-ai/local-bridge/commit/04ecef6fbbb4f3363e283e444d00e4335c9e3a44))
* set HOME for the browser MCP child (menu-bar app launch) ([fa2c86a](https://github.com/tianshu-ai/local-bridge/commit/fa2c86afc3f71a1f40743407680c71254d3dce73))
* stealth browser respects --headless (correct env var) ([fc8bfc5](https://github.com/tianshu-ai/local-bridge/commit/fc8bfc56601326ee9cf685cf0349dc5e8337d175))


### Refactor

* align 'tsbridge update' with 'tianshu update' semantics ([25941e9](https://github.com/tianshu-ai/local-bridge/commit/25941e928a3928f19254d134c6045ee7012ae65c))

## [0.4.1](https://github.com/tianshu-ai/local-bridge/compare/v0.4.0...v0.4.1) (2026-07-19)


### Refactor

* drop the echo connectivity tool ([1715871](https://github.com/tianshu-ai/local-bridge/commit/17158716b881ed42dd0f06876a00c040aa86b2a8))

## [0.4.0](https://github.com/tianshu-ai/local-bridge/compare/v0.3.0...v0.4.0) (2026-07-19)


### Features

* 'tsbridge update' command to check + self-update ([811ea54](https://github.com/tianshu-ai/local-bridge/commit/811ea542d8cc7f6c01ccba34f3712254950478a4))


### Documentation

* document tsbridge update/version commands ([3a2ff38](https://github.com/tianshu-ai/local-bridge/commit/3a2ff388edc9271553930b804e8a41c4c6da1169))

## [0.3.0](https://github.com/tianshu-ai/local-bridge/compare/v0.2.1...v0.3.0) (2026-07-19)


### Features

* add short 'tsbridge' command + promote global install ([49cc688](https://github.com/tianshu-ai/local-bridge/commit/49cc688f68eabf93631260bd4f132079cea8dcea))

## [0.2.1](https://github.com/tianshu-ai/local-bridge/compare/v0.2.0...v0.2.1) (2026-07-19)


### Bug Fixes

* add repository/homepage/bugs metadata for npm provenance ([fb09ba4](https://github.com/tianshu-ai/local-bridge/commit/fb09ba476233c99ef15c576e0ed2c0d89bb882f1))

## [0.2.0](https://github.com/tianshu-ai/local-bridge/compare/v0.1.0...v0.2.0) (2026-07-19)


### Features

* browser_screenshot returns PNG bytes as an MCP image block ([65a652a](https://github.com/tianshu-ai/local-bridge/commit/65a652aa8d1848460e54ea8669611030846e5f17))
* stealth browser engine via cloakbrowser-mcp (full Playwright-MCP toolset) ([8cb59c1](https://github.com/tianshu-ai/local-bridge/commit/8cb59c1baedfc474e7c735dd707b6cf1b031033e))
* tianshu-bridge — local reverse-MCP client (echo + browser tools) ([2eaeeec](https://github.com/tianshu-ai/local-bridge/commit/2eaeeec732f69b331e03c00cd65f859e27c1a02d))
* use the user's own Chrome (CDP connect or system-Chrome launch), no download ([ae48076](https://github.com/tianshu-ai/local-bridge/commit/ae480768878b9f7abe398388d0eca41c4648f2b7))
