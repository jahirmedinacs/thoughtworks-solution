# Multi-stage container build (specs/101-toolchain T114, D4, D12, D22).
# PW_VERSION is read from package-lock.json by `mise run image:build`.
ARG PW_VERSION=1.66.1

FROM mcr.microsoft.com/playwright:v${PW_VERSION}-noble AS base
ARG PW_VERSION
ARG MISE_VERSION=v2026.12.13

ENV MISE_ENV=container \
    MISE_DATA_DIR=/usr/local/share/mise \
    MISE_CONFIG_DIR=/usr/local/etc/mise \
    MISE_CACHE_DIR=/tmp/mise-cache \
    PLAYWRIGHT_BROWSERS_PATH=/ms-playwright \
    PW_VERSION=${PW_VERSION} \
    PATH="/usr/local/share/mise/shims:/usr/local/bin:${PATH}"

RUN curl -fsSL https://mise.run | MISE_VERSION=${MISE_VERSION} MISE_INSTALL_PATH=/usr/local/bin/mise sh

WORKDIR /app

# Copy every committed mise*.toml and the tool lock before `mise install` (plan.md "Tool lock").
COPY mise.toml mise.ci.toml mise.container.toml mise.lock ./
COPY .mise/locks/ ./.mise/locks/
RUN mise trust /app/mise.toml && mise install --yes && mise reshim

# Install project libraries exactly as package-lock.json pins them.
COPY package.json package-lock.json ./
RUN npm ci

RUN mkdir -p /app/reports /usr/local/etc/mise /tmp/mise-cache \
    && chown -R pwuser:pwuser /app /usr/local/share/mise /usr/local/etc/mise /tmp/mise-cache \
    && chmod -R a+rX /app /usr/local/share/mise /usr/local/etc/mise \
    && chmod 1777 /tmp/mise-cache

FROM base AS runner
ARG CONTAINER_PREFIX=thoughtworks
LABEL com.suite.prefix="${CONTAINER_PREFIX}"

COPY --chown=pwuser:pwuser tasks/ ./tasks/
COPY --chown=pwuser:pwuser tools/ ./tools/
COPY --chown=pwuser:pwuser src/ ./src/
COPY --chown=pwuser:pwuser tests/ ./tests/
COPY --chown=pwuser:pwuser specs/ ./specs/
COPY --chown=pwuser:pwuser playwright.config.ts tsconfig.json eslint.config.mjs .dependency-cruiser.mjs knip.json allurerc.mjs ./
RUN chmod -R a+rX /app

USER pwuser
CMD ["mise", "run", "pw:test"]

FROM base AS farm
ARG CONTAINER_PREFIX=thoughtworks
LABEL com.suite.prefix="${CONTAINER_PREFIX}"

RUN npx playwright install chrome msedge

USER pwuser
EXPOSE 3000
CMD ["npx", "playwright", "run-server", "--port", "3000", "--host", "0.0.0.0"]
