# Personal phone definition

Maintain these customizations directly on this fork's `main` branch. The app
reads a definition home on the definition machine; by default it is
`${XDG_CONFIG_HOME:-$HOME/.config}/herdr-mobile`. Set `HERDR_MOBILE_HOME` in
the environment that launches the definition machine's core to select this
checkout's `customizations/` directory instead. See
[development.md](../docs/development.md#definition-home). The earlier bootstrap
`config.json` approach has been replaced; that file is no longer read.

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

The current machine is already linked. Links point to this checkout. Keep
`main` checked out while using the customization; branches without these files
will leave the links broken. Rebase the fork onto upstream periodically and
run the checker again after updating.
