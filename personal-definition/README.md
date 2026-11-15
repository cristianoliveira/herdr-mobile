# Personal phone definition

Maintain these customizations on branch `custom/personal-definition`:

- `mods/personal-spaces/`: Spaces with icon-only Search/Add corner menu.
- `mods/personal-agents/`: Working → Needs attention → Done → Idle ordering; pinned agents first.
- `layouts/personal.json`: connects screens to the personal mods.
- `settings.json`: selects the personal layout.

These are runtime definition files, not shipped defaults. No app rebuild is
needed. The connected phone reads them through symlinks under
`~/.config/herdr-mobile/` on its definition machine.

## Editing

Edit files here, then run:

```sh
node "$HOME/.config/herdr-mobile/check.mjs"
```

Keep the phone open and connected to this definition machine. Read `.error`
files under `~/.config/herdr-mobile/` after changes. Keep generated guides,
shipped mods, `installed.json` and runtime error files outside this directory.

## Links

Link each of the six configuration files to its matching path under
`~/.config/herdr-mobile/`: both files in each personal mod, the personal layout,
and settings. Keep the destination `mods/` and `layouts/` directories real so
the app can manage its own files beside these links. Back up any existing
non-symlink files before replacing them.

The current machine is already linked. Links point to this checkout, so keep
this branch checked out while using the customization. Use a dedicated worktree
and relink to it if other branches need to be checked out at the same time.
