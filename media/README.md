# Media library

Actual image, audio and video files are stored here, separately from the collection JSON. Each collection has its own directory; each record's files are grouped under its permanent ID. The JSON stores relative paths to these files. See [the architecture guide](../docs/CONTENT_ARCHITECTURE.md).


Unattached files added through the owner Media Library are stored under `media/library/YYYY/MM/`. Their title, alternative text, caption, description and upload details are stored in `content/media-library.json`; post-owned media continues to use the permanent-ID folders above.
