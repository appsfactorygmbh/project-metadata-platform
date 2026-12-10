# Changelog

## [4.0.0](https://github.com/appsfactorygmbh/project-metadata-platform/compare/v3.0.0...v4.0.0) (2026-12-10)


### ⚠ BREAKING CHANGES

* **backend:** Add Pagination and new Search Functionality for Logs and Projects

### Features

* **backend:** add "co" scim filter; ([ff1a7c3](https://github.com/appsfactorygmbh/project-metadata-platform/commit/ff1a7c3ccca80bf0600cd9fbdc35ea75084bed4d))
* **backend:** Add Cursor Pagination ([0737c23](https://github.com/appsfactorygmbh/project-metadata-platform/commit/0737c23578996513e92c946d529214ea7727e856))
* **backend:** Add Get Global Plugin By Id Endpoint ([31dbdb9](https://github.com/appsfactorygmbh/project-metadata-platform/commit/31dbdb93efa860bfe5a8ee851a2274ec94135f0a))
* **backend:** add isArchived filter for global Plugins ([94838a6](https://github.com/appsfactorygmbh/project-metadata-platform/commit/94838a652e1279b8d81c3fdf0bb4039b42cb07ce))
* **backend:** add name search funtionality to all endpoints; ([776fa0e](https://github.com/appsfactorygmbh/project-metadata-platform/commit/776fa0eeae6c6ab41bbd493bf67845824c17560c))
* **backend:** Add Pagination and new Search Functionality for Logs and Projects ([49030ac](https://github.com/appsfactorygmbh/project-metadata-platform/commit/49030acb2603c99f092255674aacc8bae41dba8c))
* **backend:** Add Refresh Token CleanupJob ([ec89b83](https://github.com/appsfactorygmbh/project-metadata-platform/commit/ec89b83c2f7a052073059b1be1b3d708a663d44d))
* **frontend:** add Pagination for Settings List views ([b406c4f](https://github.com/appsfactorygmbh/project-metadata-platform/commit/b406c4f03eb06269c55bfb9a318cd8fed3213fe6))
* **frontend:** Add Search and Pagination; ([735b1b9](https://github.com/appsfactorygmbh/project-metadata-platform/commit/735b1b9cb89dda84c5f95576d79ca941c6be0c10))
* **frontend:** hide date for multiple logs produced at the same time ([0328acc](https://github.com/appsfactorygmbh/project-metadata-platform/commit/0328acc37f96a167fb639584141b52d19e162e37))


### Bug Fixes

* **backend:** add new joins to plugins and billing for creating policies; ([0ad317b](https://github.com/appsfactorygmbh/project-metadata-platform/commit/0ad317ba48628474952e61f518e80eac223a0096))
* **backend:** fix checkrefreshTokenExists method ([2f192b7](https://github.com/appsfactorygmbh/project-metadata-platform/commit/2f192b77f29684aefa923e98bdf72dacc787fd6f))
* **backend:** replace legacy logs with LogMessages ([4c2c211](https://github.com/appsfactorygmbh/project-metadata-platform/commit/4c2c21186620a2075a4ac279360ac5a1d837e9fd))

## [3.0.0](https://github.com/appsfactorygmbh/project-metadata-platform/compare/v2.1.0...v3.0.0) (2026-09-10)


### ⚠ BREAKING CHANGES

* **backend:** rework projectplugin api
* **backend:** remove offerId property from projects

### Features

* **backend:** Add Global and Plugin Billing Information ([3dfc331](https://github.com/appsfactorygmbh/project-metadata-platform/commit/3dfc331ca0bf0288cdd77b74c7c5d2b3eb13d60c))
* **backend:** add new logs when deletes cascade to related objects ([2498dba](https://github.com/appsfactorygmbh/project-metadata-platform/commit/2498dbaba03c941456ad16f9c6176701523550bc))
* **backend:** remove offerId property from projects ([b125c2f](https://github.com/appsfactorygmbh/project-metadata-platform/commit/b125c2f29d648855653f720eaf742baad69f3dc0))
* **backend:** rework projectplugin api ([b53a6d1](https://github.com/appsfactorygmbh/project-metadata-platform/commit/b53a6d1f9f83f2a4038b54205e0495decb7637ac))
* **frontend:** add global billing management views ([da88b59](https://github.com/appsfactorygmbh/project-metadata-platform/commit/da88b5952687a31db1ad01ae4c549fdb36f7bafb))
* **frontend:** add Plugin Billing Components ([2583832](https://github.com/appsfactorygmbh/project-metadata-platform/commit/2583832bc964c6d044dc9cc81e3202e0cbd07ea3))
* **frontend:** implement seperated project plugin management ([d7a08d2](https://github.com/appsfactorygmbh/project-metadata-platform/commit/d7a08d2f49848b031fdddf0ec9a4ffb039d011b3))

## [2.1.0](https://github.com/appsfactorygmbh/project-metadata-platform/compare/v2.0.0...v2.1.0) (2026-08-12)


### Features

* **backend:** add api endpoints for getting resource names and human readable permissions ([9231ee2](https://github.com/appsfactorygmbh/project-metadata-platform/commit/9231ee2f00045bf820d9d113abf7bf11ae3d3ba5))
* **backend:** replace mediatR with own implementation of Mediator pattern ([b3aff3e](https://github.com/appsfactorygmbh/project-metadata-platform/commit/b3aff3e4e3f52b6d05d91213d5144f8cc8a919b2))
* **frontend:** add authorization view ([08b095c](https://github.com/appsfactorygmbh/project-metadata-platform/commit/08b095cf8ce5884b75dc2df5bb0452e666ff3a9e))


### Bug Fixes

* **backend:** fix controller return values ([17fee2f](https://github.com/appsfactorygmbh/project-metadata-platform/commit/17fee2f21b23ecc7ab7c19a7e093285f5f85cc70))
* **frontend:** make oidc reset more stable ([0a0b03f](https://github.com/appsfactorygmbh/project-metadata-platform/commit/0a0b03f8093585cf36bbd50f3b1d4830f415ec73))

## [2.0.0](https://github.com/appsfactorygmbh/project-metadata-platform/compare/v1.0.0...v2.0.0) (2026-07-31)


### ⚠ BREAKING CHANGES

* **backend:** Now only SCIM Tokens can create new structure objects through user endpoints
* **backend:** Get Reqests now return allowed Action List
* **backend:** Adds Authorization Handling to all Request Handlers
* **backend:** Adds PipelineBehavior and Interceptor for Authorization Enforcement

### Features

* **backend:** Add Authorization Service ([70a55bb](https://github.com/appsfactorygmbh/project-metadata-platform/commit/70a55bbb899f03bbfe3523f02a9fd1ad974497dc))
* **backend:** Add new Scopes for ApiTokens ([79787c7](https://github.com/appsfactorygmbh/project-metadata-platform/commit/79787c7fb0e448fd030629b506244390dd3c0495))
* **backend:** Adds Authorization Handling to all Request Handlers ([d8ef9c8](https://github.com/appsfactorygmbh/project-metadata-platform/commit/d8ef9c8aa9276a3b2181b84e2defafa0f276b798))
* **backend:** Adds Handler for Authorization Exceptions ([ed7b58c](https://github.com/appsfactorygmbh/project-metadata-platform/commit/ed7b58ca0d5b1aa902967413279cc20c53a67c91))
* **backend:** Adds PipelineBehavior and Interceptor for Authorization Enforcement ([7084fdc](https://github.com/appsfactorygmbh/project-metadata-platform/commit/7084fdc4e174d59dc72516f95fa2a050af0d50da))
* **backend:** Get Reqests now return allowed Action List ([32f37f6](https://github.com/appsfactorygmbh/project-metadata-platform/commit/32f37f6c5929de8d630012f75e7d8499f2d757f4))
* **backend:** Now only SCIM Tokens can create new structure objects through user endpoints ([f79e793](https://github.com/appsfactorygmbh/project-metadata-platform/commit/f79e79388c4c453c6bcc5b981855dc5d30bb0eb4))
* **frontend:** add authorization ([5d0e860](https://github.com/appsfactorygmbh/project-metadata-platform/commit/5d0e860d874f87ac3c2e4ccba4484a337fe73954))
* **frontend:** Reworked Action Feedback; Added Forbidden handling ([81db53f](https://github.com/appsfactorygmbh/project-metadata-platform/commit/81db53f4a6f47dc36fc9e2eb7ec5939adb20988e))


### Bug Fixes

* **backend:** backend now refuses creating api tokens with a whitespace name ([dc014a9](https://github.com/appsfactorygmbh/project-metadata-platform/commit/dc014a99ebec238c873dd25b17aa01ef34353958))
* **backend:** fix user deletion for api tokens ([a8a2859](https://github.com/appsfactorygmbh/project-metadata-platform/commit/a8a2859319fc317cead24b87cea5ecf1d3b8de06))
* **backend:** mark user adresses as nullable ([e47b6ac](https://github.com/appsfactorygmbh/project-metadata-platform/commit/e47b6ac7f9e9672b1c22786afc7a8b6999aa9c4c))
* **backend:** now refuses creating users with whitespace only employee id ([445e3f9](https://github.com/appsfactorygmbh/project-metadata-platform/commit/445e3f9151cd488a034f975fee87ad9420115821))
* **frontend:** fix settings tab defaulting on mount ([15c9057](https://github.com/appsfactorygmbh/project-metadata-platform/commit/15c90573a6fb09d52dc05b839ac9a0f274fac452))
* **frontend:** fix splitpanes height in projects split view ([8efad65](https://github.com/appsfactorygmbh/project-metadata-platform/commit/8efad65b73d81ed2a78d5e50294115e6480a56d1))
* **frontend:** make user management default settings page; ([10b87b0](https://github.com/appsfactorygmbh/project-metadata-platform/commit/10b87b0d10525c8140ec3db19cf21ba83b774786))
* **frontend:** remove secret unfinished addPlugins button ([c07bbcd](https://github.com/appsfactorygmbh/project-metadata-platform/commit/c07bbcda23388911a4039cbb7a96e967b5cb3d52))

## 1.0.0 (2026-06-15)


### Features

* **backend:** update to dotnet 10 and update deps ([17f4cc6](https://github.com/appsfactorygmbh/project-metadata-platform/commit/17f4cc691abcb2d10d21ce66dad9a465163612bd))
* **frontend:** add version number in settings view ([e70be12](https://github.com/appsfactorygmbh/project-metadata-platform/commit/e70be12aff391dad4b728a8afabf34104bc41cfd))


### Bug Fixes

* **frontend:** EoC in create Project now resets when closing modal ([3402e60](https://github.com/appsfactorygmbh/project-metadata-platform/commit/3402e60ce87f28b2533422db94a1c2e71935abfc))
* **frontend:** fix project initialization ([bf41055](https://github.com/appsfactorygmbh/project-metadata-platform/commit/bf41055d53ceacb6353ac8270ccbcbc59b39bfa2))
* **frontend:** Further Fixes to make Azure Auth more stable ([6a87129](https://github.com/appsfactorygmbh/project-metadata-platform/commit/6a8712947ed079f7af74282dc4816d5cf1ed2685))
* **frontend:** update deps and update api models ([017de22](https://github.com/appsfactorygmbh/project-metadata-platform/commit/017de22b12560c42e5abadee4180493a72150b9f))
