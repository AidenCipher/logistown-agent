#!/bin/sh
# Fetches the seven creative toolkits into .skills/ (git-ignored). Run at the start of every production run.
# Pinned to the commits that were reviewed on 14 Dec 2026; bump a hash only after checking the new version.
set -e
cd "$(dirname "$0")/.." && mkdir -p .skills && cd .skills
get() { # name repo commit
  if [ "$(git -C "$1" rev-parse HEAD 2>/dev/null)" != "$3" ]; then
    rm -rf "$1" && mkdir "$1" && git -C "$1" init -q && git -C "$1" remote add origin "https://github.com/$2"
    git -C "$1" fetch -q --depth 1 origin "$3" && git -C "$1" checkout -q FETCH_HEAD
  fi
  echo "ok  $1  ($2 @ $(echo $3 | cut -c1-7))"
}
get lemo-opuscar lemomo-ai/lemo-opuscar 439b98af08b04400f8fd8a8dd19cd773c0c96532
get video-shotcraft Vincentwei1021/video-shotcraft a05b9b1bd88404db8608b97ee55fb20e5b506db2
get blender-mcp ahujasid/blender-mcp 7bb410676253997ff174edc08a460f7e49baeeea
get manim ManimCommunity/manim 637c86fd63af247eee6adde55fb9280a8e2ac422
get pixelfx patch-gg/pixelfx 5294518ce7c72e48b6100a744596e0acf57f2826
get librosa librosa/librosa 684ed31e256f7584154687fbb03f40cd1ae7a996
get react-three-rapier pmndrs/react-three-rapier ae5c3fede5ca489fd7eaa8271e9d9c5eabc88e98
