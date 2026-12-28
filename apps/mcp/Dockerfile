# syntax=docker/dockerfile:1

# The MCP server, over HTTP at /mcp, with its data built in. It reads the
# agent skill and the website's blocks and charts, so it's built from the
# root of the repository:
#
#   docker build --file apps/mcp/Dockerfile --tag nuvui-mcp .
#   docker run --rm --publish 8080:8080 nuvui-mcp
#
# The same image runs one agent's server over stdio, with nothing to
# install but Docker:
#
#   docker run --rm --interactive nuvui-mcp --stdio
#
# Each base image is named by its digest, as in apps/Dockerfile, so that a
# tag moved to other contents can't change what's built.

# pnpm from its release on GitHub, checked against the sums it lists, as
# in apps/Dockerfile: Node 25 and later come without Corepack.
FROM scratch AS pnpm-amd64
ADD --checksum=sha256:d944b01e5fd762fef32b70e8ffcfbf52ff59d3c4d68f3c0b0122a4d24ca07c6a \
    https://github.com/pnpm/pnpm/releases/download/v12.31.0/pnpm-linux-x64.tar.gz /pnpm.tar.gz

FROM scratch AS pnpm-arm64
ADD --checksum=sha256:5bc2b54b4840527a9490445953c73c15613042f90a17a046aa80d01ea7677327 \
    https://github.com/pnpm/pnpm/releases/download/v12.31.0/pnpm-linux-arm64.tar.gz /pnpm.tar.gz

FROM pnpm-$BUILDARCH AS pnpm

# The build runs on the machine's own architecture. What it makes is
# JavaScript and JSON, and no dependency of the server has a native part,
# so the same files run on either.
FROM --platform=$BUILDPLATFORM node:26.15-bookworm-slim@sha256:91800df00693b328158b9ed5ed77eb28d63afdba500fed37789eed57dc17e214 AS build

ENV CI=true \
    TURBO_TELEMETRY_DISABLED=1 \
    PATH=/opt/pnpm:$PATH

WORKDIR /repo

# The binary needs the dist folder beside it, so both stay in /opt/pnpm.
RUN --mount=from=pnpm,source=/pnpm.tar.gz,target=/tmp/pnpm.tar.gz \
    mkdir /opt/pnpm && tar -xzf /tmp/pnpm.tar.gz -C /opt/pnpm

# The lockfile alone decides what's downloaded, so this layer is reused
# until a dependency changes.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm fetch

COPY . .
RUN pnpm install --frozen-lockfile --offline --filter "@nuvui/mcp..."
RUN pnpm --filter @nuvui/mcp build

# The server's own files and its production dependencies, and nothing of
# the rest of the workspace. Not offline: pnpm reads each package's
# metadata again, to check its age against the workspace's policy.
RUN pnpm --filter @nuvui/mcp deploy --prod /deploy

FROM node:26.15-bookworm-slim@sha256:91800df00693b328158b9ed5ed77eb28d63afdba500fed37789eed57dc17e214

# What to call this build in the counts it sends, such as the commit.
ARG SERVICE_VERSION=""
ENV NODE_ENV=production \
    PORT=8080 \
    SERVICE_VERSION=$SERVICE_VERSION

WORKDIR /app
COPY --from=build /deploy ./

# The image's own user that isn't root, by number: Kubernetes can't tell
# that a name isn't root. It writes nothing, so the root filesystem can be
# read-only.
USER 1000

EXPOSE 8080
ENTRYPOINT ["node", "dist/main.mjs"]
