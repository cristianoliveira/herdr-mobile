---
id: TASK-0001
title: Restore Activity with project pins
status: doing
depends_on: []
priority: normal
tags: [mobile, activity]
---

# Restore Activity with project pins

## Problem
Herdr Alpha 0.2.0-alpha.2 no longer has the Activity screen from alpha.1. Agents can pin a terminal, but there is no newest-first view across machines and no way to keep a whole project at the top.

## Plan

1. Add an Activity tab to the fork's personal layout. Keep Spaces and Agents as they are. Use the old `v0.2.0-alpha.1:src/activity.ts` as a reference for timestamps and statuses, not as a drop-in port.
2. Show one row per session with its latest reported update, newest first. Show the status, project, machine, and time. Use the status time when available and the start time as a fallback. If ended sessions are included, use their finish time. Tap a row to open its terminal.
3. Add a labeled Pin/Unpin project action and save pins on the phone. Show pinned projects' activity above the rest, newest first within each section. Pinning never moves or stops a session.

## Acceptance criteria

- [ ] Activity from connected machines appears in one tab and is sorted by update time, not by status or by connection order.
- [ ] An older update from a pinned project appears above a newer unpinned one. Unpinning restores the normal order.
- [ ] Pins survive an app restart, a project rename, and a reconnect. Projects with the same name on different machines do not share a pin.
- [ ] On the Samsung, open Activity, pin a project, open a terminal from the feed, and relaunch to verify the pin is still there.

## Open decision

Confirm whether a project is one Herdr Space or a Git repository and all its worktrees. Start with one Space unless repo-wide pins are what is needed. Use a stable machine and space ID, not the display name.

Filters, read/dismiss with Undo, and a full event history are follow-ups.
