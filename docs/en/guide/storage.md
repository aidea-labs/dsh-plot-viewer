# Image Storage and Privacy

The viewer keeps a separate plot history for each DSH session. Open the same session after restarting DSH to see the PNGs that are still on disk.

## Where Images Are Stored

By default, captured plots are stored in:

```text
~/.dsh/plot-viewer/<sessionID>/
```

If the DSH host uses a custom `DSH_HOME`, look under `$DSH_HOME/plot-viewer/<sessionID>/`. The directory contains PNGs for that session. The viewer reads lowercase `.png` files directly inside it.

Downloading a plot saves a copy through DSH or your browser. You can also save a separate copy from your plotting code to a project folder. The plugin has no setting or CLI option for changing its capture directory.

## Clear Old Plots

Hover over a thumbnail in the Plots panel and click its `×`. The thumbnail disappears immediately, and you have five seconds to [undo](viewer.md). The session PNG is typically removed from disk about ten seconds after closing if it has not been restored. Downloaded copies and files saved separately by your plotting script are kept.

To clear several files by hand, first quit DSH, then delete the unwanted PNGs from the session directory. If you delete files while DSH is open, the panel can keep showing images it already loaded. Automatic expiration and disk quotas are not currently available.

## Privacy

Plot files stay on the local machine. The viewer reads them through DSH's local, authenticated interface. Session folders organize plot history by conversation. Access to the files on disk depends on the operating system's file permissions. See [How It Works](../reference/architecture.md) for the access checks.
