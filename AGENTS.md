# Project implementation rules

- Use `CarPhotoViewer` for interactive car photo dialogs; keep playback and pointer state inside the mounted gallery so closing it stops playback and preserves existing vehicle inquiry behavior.
- Memoize vehicle image arrays before preloading them to avoid repeated preload work on gallery state changes.