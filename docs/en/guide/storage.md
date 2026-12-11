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

1. Download any plots you want to keep.
2. Close DSH.
3. Open the plot directory for the session and delete the PNGs you no longer need.
4. Reopen DSH and return to that session.

The viewer has no delete button. If you delete a file while DSH is open, the viewer can continue showing its cached copy. The plugin also has no automatic expiration or disk quota.

## Privacy

Plot files stay on the local machine. The viewer reads them through DSH's local, authenticated interface. Session folders organize plot history by conversation. Access to the files on disk depends on the operating system's file permissions. See [How It Works](../reference/architecture.md) for the access checks.
