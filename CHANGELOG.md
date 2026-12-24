# Changelog

## [1.7.0](https://github.com/aidea-labs/dsh-plot-viewer/compare/v1.6.0...v1.7.0) (2026-12-24)


### Features

* **host:** require DSH 0.3 plot route authentication ([750470d](https://github.com/aidea-labs/dsh-plot-viewer/commit/750470d5e5f0bea56ce32ad5ef2e3d608ee3f1c6))

## [1.6.0](https://github.com/aidea-labs/dsh-plot-viewer/compare/v1.5.0...v1.6.0) (2026-12-20)


### Features

* **client:** show new plots when returning to a session ([94026ba](https://github.com/aidea-labs/dsh-plot-viewer/commit/94026ba4de63ebea397a2c1b4876f151452948d9))

## [1.5.0](https://github.com/aidea-labs/dsh-plot-viewer/compare/v1.4.0...v1.5.0) (2026-12-16)


### Features

* **client:** show the Plot Viewer logo on sidebar cards and tabs ([#33](https://github.com/aidea-labs/dsh-plot-viewer/issues/33)) ([4addd84](https://github.com/aidea-labs/dsh-plot-viewer/commit/4addd84ae4ff6edfcb48a0176399523e2a4c77d5))

## [1.4.0](https://github.com/aidea-labs/dsh-plot-viewer/compare/v1.3.0...v1.4.0) (2026-12-13)


### Features

* **doctor:** check R, Stata, and MATLAB runtimes ([495b590](https://github.com/aidea-labs/dsh-plot-viewer/commit/495b5901a1ff39edff12750473476800e1745e78))
* **doctor:** report ggplot2 version ([d0dec49](https://github.com/aidea-labs/dsh-plot-viewer/commit/d0dec490b97625d857eaa400e8efa1c53b049390))
* **doctor:** report seaborn and pandas versions ([1b913f4](https://github.com/aidea-labs/dsh-plot-viewer/commit/1b913f41d58906748e2409ee2f5ed885b746e31a))
* **viewer:** add scoped undo keyboard shortcut ([95342ac](https://github.com/aidea-labs/dsh-plot-viewer/commit/95342accc3be1d7fbeabb277774cb1d0a6eb5e7e))
* **viewer:** close plots and delete them after a grace period ([567ac15](https://github.com/aidea-labs/dsh-plot-viewer/commit/567ac15f7cb2ca018edf80523c49f0a55ef910b5))
* **viewer:** undo the most recent plot closure ([8b977a9](https://github.com/aidea-labs/dsh-plot-viewer/commit/8b977a97777fc827c6ff7ffa3362de33ca95b61c))


### Bug Fixes

* **viewer:** support DSH 0.3 route authentication ([5048adf](https://github.com/aidea-labs/dsh-plot-viewer/commit/5048adf1d5b8e6c856e8e6503e8d134d5db7726a))

## [1.3.0](https://github.com/aidea-labs/dsh-plot-viewer/compare/v1.2.0...v1.3.0) (2026-12-12)


### Features

* **viewer:** follow DSH light and dark themes ([0e58925](https://github.com/aidea-labs/dsh-plot-viewer/commit/0e58925ef7a16c51e14ed2557c4c586466d352b4))
* **viewer:** persist plots per session ([ec058b7](https://github.com/aidea-labs/dsh-plot-viewer/commit/ec058b7f05ee9e89d2827d8dac1822c8bac7c933))


### Bug Fixes

* **runtime:** remove stale shell wrapper on plugin reload ([fe40234](https://github.com/aidea-labs/dsh-plot-viewer/commit/fe40234226c1b1a39beefb1af8c13f7abbc28f39))

## [1.2.0](https://github.com/aidea-labs/dsh-plot-viewer/compare/v1.1.1...v1.2.0) (2026-12-10)


### Features

* **cli:** add cli for dsh-plot-viewer ([a74de39](https://github.com/aidea-labs/dsh-plot-viewer/commit/a74de39a10188f22b41594b6daa9c1db55451232))
* **cli:** add Python environment doctor command ([6a5a967](https://github.com/aidea-labs/dsh-plot-viewer/commit/6a5a967d83a52d1547f6cb6c2ac1ec47be43b0e9))
* **matlab:** add MATLAB plot capture ([03d94fa](https://github.com/aidea-labs/dsh-plot-viewer/commit/03d94fa08a88ab77913a36cdd17afbacbd88a94d))
* **prompt:** add Matplotlib viewer guidance to DSH ([932b134](https://github.com/aidea-labs/dsh-plot-viewer/commit/932b1342f4523a8fc88104432d6a18a19cd82279))
* **prompt:** add R and Stata plot guidance ([1d5b247](https://github.com/aidea-labs/dsh-plot-viewer/commit/1d5b2479368ed22738ebf3dc45f3db97c6f12663))
* **r:** add R plot capture ([07310d8](https://github.com/aidea-labs/dsh-plot-viewer/commit/07310d8d4bfc9e86f89d436137e5d0204d55edca))
* **stata:** add Stata plot capture ([d3af0cb](https://github.com/aidea-labs/dsh-plot-viewer/commit/d3af0cbfe20387865d1d03f65d9ed1f1a95495a2))

## [1.1.1](https://github.com/aidea-labs/dsh-plot-viewer/compare/v1.1.0...v1.1.1) (2026-12-04)


### Bug Fixes

* **dsh:** update package metadata and bundle patch ([ce75cb2](https://github.com/aidea-labs/dsh-plot-viewer/commit/ce75cb2f320512c4314bf50d4d7cadc53d4e408c))

## [1.1.0](https://github.com/aidea-labs/dsh-plot-viewer/compare/v1.0.0...v1.1.0) (2026-12-04)


### Features

* add figure metadata support ([#10](https://github.com/aidea-labs/dsh-plot-viewer/issues/10)) ([c932deb](https://github.com/aidea-labs/dsh-plot-viewer/commit/c932debdad9f42a80bc9c8b8efcfa9b1dd8f6ecb))
* register dsh-plot-viewer as an installable bundle ([ec260de](https://github.com/aidea-labs/dsh-plot-viewer/commit/ec260de513850cde877a093c05d14aec0c598f93))
* **ui:** add plot thumbnails and zoom controls ([3232112](https://github.com/aidea-labs/dsh-plot-viewer/commit/32321121ceae43e6913f654cb543db587754aea5))
* **viewer:** follow DSH language settings ([9d6acaf](https://github.com/aidea-labs/dsh-plot-viewer/commit/9d6acaf69a3ee64d555ab5edd58a00c6291e57d6))


### Bug Fixes

* **host:** set MPLCONFIGDIR to a sandbox-writable temp dir ([9fa0f3a](https://github.com/aidea-labs/dsh-plot-viewer/commit/9fa0f3a203183825fa8dcb4691832cbedd9aae47))
* restore plot display in DSH Desktop ([843cf3b](https://github.com/aidea-labs/dsh-plot-viewer/commit/843cf3b4621c4b8dbc8a8b67919cf04269d3bea7))

## 1.0.0 (2026-12-02)


### Features

* **client:** add download plot function ([4a4f77a](https://github.com/aidea-labs/dsh-plot-viewer/commit/4a4f77a74fb39ffdb7112948665b18cc952e3634))
* **client:** add draft UI for client ([f8feb83](https://github.com/aidea-labs/dsh-plot-viewer/commit/f8feb8360fab9f95c31e1639bfa2a8d591a1dea5))
* **client:** regist plot-viewer-client and add entrance ([c8c25ad](https://github.com/aidea-labs/dsh-plot-viewer/commit/c8c25ade2f0fa386dbf2d775819a120a513d5490))
* **host:** add plotServer setup function and service class ([b0d9a68](https://github.com/aidea-labs/dsh-plot-viewer/commit/b0d9a688de2b859d03b6e6c6d397b1e5671530c9))
* **host:** add server entrance for dsh-plot-viewer ([8737b42](https://github.com/aidea-labs/dsh-plot-viewer/commit/8737b427d5cb8817366b0772c0531e723ed63805))
* **host:** add watcher for monitor new plot ([db76405](https://github.com/aidea-labs/dsh-plot-viewer/commit/db76405bc74c5cfe93789c8da02857037e48818d))
* **python:** implement matplotlib plot capture backend ([70d0c57](https://github.com/aidea-labs/dsh-plot-viewer/commit/70d0c579aff3698aeed80d93134b10833174f00c))
* **runtime:** add injectEnv function for runtime ([41b9a86](https://github.com/aidea-labs/dsh-plot-viewer/commit/41b9a863fd8261312d327355b321eb245cccce2d))


### Bug Fixes

* **host:** let plotDir as export and add two potential problem ([d50a363](https://github.com/aidea-labs/dsh-plot-viewer/commit/d50a363a1bea644d0bbbfe7a22c5239225b202ef))
