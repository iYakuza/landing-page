# CMS data model

The CMS uses GitHub as its storage layer.

## Repositories

- Public: `iYakuza/landing-page`.
- Private: `iYakuza/iyakuza-cms-private`.

## Public content

The public repository contains three canonical collections:

| Collection | File | IDs |
|---|---|---|
| Transmissions | `content/transmissions.json` | `T-0001`, `T-0002`, … |
| Signals | `content/signals.json` | `S-0001`, `S-0002`, … |
| Human Archive | `content/human-archive.json` | `HA-0004`, … |

Published media is stored in `media/transmissions/`, `media/signals/` and `media/human-archive/`. The Human Archive collection includes its editor structures and media manifest.

## Private content

The private repository stores:

- `cms-data/v1/drafts/` — unpublished Transmission drafts.
- `cms-data/v1/media/drafts/` — private draft media.
- `cms-data/v1/human-archive-favorites.json` — owner favourites.
- `cms-data/v1/sequences.json` — next identifier state.

## Publishing transaction

1. Save drafts and draft media to the private repository.
2. On explicit Publish, validate the selected draft and current public repository snapshot.
3. Promote required media into the public `media/` hierarchy.
4. Commit the canonical collection and related editor structure to public `main`.
5. Reconcile the private draft after the public commit succeeds.

Writes use the expected GitHub branch head. If the public snapshot changes during editing, the CMS must stop and ask for reconciliation instead of silently overwriting newer content.

## Security

- Public content and media are public by design.
- Unpublished drafts and draft media stay in the private repository.
- The owner provides a fine-grained GitHub token for the editing session.
- The token is never stored in public files, URLs or commits.


## Public Media Library

- The owner-facing library is available from the Admin Console at `cms/media.html`.
- Its inventory is derived from the current public Git tree under `media/`; the library does not maintain a second copy of media binaries.
- Admin uploads that are not yet associated with a post are stored under `media/library/YYYY/MM/`.
- Editable attachment metadata for these standalone files, and metadata overrides for existing files, is stored in `content/media-library.json`.
- Existing Human Archive and Transmission files remain in their permanent post folders. The library resolves ownership and use from the canonical collections, editor structures and Human Archive media manifest.
- Replacing a file writes the new bytes at the same path so existing URLs and block references remain unchanged. The CMS enforces a 30 MB upload/replacement limit and requires the original extension to be retained.
- Deleting a file creates one Git commit containing the current-tree file deletion and the related collection/structure updates. It removes the matching media block and media manifest entry, including legacy WordPress URLs recorded as aliases. Bulk deletion uses the same transaction. Git history retains the old blob after deletion or replacement; removing historical copies requires a separate repository-history rewrite and is not performed by the Media Library.
- Legacy media dates use the associated post date when the original file-upload timestamp is not available. New standalone uploads store their upload timestamp and GitHub login in the media metadata index.
- The storage banner reports the sum of current media blob sizes. It is not presented as the compressed on-disk size of the full Git repository or as a GitHub account quota.
