# Image Storage and Privacy

Understanding where images are written, their lifecycle, and their sharing scope helps avoid mistaking temporary results for permanent files and helps you handle charts containing sensitive information.

## I Want to Clear Old Plots

A new session does **not** automatically start with an empty image history. Sessions currently share the capture directory and image list, and the viewer has no delete or clear button.

To remove old plots from both storage and the panel:

1. Download any images you want to keep;
2. Close the relevant DSH instances;
3. Locate `dsh-plots` using the path guidance below and delete only the PNGs you no longer need;
4. Restart DSH so the host and browser load the image list again.

Deleting files without restarting can leave old Base64 images visible in host and browser memory. If you only want to know why a new session shows old plots, go directly to [Session Sharing Scope](#session-sharing-scope). The remaining sections explain paths, lifecycle, and permissions in detail.

## Where Images Are Stored

The plugin saves captured final PNGs to `dsh-plots` under the operating system's temporary directory:

```text
${OS temporary directory}/dsh-plots/
```

Common cases:

- Linux typically uses `/tmp/dsh-plots/`;
- macOS often uses a user-specific `TMPDIR`, so the path is **not necessarily** `/tmp/dsh-plots/`;
- The exact path is determined by the operating system temporary directory of the DSH host process.

You can view the typical path in the same environment with:

```bash
python3 -c "import os, tempfile; print(os.path.join(tempfile.gettempdir(), 'dsh-plots'))"
```

Matplotlib configuration and cache files use the adjacent `dsh-matplotlib` temporary directory. The viewer's **Download** action uses the desktop or browser download directory, which is not the same as the capture directory above.

!!! warning "Do not rely on internal directories as public configuration"
    Variables such as `DSH_PLOT_DIR` are internal mechanisms between the host and language bridges. The host sets the capture directory; there is currently no user-facing output directory setting and no CLI `--output` option.

## File Formats

The current watcher processes only files at the **top level** of the capture directory with a lowercase `.png` extension:

- Supported: Static PNG;
- Not processed: `.PNG`, JPEG/JPG, SVG, PDF, GIF, WebP, HTML;
- Files in ordinary subdirectories are not processed recursively.

Most adapters generate a temporary file first and publish it as the final PNG only after completion, preventing the directory watcher from reading an image that is still being written. This implementation detail does not mean the viewer supports other formats.

## Lifecycle and History

The current version has none of the following mechanisms:

- Per-session cleanup;
- Automatic expiration;
- Limits on image count or total size;
- Deleting or clearing history within the viewer;
- Synchronizing removal of interface entries after files are deleted.

DSH or the plugin rescans the capture directory when restarted, so old plots may be loaded again. The operating system may also clean the temporary directory during a reboot or routine maintenance. This means temporary images may **remain longer than expected or disappear sooner than expected**.

To retain results long term, download them promptly or have the agent additionally save the image from the plotting code to a project directory that you explicitly manage. A copy in the project directory does not appear in the Viewer automatically merely because it is in the project, but it can serve as a stable deliverable.

## Filename Identity and Replacement

The watcher tracks the complete filename internally, while the host and browser use the basename with the final lowercase `.png` removed as the image ID. During one host process lifetime, the watcher, host service, and browser store ignore an ID they have already accepted. Replacing or overwriting a PNG with the same basename therefore does **not** update the existing Viewer entry, even if the file's contents or modification time changed.

This mainly matters when manually placing files in the capture directory or building a custom publisher. Use a new unique filename for each result. If you intentionally reuse a name, close the relevant DSH instances, clean up the old file and in-memory state, and restart before publishing it again.

## Manual Cleanup Considerations

If you need to free space or remove sensitive results, first download any images you want to keep, close the relevant DSH instances, and then clean the temporary capture directory using the appropriate method for your operating system. Confirm the path before deletion to avoid removing other temporary data by mistake.

Manually deleting files does not immediately clear Base64 images already loaded into memory by the current host process and browser, so the current panel may continue to display old plots. Restart the relevant instances after cleanup to prevent old in-memory state from persisting.

## Session Sharing Scope

All sessions currently share the same capture directory, with no Session ID isolation. Plugin startup and list requests operate on the entire directory, so:

- A new session may see images generated by previous sessions;
- Different sessions in the same DSH environment may see a shared history;
- The viewer should not be treated as a private space containing only results from the current conversation.

Session isolation is listed on the [Roadmap](../project/roadmap.md), but has not yet been implemented.

The directory also has no operating-system-user namespace. On Linux, the typical `/tmp/dsh-plots` path is shared at the machine level; macOS user-specific temporary directories usually reduce this particular exposure. The plugin does not apply additional per-user permission hardening, so confidentiality and writability depend on operating-system permissions, directory ownership, and `umask`.

On shared machines, check the capture directory and file permissions before generating sensitive charts. Do not assume that another OS account cannot read or write the images; ownership or permission conflicts can also prevent capture or cleanup.

## Network and Access Boundaries

Images are retrieved through the DSH same-origin API, not from a separate public image host. The current server checks that:

- The DSH Web Server bind address is `127.0.0.1` or `::1`;
- The request Host matches the host and port of the DSH origin;
- The DSH connection credential check passes.

The plugin source contains no logic that actively uploads images to third-party services, and the frontend requests only the same-origin DSH API. However, API data includes Base64 images, metadata, and local absolute file paths, so it should still be handled as sensitive data.

Reverse proxies, external domain names, or non-loopback bindings may result in 403 responses. You should not expose the service directly to the public internet to bypass these checks.

## Recommendations for Sensitive Charts

1. De-identify data before plotting whenever possible, and avoid plotting unnecessary personal information or secrets.
2. Assume by default that sessions in the same DSH environment may see the shared image history.
3. Check screenshots, logs, and Issues for sensitive information in both images and local paths.
4. When finished, promptly download the results you need and clean up temporary files and in-memory state as described above.
5. Watch memory usage when there are many or very large images: both the host and browser currently retain Base64 data.
