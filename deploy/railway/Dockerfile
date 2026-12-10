# syntax=docker/dockerfile:1
# The OpenPencil web editor as a static site on Railway, which finds this file through railway.json
# at the repository root. The build compiles the HTML engine's WebAssembly module from Rust, builds
# the workspace packages and the editor as .github/workflows/deploy-app.yml does (without its lint
# step), and Caddy serves the result.

FROM oven/bun:1.4.4@sha256:1d22548f177f4ff38e0c15baa3c2c46c6c2060ba2d1bc573bb4720b407548f1d AS bun

# Node runs Vite, whose bin is a Node script; Bun runs everything else.
FROM node:24-trixie AS build
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
RUN ln -s /usr/local/bin/bun /usr/local/bin/bunx
# Rust links build scripts and proc macros with the host C toolchain, and Stylo's build script runs
# Python 3.
RUN apt-get update \
    && apt-get install --yes --no-install-recommends build-essential python3 \
    && rm -rf /var/lib/apt/lists/*
ENV RUSTUP_HOME=/usr/local/rustup \
    CARGO_HOME=/usr/local/cargo \
    PATH=/usr/local/cargo/bin:$PATH
RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs \
    | sh -s -- -y --no-modify-path --profile minimal --default-toolchain none
WORKDIR /src
# The toolchain rust-toolchain.toml pins, with its wasm32 target, in a layer of its own so a source
# change does not download it again.
COPY rust-toolchain.toml ./
RUN rustup toolchain install
COPY . .
RUN bun install --frozen-lockfile
RUN bun run build:packages
RUN bunx vite build

FROM caddy:2-alpine
COPY deploy/railway/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /src/dist /srv
