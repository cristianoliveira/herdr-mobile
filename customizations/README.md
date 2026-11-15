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

## Link the definition home

Link the whole definition home to this directory. Back up any existing
`~/.config/herdr-mobile` folder before linking; do not overwrite it.
From the repository root, with the destination absent:

```sh
ln -s "$PWD/customizations" "$HOME/.config/herdr-mobile"
```

The current machine uses this single directory link. No environment override
or individual file links are needed. The app follows the link and manages its
shipped files beside the personal files; generated files are Git-ignored.

Keep `main` checked out while using the customization; branches without these
files will leave the link broken. Rebase the fork onto upstream periodically
and run the checker again after updating.
