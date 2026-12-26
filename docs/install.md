# Install rexy

You'll need [Rex](https://www.superlogical.com/rex), `jq` and at least one signed-in worker CLI.
Use Node 26.15.1 or newer and put `~/.local/bin` on your PATH.

> [!WARNING]
> Install rexy from GitHub only. The npm package named `rexy` is unrelated.

## From GitHub

Keep a clean checkout on `main` for rexy.

```sh
git clone https://github.com/jschll/rexy.git ~/Developer/rexy
cd ~/Developer/rexy
npm ci && npm run install-cli
```

Already using `npm link`? With the Node version you linked under, check `npm ls -g --depth=0`
and run `npm unlink -g rexy` to remove the development link. If your checkout is clean
and tracks `origin/main`, run `git pull --ff-only && npm ci && npm run install-cli` there
instead of cloning again.

## Finish the install

```sh
command -v rexy
rexy install-skill
rexy doctor
rexy workers --check
```

The skill links in `~/.agents/skills` and `~/.claude/skills` follow your install. If you already
have a skill named `rexy`, the command leaves it alone. Start a fresh agent session to load it.

### Claude workers

Since 1.0.1, npm installs the matching Claude Agent SDK automatically. rexy
uses your existing Claude Code CLI and its plan sign-in. Run `rexy doctor`
and `rexy workers --check` before reporting success. For Claude, `check.status`
describes sign-in. Look for `check.ready: true` for the selected transport.

If the SDK is missing or broken, follow the suggested repair and check again.
To use a pane instead, run `rexy config set claude.transport pane`.
Pane workers do not need the SDK.

On Apple Silicon, npm 11.21.3 installs about 368 MiB more than 1.0.0.
That includes a 317 MiB platform binary that rexy does not run. In our
global install tests npm included that binary even with `--omit=optional`.

## More than one machine

rexy starts workers on the machine it runs on. Install it on each host, then run your agent
in a Rex session there, for example `rex -S HOST`. Jobs and settings stay on that host.

## Updating rexy

Let workers finish first. The update replaces files in place, so other rexy commands may
be unavailable during the update. Use this command after a Node upgrade too.
Make sure `node --version` shows 26.15.1 or newer and npm is on your PATH.

```sh
rexy update --only rexy --yes
```

Use `--dry-run` in place of `--yes` to see the plan first. This updates just this machine.
It fast-forwards your Git checkout and rebuilds the launcher. Git updates require a
clean, dedicated clone of `jschll/rexy` on `main` tracking `origin/main`. If the build fails
after Git advances, run `npm ci && npm run install-cli` from that checkout and retry the update.

After updating or reinstalling, run `rexy workers --check` to verify
[Claude readiness](#claude-workers).

Run `rexy doctor` to see which copy you're using and how to fix stale paths.

Start fresh sessions to pick up the new code and skill. Restart any
MCP servers you run. For the
[HTTP service](https://github.com/jschll/rexy/blob/main/docs/http-mcp.md#quick-start-background-service),
the update refreshes paths on disk and leaves the running service alone.

## Uninstalling rexy

If you installed the HTTP service, run `rexy mcp service uninstall` first. Check the links
with `ls -l ~/.agents/skills/rexy ~/.claude/skills/rexy`. Use `unlink` on each symlink
that points to the copy you're removing. Keep any skills you installed separately.

Remove the generated `~/.local/bin/rexy` launcher. Once you've checked
the checkout for work you want to keep, you can delete the checkout too.
