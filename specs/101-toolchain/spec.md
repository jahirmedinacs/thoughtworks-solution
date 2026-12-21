# Feature Specification: Toolchain and task orchestration with mise

**Feature**: `101-toolchain` · **Created**: 2026-12-21 · **Status**: In progress (foundation built; see `tasks.md`)
**Scope**: the suite's own engineering, not the system under test. Features 001-004 specify MarsAir; features 101+ specify the suite.

## User Scenarios & Testing

### User Story 1 - One-command setup (Priority: P1)

A contributor clones the repository and gets every pinned tool and dependency with mise, without installing anything else by hand except mise and a container engine.

**Why this priority**: every other workflow (tests, reports, agents, CI) runs through this toolchain.
**Independent Test**: on a fresh clone, `mise install` then `mise run deps` then `mise run doctor` all succeed.

**Acceptance Scenarios**:

1. **Given** a fresh clone, **When** `mise install` runs, **Then** Node, Python, uv and the pinned CLIs are installed at the versions recorded in `mise.lock`.
2. **Given** installed tools, **When** `mise run doctor` runs, **Then** it reports no drift between the running Node, the installed Playwright and the lockfile.

### User Story 2 - Same command everywhere (Priority: P1)

A contributor, a container and a CI runner use the same task names for the same work.

**Why this priority**: local parity is what makes "CI orchestrates, mise executes" true.
**Independent Test**: every CI step and every documented command is a `mise run <task>` from the catalogue.

**Acceptance Scenarios**:

1. **Given** the task catalogue, **When** a CI workflow is read, **Then** it contains no logic beyond `mise run` calls, checkout, artifacts and permissions.
2. **Given** a laptop and the runner container, **When** `mise run test:list` runs in each, **Then** both collect the same tests for the same `TEST_SEED` and `TEST_TODAY`.

### User Story 3 - Environment profiles (Priority: P2)

The same configuration adapts to a laptop, CI or a container through `MISE_ENV`, without copies of the shared settings.

**Independent Test**: `MISE_ENV=container mise settings get disable_tools` returns `["node"]`; with no profile, Node is managed by mise.

**Acceptance Scenarios**:

1. **Given** `MISE_ENV=container`, **When** a task runs, **Then** mise does not install or shim Node, and the image's Node is used.
2. **Given** `MISE_ENV=ci`, **When** a task runs, **Then** `CI=true` is set for Playwright's CI behaviour (retries).

### User Story 4 - Honest, discoverable catalogue (Priority: P2)

Every task the architecture names exists, is described, and either works or fails loudly naming the plan task that will build it.

**Independent Test**: `mise tasks ls` lists the whole catalogue; running a planned task exits 1 with its task ID from `tasks.md`.

**Acceptance Scenarios**:

1. **Given** a planned task such as `image:build`, **When** it runs, **Then** it exits 1 and prints its ID in `specs/101-toolchain/tasks.md`.

### User Story 5 - Incremental work (Priority: P3)

Generated files are rebuilt only when their sources change.

**Independent Test**: running `mise run data:promo` twice in a row does no work the second time.

### Edge Cases

- A contributor sets `TEST_SEED` or `TEST_TODAY` in mise config: forbidden, because it would freeze sampling and dates for every run; only `src/platform/config.ts` sets them.
- The Playwright image moves to a new Node major: `doctor` inside the container reports the drift against `EXPECTED_NODE_MAJOR`.

## Requirements

### Functional Requirements

- **FR-001**: mise MUST be the only tool and task manager: no go-task, no npm scripts as orchestration.
- **FR-002**: Runtimes and repository-wide CLIs MUST be pinned in `mise.toml`, with exact resolved versions in a committed `mise.lock`; project libraries MUST be pinned in `package.json` and `package-lock.json`.
- **FR-003**: Tasks MUST be split by concern into `tasks/*.toml`, included through `[task_config] includes`.
- **FR-004**: Profiles MUST exist for `ci` and `container`; the default (no profile) is a laptop.
- **FR-005**: The `container` profile MUST disable mise's Node, because the Playwright image owns Node.
- **FR-006**: `doctor` MUST check the Node major against `EXPECTED_NODE_MAJOR`, the installed Playwright against the lockfile, and, inside an image, the image's Playwright version against the lockfile.
- **FR-007**: Every task named in `docs/architecture.md` MUST exist; a task not built yet MUST exit 1 naming its ID in `tasks.md`.
- **FR-008**: Tasks that generate files MUST declare `sources` and `outputs`.
- **FR-009**: CI workflows MUST call only mise tasks.
- **FR-010**: Host tasks start and stop containers; inner tasks (`pw:*`) run inside the runner container.

## Success Criteria

- **SC-001**: `mise tasks ls` lists every task in the architecture's catalogue.
- **SC-002**: From a fresh clone, tests can be listed in three commands (`mise install`, `mise run deps`, `mise run test:list`).
- **SC-003**: No workflow file contains a shell step other than `mise run`.
- **SC-004**: Every planned task fails with its ID; no task fails silently or passes without doing its work.
