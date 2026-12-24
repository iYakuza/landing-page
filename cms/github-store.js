(() => {
  'use strict';

  const github = () => {
    if (!window.VHAGitHub) throw new Error('The GitHub storage client has not loaded.');
    return window.VHAGitHub;
  };
  const CONFIG = Object.freeze({
    archivePath: 'content/human-archive.json',
    transmissionsPath: 'content/transmissions.json',
    privateRoot: 'cms-data/v1',
    maxMediaBytes: 30 * 1024 * 1024
  });
  const id = value => {
    const clean = String(value || '').trim();
    if (!/^[a-zA-Z0-9_-]{1,100}$/.test(clean)) throw new Error('Invalid CMS record identifier.');
    return clean;
  };
  const json = value => JSON.stringify(value, null, 2) + '\n';

  // Convert a media URL used by the static site into its repository-relative path.
  // Only same-site media paths are accepted; arbitrary external URLs are never
  // added to the public media allowlist.
  function publicMediaPath(value) {
    const raw = String(value || '').trim();
    if (!raw || /^(?:blob:|data:|javascript:)/i.test(raw)) return '';
    let url;
    try { url = new URL(raw, 'https://local.invalid/landing-page/'); }
    catch { return ''; }
    if (url.origin !== 'https://local.invalid' && url.hostname.toLowerCase() !== 'iyakuza.github.io') return '';
    let path;
    try { path = decodeURIComponent(url.pathname); }
    catch { return ''; }
    path = path.replace(/^\/(?:landing-page|landing-page-preview)\//, '');
    if (!path.startsWith('media/')) return '';
    const parts = path.split('/');
    if (parts.some(part => !part || part === '.' || part === '..') || path.includes('\\') || path.includes('\u0000')) return '';
    return path;
  }

  function mediaTypeForPath(path, hint = '') {
    if (['image', 'audio', 'video'].includes(hint)) return hint;
    const extension = String(path || '').split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'svg'].includes(extension)) return 'image';
    if (['mp3', 'm4a', 'm4b', 'aac', 'wav', 'ogg', 'oga', 'opus', 'flac', 'weba'].includes(extension)) return 'audio';
    if (['mp4', 'm4v', 'webm', 'mov', 'ogv'].includes(extension)) return 'video';
    return '';
  }

  function mimeTypeForPath(path, type = '') {
    const extension = String(path || '').split('.').pop().toLowerCase();
    const types = {
      jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
      gif: 'image/gif', avif: 'image/avif', svg: 'image/svg+xml',
      mp3: 'audio/mpeg', m4a: 'audio/mp4', m4b: 'audio/mp4', aac: 'audio/aac',
      wav: 'audio/wav', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg',
      flac: 'audio/flac', weba: 'audio/webm',
      mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', ogv: 'video/ogg'
    };
    return types[extension] || (type ? type + '/unknown' : 'application/octet-stream');
  }

  // Read image/audio/video references from persisted block HTML. The publisher
  // uses this to put block-only assets into media_items, which is the manifest
  // consumed by the public Transmissions renderer.
  function getPublicMediaReferencesFromHtml(html) {
    const references = new Map();
    const tags = String(html || '').match(/<(?:img|audio|video|source)\b[^>]*>/gi) || [];
    for (const tag of tags) {
      const tagName = (tag.match(/^<([a-z]+)/i) || [])[1]?.toLowerCase() || '';
      const attribute = tag.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const raw = attribute && (attribute[1] ?? attribute[2] ?? attribute[3]);
      const path = publicMediaPath(raw);
      if (!path) continue;
      const hint = tagName === 'img' ? 'image' : tagName === 'audio' ? 'audio' : tagName === 'video' ? 'video' : '';
      const type = mediaTypeForPath(path, hint);
      if (type && !references.has(path)) references.set(path, type);
    }
    return [...references].map(([path, type]) => ({ path, type }));
  }
  function buildPublishedMediaItems(existingItems, htmlDocuments, availablePaths) {
    const mediaByPath = new Map();
    const preservedMedia = [];
    (Array.isArray(existingItems) ? existingItems : []).forEach(item => {
      const path = [item?.path, item?.src, item?.url].map(publicMediaPath).find(Boolean) || '';
      if (!path) {
        preservedMedia.push(item);
        return;
      }
      if (!availablePaths.has(path)) {
        // Keep intentionally pending legacy references in the canonical data;
        // they must not be advertised as available until their bytes are recovered.
        if (!mediaByPath.has(path)) mediaByPath.set(path, item);
        return;
      }
      const type = mediaTypeForPath(path, item.type || '');
      mediaByPath.set(path, {
        ...item,
        name: item.name || item.title || path.split('/').pop(),
        type: type || item.type || 'file',
        mime_type: item.mime_type || mimeTypeForPath(path, type),
        path,
        src: path,
        url: path,
        storage: 'github-public',
        status: 'available'
      });
    });
    for (const html of (Array.isArray(htmlDocuments) ? htmlDocuments : [])) {
      for (const reference of getPublicMediaReferencesFromHtml(html)) {
        if (!availablePaths.has(reference.path) || mediaByPath.has(reference.path)) continue;
        const name = reference.path.split('/').pop();
        mediaByPath.set(reference.path, {
          name,
          type: reference.type,
          mime_type: mimeTypeForPath(reference.path, reference.type),
          path: reference.path,
          src: reference.path,
          url: reference.path,
          storage: 'github-public',
          status: 'available'
        });
      }
    }
    return [...mediaByPath.values(), ...preservedMedia];
  }

  function normalizePublicationValue(value) {
    if (Array.isArray(value)) return value.map(normalizePublicationValue);
    if (value && typeof value === 'object') {
      return Object.keys(value).sort().reduce((result, key) => {
        result[key] = normalizePublicationValue(value[key]);
        return result;
      }, {});
    }
    if (typeof value === 'string') {
      return value
        .replace(/https:\/\/iyakuza\.github\.io\/(?:landing-page(?:-preview)?\/)?/gi, '')
        .replace(/\/(?:landing-page|landing-page-preview)\//g, '/')
        .replace(/(^|["'(])\/media\//g, '$1media/');
    }
    return value;
  }

  function comparableMediaManifest(items) {
    return (Array.isArray(items) ? items : []).map(item => {
      const copy = { ...(item || {}) };
      // Manifest IDs are display/index metadata; a rebuild may add them without
      // changing the actual asset. Compare the stable asset contract instead.
      delete copy.id;
      return normalizePublicationValue(copy);
    }).sort((a, b) => String(a.path || a.src || a.url || '').localeCompare(String(b.path || b.src || b.url || '')));
  }

  function isPublicationUnchanged(post, existingPost, structure, existingStructure) {
    if (!existingPost || !existingStructure) return false;
    const snapshot = value => {
      const copy = { ...(value || {}) };
      delete copy.updated_at;
      return normalizePublicationValue(copy);
    };
    const nextPost = snapshot(post), currentPost = snapshot(existingPost);
    nextPost.media_items = comparableMediaManifest(post?.media_items);
    currentPost.media_items = comparableMediaManifest(existingPost?.media_items);
    return JSON.stringify(nextPost) === JSON.stringify(currentPost) &&
      JSON.stringify(snapshot(structure)) === JSON.stringify(snapshot(existingStructure));
  }

  function snapshotStructureMetadata(structure) {
    if (!structure || typeof structure !== 'object') return {};
    const {
      transmission_body, prompt_style, lyrics_style, output_text,
      output_media, blocks, updated_at,
      ...metadata
    } = structure;
    return metadata;
  }

  function buildPublishedStructure(draft, existingStructure, updatedAt = new Date().toISOString()) {
    const original = draft?.source === 'existing'
      ? (existingStructure || draft.original_structure || {})
      : {};
    return {
      ...original,
      record_id: Number(draft.record_id),
      transmission_body: draft.content.transmission_body || '',
      prompt_style: draft.content.prompt_style || '',
      lyrics_style: draft.content.lyrics_style || '',
      output_text: draft.content.output_text || '',
      output_media: draft.content.output_media || { image: [], audio: [], video: [] },
      blocks: Array.isArray(draft.content.blocks) ? [...draft.content.blocks] : [],
      updated_at: updatedAt
    };
  }

  function snapshotPostMetadata(post) {
    if (!post || typeof post !== 'object') return {};
    const {
      content_html, media_items, media_url, media_path, media_type,
      ...metadata
    } = post;
    return metadata;
  }

  function buildPublishedPost(draft, existingPost, publishedAt = new Date().toISOString()) {
    const original = draft?.source === 'existing'
      ? (existingPost || draft.original_post || {})
      : {};
    return {
      ...original,
      id: draft.post_id,
      slug: String(draft.metadata.slug || '').trim().toLowerCase(),
      title: draft.metadata.title,
      status: 'published',
      excerpt: draft.metadata.excerpt || '',
      category: draft.metadata.category,
      created_at: original.created_at || draft.created_at || publishedAt,
      updated_at: publishedAt,
      published_at: original.published_at || draft.published_at || publishedAt,
      media_width: draft.metadata.media_width || original.media_width || 100,
      publish_to_legacy: Boolean(draft.metadata.publish_to_legacy ?? original.publish_to_legacy),
      content_html: draft.content.transmission_body || '',
      media_items: Array.isArray(draft.content.media_items) ? [...draft.content.media_items] : [],
      archive_record_id: Number(draft.record_id),
      human_archive_id: original.human_archive_id || 'HA-' + String(draft.record_id)
    };
  }

  const privatePath = suffix => CONFIG.privateRoot + '/' + suffix;
  const readJson = async (repo, path, fallback, options = {}) => {
    const file = await github().readJson(repo, path, options);
    return file ? { ...file, value: file.data } : { sha: null, value: fallback };
  };
  const write = async (repo, changes, message, expectedHeadSha) => {
    return github().commitFiles(repo, changes, { message, expectedHeadSha });
  };
  const currentHead = repo => github().getBranchHead(repo);

  async function getPublicCollections() {
    const commitSha = await currentHead('public');
    const [archive, transmissions] = await Promise.all([
      readJson('public', CONFIG.archivePath, null, { atCommit: commitSha }),
      readJson('public', CONFIG.transmissionsPath, null, { atCommit: commitSha })
    ]);
    if (!archive.value || !Array.isArray(archive.value.records || archive.value.items || archive.value)) {
      throw new Error('The canonical Human Archive collection is missing or has an unexpected structure.');
    }
    if (!Array.isArray(transmissions.value.records)) throw new Error('The canonical Transmissions collection has an unexpected structure.');
    return { archive, transmissions, commitSha };
  }

  async function savePublicJson(path, value, expectedHeadSha, message) {
    const head = await currentHead('public');
    const file = await github().readFile('public', path, { atCommit: head });
    if (!file) throw new Error('The public content file does not exist: ' + path);
    if (expectedHeadSha && head !== expectedHeadSha) throw new Error('The public repository changed. Reload before saving.');
    return write('public', [{ path, content: json(value) }], message || 'Update public CMS content', head);
  }

  async function listDrafts(atCommit) {
    const commitSha = atCommit || await currentHead('private');
    if (!commitSha) return [];
    const files = (await github().listFiles('private', privatePath('drafts/transmissions'), { atCommit: commitSha }))
      .filter(item => item.path.endsWith('.json'));
    if (!files.length) return [];
    const records = await github().readJsonFiles('private', files.map(file => file.path), { atCommit: commitSha });
    const drafts = files.map(file => {
      const record = records.get(file.path);
      return record ? { ...record, _path: file.path, _sha: file.sha, _repoCommitSha: commitSha } : null;
    });
    return drafts.filter(Boolean).sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')));
  }

  async function getDraft(draftId) {
    const path = privatePath('drafts/transmissions/' + id(draftId) + '.json');
    const commitSha = await currentHead('private');
    if (!commitSha) return null;
    const file = await github().readJson('private', path, { atCommit: commitSha });
    return file ? { ...file.data, _path: path, _sha: file.sha, _repoCommitSha: commitSha } : null;
  }

  async function saveDraft(draft, expectedHeadSha) {
    if (!draft || typeof draft !== 'object') throw new Error('A draft object is required.');
    const draftId = id(draft.draft_id || draft.id);
    const path = privatePath('drafts/transmissions/' + draftId + '.json');
    const head = await currentHead('private') || await github().initializePrivateRepository();
    if (expectedHeadSha && head !== expectedHeadSha) throw new Error('The private CMS repository changed. Reload before saving.');
    const { _path, _sha, _repoCommitSha, commitSha, ...draftData } = draft;
    const value = { ...draftData, draft_id: draftId, revision: Number(draft.revision || 0) + 1, updated_at: new Date().toISOString() };
    const result = await write('private', [{ path, content: json(value) }], 'Save Transmission draft ' + draftId, head);
    return { draft: value, commitSha: result.commitSha };
  }

  async function deleteDraft(draftId, expectedHeadSha) {
    const key = id(draftId);
    const path = privatePath('drafts/transmissions/' + key + '.json');
    const head = await currentHead('private');
    const file = await github().readFile('private', path, { atCommit: head });
    if (!file) return { deleted: false };
    if (expectedHeadSha && head !== expectedHeadSha) throw new Error('The private CMS repository changed. Reload before deleting.');
    const media = await github().listFiles('private', privatePath('media/drafts/' + key));
    const changes = [{ path, delete: true }, ...media.map(item => ({ path: item.path, delete: true }))];
    const result = await write('private', changes, 'Delete Transmission draft and private media ' + key, head);
    return { deleted: true, removedMediaCount: media.length, commitSha: result.commitSha };
  }

  async function savePrivateMedia(draftId, files) {
    const key = id(draftId);
    const changes = [];
    for (const file of files || []) {
      if (!(file instanceof Blob)) throw new Error('A media upload must be a browser File or Blob.');
      if (file.size > CONFIG.maxMediaBytes) throw new Error(file.name + ' exceeds the 30 MB upload limit.');
      const name = String(file.name || 'media').normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(-110) || 'media';
      const suffix = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
      changes.push({ path: privatePath('media/drafts/' + key + '/' + suffix + '-' + name), content: file });
    }
    if (!changes.length) return [];
    const head = await currentHead('private') || await github().initializePrivateRepository();
    const result = await write('private', changes, 'Upload private draft media ' + key, head);
    return changes.map(change => ({ path: change.path, commitSha: result.commitSha }));
  }

  async function getFavorites() {
    const file = await readJson('private', privatePath('human-archive-favorites.json'), []);
    if (Array.isArray(file.value)) return file.value.map(item => String(item.record_id));
    return Array.isArray(file.value.record_ids) ? file.value.record_ids.map(String) : [];
  }

  async function setFavorite(recordId, isFavorite) {
    const record = id(recordId);
    const head = await currentHead('private') || await github().initializePrivateRepository();
    const file = await readJson('private', privatePath('human-archive-favorites.json'), [], { atCommit: head });
    const entries = new Map((Array.isArray(file.value) ? file.value : []).map(item => [String(item.record_id), item]));
    if (isFavorite) { if (!entries.has(record)) entries.set(record, { record_id: Number(record), created_at: new Date().toISOString() }); }
    else entries.delete(record);
    const value = [...entries.values()].sort((a, b) => Number(a.record_id) - Number(b.record_id));
    const result = await write('private', [{ path: privatePath('human-archive-favorites.json'), content: json(value) }], 'Update Human Archive favourites', head);
    return { record_ids: value.map(item => String(item.record_id)), commitSha: result.commitSha };
  }

  async function getSequences() {
    const file = await readJson('private', privatePath('sequences.json'), null);
    return file.value;
  }

  async function seedSequences(transmissionNumber, archiveRecordId) {
    const post = Number(transmissionNumber), record = Number(archiveRecordId);
    if (!Number.isSafeInteger(post) || post < 0 || !Number.isSafeInteger(record) || record < 1) throw new Error('Sequence seeds must be verified non-negative/positive integers.');
    const path = privatePath('sequences.json');
    const head = await currentHead('private') || await github().initializePrivateRepository();
    if (await github().readFile('private', path, { atCommit: head })) throw new Error('The CMS sequences have already been initialized.');
    const value = { transmission_number: post, archive_record_id: record, initialized_at: new Date().toISOString() };
    const result = await write('private', [{ path, content: json(value) }], 'Initialize verified CMS identifier sequences', head);
    return { ...value, commitSha: result.commitSha };
  }

  async function reserveSequence(expectedHeadSha) {
    const head = await currentHead('private') || await github().initializePrivateRepository();
    const file = await readJson('private', privatePath('sequences.json'), null, { atCommit: head });
    if (!file?.data) throw new Error('CMS identifier sequences have not been initialized from the verified content export.');
    if (!Number.isSafeInteger(Number(file.data.transmission_number)) || !Number.isSafeInteger(Number(file.data.archive_record_id))) throw new Error('The CMS identifier sequence file is invalid. Reconcile it before creating records.');
    if (expectedHeadSha && head !== expectedHeadSha) throw new Error('The private CMS sequence changed. Reload before creating a record.');
    const next = {
      transmission_number: Number(file.data.transmission_number) + 1,
      archive_record_id: Number(file.data.archive_record_id) + 1,
      updated_at: new Date().toISOString()
    };
    const result = await write('private', [{ path: privatePath('sequences.json'), content: json(next) }], 'Reserve CMS record identifiers', head);
    return { ...next, post_id: 'T-' + String(next.transmission_number).padStart(4, '0'), commitSha: result.commitSha };
  }


  async function uploadPublicMedia(recordId, files, folder = 'blocks', _expectedHeadSha) {
    const record = Number(recordId);
    if (!Number.isSafeInteger(record) || record < 1) throw new Error('A valid Human Archive record ID is required.');
    const selected = [...(files || [])];
    if (selected.length === 1 && selected[0] instanceof Blob && selected[0].size > CONFIG.maxMediaBytes) {
      const file = selected[0];
      if (!String(file.type || '').toLowerCase().startsWith('video/')) {
        throw new Error('Files larger than 30 MB are currently supported only for video uploads.');
      }
      if (typeof github().uploadReleaseAsset !== 'function') {
        throw new Error('Large video upload support is not available in this CMS version. Refresh the page and try again.');
      }
      const uploaded = await github().uploadReleaseAsset(file);
      return [{
        path: '',
        url: uploaded.url,
        name: uploaded.name,
        mime_type: uploaded.mime_type,
        size: uploaded.size,
        storage: uploaded.storage,
        assetId: uploaded.assetId
      }];
    }
    const safeFolder = String(folder || 'blocks').replace(/[^a-z0-9_-]/gi, '').slice(0, 40) || 'blocks';
    const changes = [];
    for (const file of selected) {
      if (!(file instanceof Blob)) throw new Error('A media upload must be a browser File or Blob.');
      if (file.size > CONFIG.maxMediaBytes) throw new Error(file.name + ' exceeds the 30 MB upload limit. Upload large videos one at a time.');
      const name = String(file.name || 'media').normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(-110) || 'media';
      const suffix = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
      changes.push({ path: 'media/human-archive/HA-' + String(record).padStart(4, '0') + '/' + safeFolder + '/' + suffix + '-' + name, content: file });
    }
    if (!changes.length) return [];
    let result = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const head = await currentHead('public');
      try {
        result = await write('public', changes, 'Upload Human Archive media HA-' + record, head);
        break;
      } catch (error) {
        if ((error?.code !== 'EDIT_CONFLICT' && error?.status !== 409) || attempt === 2) throw error;
      }
    }
    if (!result) throw new Error('The media upload could not be committed. Please try again.');
    return changes.map((change, index) => ({
      path: change.path, url: '/landing-page/' + change.path, name: change.path.split('/').pop(),
      mime_type: files[index].type || 'application/octet-stream', storage: 'github-public', commitSha: result.commitSha
    }));
  }

  async function deletePublicMedia(recordId, paths, _expectedHeadSha) {
    const record = Number(recordId);
    const prefix = 'media/human-archive/HA-' + String(record).padStart(4, '0') + '/';
    const safe = [...new Set((paths || []).filter(path => typeof path === 'string' && path.startsWith(prefix)))];
    if (!safe.length) return { deleted: 0 };
    // Recheck the target paths against the latest tree on every attempt. This
    // keeps cleanup safe while allowing unrelated changelog commits to proceed.
    for (let attempt = 0; attempt < 3; attempt++) {
      const head = await currentHead('public');
      const existing = await github().listFiles('public', prefix, { atCommit: head });
      const allowed = new Set(existing.map(item => item.path));
      const changes = safe.filter(path => allowed.has(path)).map(path => ({ path, delete: true }));
      if (!changes.length) return { deleted: 0 };
      try {
        const result = await write('public', changes, 'Remove unused Human Archive media HA-' + record, head);
        return { deleted: changes.length, commitSha: result.commitSha };
      } catch (error) {
        if ((error?.code !== 'EDIT_CONFLICT' && error?.status !== 409) || attempt === 2) throw error;
      }
    }
    return { deleted: 0 };
  }

  async function savePrivateOverride(recordId, override) {
    const key = id(recordId);
    const head = await currentHead('private') || await github().initializePrivateRepository();
    const result = await write('private', [{ path: privatePath('private-overrides/' + key + '.json'), content: json({ record_id: key, ...override, updated_at: new Date().toISOString() }) }], 'Save private archive override ' + key, head);
    return result;
  }

  async function getPrivateOverride(recordId) {
    const file = await github().readJson('private', privatePath('private-overrides/' + id(recordId) + '.json'));
    return file?.data || null;
  }


  async function createDraft(metadata = {}, source = 'new') {
    // Read the sequence and use one compare-and-swap commit for both the
    // identifier reservation and initial draft. The former two-commit flow
    // made opening the editor wait on a second full Git data API transaction.
    const head = await currentHead('private') || await github().initializePrivateRepository();
    const sequence = await readJson('private', privatePath('sequences.json'), null, { atCommit: head });
    if (!sequence?.data) throw new Error('CMS identifier sequences have not been initialized from the verified content export.');
    if (!Number.isSafeInteger(Number(sequence.data.transmission_number)) || !Number.isSafeInteger(Number(sequence.data.archive_record_id))) {
      throw new Error('The CMS identifier sequence file is invalid. Reconcile it before creating records.');
    }
    const reserved = {
      transmission_number: Number(sequence.data.transmission_number) + 1,
      archive_record_id: Number(sequence.data.archive_record_id) + 1,
      updated_at: new Date().toISOString()
    };
    const draftId = crypto.randomUUID ? crypto.randomUUID() : 'draft-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    const now = new Date().toISOString();
    // New drafts do not depend on the public repository version, so avoid an
    // unrelated public-branch request during the editor's critical open path.
    const publicHead = source === 'new' ? null : await currentHead('public');
    const draft = {
      schema_version: 1, draft_id: draftId, kind: 'transmission',
      record_id: reserved.archive_record_id,
      post_id: 'T-' + String(reserved.transmission_number).padStart(4, '0'),
      source, status: 'draft', created_at: now, updated_at: now, revision: 1,
      base_public_commit: source === 'new' ? null : publicHead,
      metadata: { title: '', slug: '', category: '', excerpt: '', media_width: 100, ...metadata },
      content: { transmission_body: '', prompt_style: '', lyrics_style: '', output_text: '',
        output_media: { image: [], audio: [], video: [] }, blocks: [], media_items: [] }
    };
    const draftPath = privatePath('drafts/transmissions/' + draftId + '.json');
    const savedDraft = { ...draft, revision: Number(draft.revision || 0) + 1, updated_at: new Date().toISOString() };
    const result = await write('private', [
      { path: privatePath('sequences.json'), content: json(reserved) },
      { path: draftPath, content: json(savedDraft) }
    ], 'Create Transmission draft and reserve identifiers ' + draftId, head);
    return { ...savedDraft, _repoCommitSha: result.commitSha, commitSha: result.commitSha };
  }

  async function uploadDraftMedia(draftId, files, folder = 'attachments', expectedHeadSha) {
    const key = id(draftId);
    const safeFolder = String(folder || 'attachments').replace(/[^a-z0-9_-]/gi, '').slice(0, 40) || 'attachments';
    const changes = [];
    for (const file of files || []) {
      if (!(file instanceof Blob)) throw new Error('A media upload must be a browser File or Blob.');
      if (file.size > CONFIG.maxMediaBytes) throw new Error(file.name + ' exceeds the 30 MB upload limit.');
      const name = String(file.name || 'media').normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(-110) || 'media';
      const suffix = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
      changes.push({ path: privatePath('media/drafts/' + key + '/' + safeFolder + '/' + suffix + '-' + name), content: file });
    }
    if (!changes.length) return [];
    const head = await currentHead('private') || await github().initializePrivateRepository();
    if (expectedHeadSha && expectedHeadSha !== head) throw new Error('The private CMS repository changed. Reload before uploading media.');
    const result = await write('private', changes, 'Upload private Transmission draft media ' + key, head);
    return changes.map(change => ({ path: change.path, name: change.path.split('/').pop(), commitSha: result.commitSha }));
  }

  async function readPrivateMedia(path) {
    const safe = String(path || '');
    if (!safe.startsWith(privatePath('media/drafts/'))) throw new Error('The requested path is not private draft media.');
    const file = await github().readFile('private', safe);
    if (!file) throw new Error('The private draft media file could not be found.');
    return new Blob([file.bytes]);
  }



  async function deleteDraftMedia(draftId, paths, expectedHeadSha) {
    const key = id(draftId);
    const prefix = privatePath('media/drafts/' + key + '/');
    const safe = [...new Set((paths || []).filter(path => typeof path === 'string' && path.startsWith(prefix)))];
    if (!safe.length) return { deleted: 0 };
    const head = await currentHead('private');
    if (expectedHeadSha && head !== expectedHeadSha) throw new Error('The private CMS repository changed. Reload before cleaning up media.');
    const existing = await github().listFiles('private', prefix, { atCommit: head });
    const allowed = new Set(existing.map(item => item.path));
    const changes = safe.filter(path => allowed.has(path)).map(path => ({ path, delete: true }));
    if (!changes.length) return { deleted: 0 };
    const result = await write('private', changes, 'Remove unused private Transmission draft media ' + key, head);
    return { deleted: changes.length, commitSha: result.commitSha };
  }

  async function getDraftMediaFiles(draftId, atCommit) {
    const key = id(draftId);
    // Callers that have already loaded the draft list can pin media reads to
    // that exact private-repository snapshot and avoid another branch-head API call.
    const commitSha = atCommit || await currentHead('private');
    if (!commitSha) return [];
    const prefix = privatePath('media/drafts/' + key);
    const files = await github().listFiles('private', prefix, { atCommit: commitSha });
    const mimeFor = name => {
      const ext = String(name).split('.').pop().toLowerCase();
      return ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', mp4: 'video/mp4', webm: 'video/webm' })[ext] || 'application/octet-stream';
    };
    // GitHub blob reads are independent once the tree/commit is pinned.
    // Fetch them concurrently so multi-file drafts do not add serial latency.
    const result = await Promise.all(files.map(async item => {
      const file = await github().readFile('private', item.path, { atCommit: commitSha });
      if (!file) return null;
      const name = item.path.split('/').pop();
      const mime_type = mimeFor(name);
      const blob = new Blob([file.bytes], { type: mime_type });
      return { path: item.path, name, mime_type, type: mime_type.split('/')[0], url: URL.createObjectURL(blob) };
    }));
    return result.filter(Boolean);
  }

  async function getPublicStructure(recordId) {
    const { archive } = await getPublicCollections();
    return (archive.value.editor_structures || []).find(item => String(item.record_id) === String(recordId)) || null;
  }

  async function savePublicStructure(recordId, structure, _expectedHeadSha, expectedStructureUpdatedAt) {
    // Compare the version of this chamber, not the entire repository. The
    // visitor-changelog workflow makes unrelated commits to main after media
    // uploads; those must not block a save to an unchanged chamber.
    for (let attempt = 0; attempt < 3; attempt++) {
      const head = await currentHead('public');
      const archive = await readJson('public', CONFIG.archivePath, null, { atCommit: head });
      if (!archive?.data?.editor_structures) throw new Error('The canonical Human Archive collection could not be read.');
      const structures = Array.isArray(archive.data.editor_structures) ? [...archive.data.editor_structures] : [];
      const index = structures.findIndex(item => String(item.record_id) === String(recordId));
      const currentStructure = index >= 0 ? structures[index] : null;
      if (expectedStructureUpdatedAt !== undefined &&
          String(currentStructure?.updated_at || '') !== String(expectedStructureUpdatedAt || '')) {
        const conflict = new Error('This chamber was changed in another session. Reload the chamber before saving.');
        conflict.status = 409;
        conflict.code = 'EDIT_CONFLICT';
        throw conflict;
      }
      const value = { ...structure, record_id: Number(recordId), updated_at: new Date().toISOString() };
      if (index >= 0) structures[index] = value; else structures.push(value);
      archive.data.editor_structures = structures;
      try {
        return await write('public', [{ path: CONFIG.archivePath, content: json(archive.data) }], 'Save Human Archive editor structure ' + recordId, head);
      } catch (error) {
        // A bot or another editor may commit between reading and writing. Read
        // the latest archive and retry, still checking this chamber's version.
        if ((error?.code !== 'EDIT_CONFLICT' && error?.status !== 409) || attempt === 2) throw error;
      }
    }
    throw new Error('The chamber could not be saved after repeated repository updates. Please try again.');
  }

  async function publishDraft(draftId, options = {}) {
    const draft = await getDraft(draftId);
    if (!draft) throw new Error('The private draft no longer exists.');
    if (draft.kind !== 'transmission' || !draft.metadata || !draft.content) throw new Error('The private draft has an unsupported structure.');
    const publicHead = await currentHead('public');
    const [transmissions, archive] = await Promise.all([
      readJson('public', CONFIG.transmissionsPath, null, { atCommit: publicHead }),
      readJson('public', CONFIG.archivePath, null, { atCommit: publicHead })
    ]);
    if (!transmissions?.data?.records || !archive?.data?.editor_structures) throw new Error('The canonical public collections are incomplete.');
    transmissions.value = transmissions.data; archive.value = archive.data;
    const expectedPublicHead = options.expectedPublicHead || (draft.source === 'existing' ? draft.base_public_commit : null);
    if (expectedPublicHead && publicHead !== expectedPublicHead) {
      // A draft is tied to the public version of its own Transmission, not to
      // every unrelated commit in the public repository. Compare the target
      // post and its Human Archive structure at the draft's base commit with
      // the latest versions. This safely permits unrelated public updates while
      // still rejecting a concurrent edit to this exact Transmission.
      const [baseTransmissions, baseArchive] = await Promise.all([
        readJson('public', CONFIG.transmissionsPath, null, { atCommit: expectedPublicHead }),
        readJson('public', CONFIG.archivePath, null, { atCommit: expectedPublicHead })
      ]);
      if (!baseTransmissions?.data?.records || !baseArchive?.data?.editor_structures) {
        throw new Error('The original public Transmission version could not be verified. Reload and reconcile before publishing.');
      }
      const basePost = baseTransmissions.data.records.find(item => item.id === draft.post_id) || null;
      const currentPost = transmissions.value.records.find(item => item.id === draft.post_id) || null;
      const baseStructure = baseArchive.data.editor_structures.find(item => String(item.record_id) === String(draft.record_id)) || null;
      const currentStructure = archive.value.editor_structures.find(item => String(item.record_id) === String(draft.record_id)) || null;
      if (JSON.stringify(basePost) !== JSON.stringify(currentPost) ||
          JSON.stringify(baseStructure) !== JSON.stringify(currentStructure)) {
        throw new Error('The public Transmission changed after this draft was opened. Reload and reconcile before publishing.');
      }
    }
    const slug = String(draft.metadata.slug || '').trim().toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('The Transmission slug is invalid.');
    if (!String(draft.metadata.title || '').trim() || String(draft.metadata.title).length > 180) throw new Error('The Transmission title is invalid.');
    if (!String(draft.metadata.category || '').trim()) throw new Error('Choose a Transmission movement before publishing.');
    const duplicateSlug = transmissions.value.records.find(item => item.slug === slug && item.id !== draft.post_id);
    if (duplicateSlug) throw new Error('That public URL slug is already in use.');
    const pathMap = new Map();
    const existingPost = transmissions.value.records.find(item => item.id === draft.post_id) || null;
    const post = buildPublishedPost(draft, existingPost);
    const mediaChanges = [];
    const privateMediaPrefix = privatePath('media/drafts/' + id(draftId) + '/');
    const promotePath = async sourcePath => {
      if (pathMap.has(sourcePath)) return pathMap.get(sourcePath);
      if (!String(sourcePath || '').startsWith(privateMediaPrefix)) return sourcePath;
      const source = await github().readFile('private', sourcePath, { atCommit: draft._repoCommitSha });
      if (!source) throw new Error('A referenced private media file is missing: ' + sourcePath);
      const fileName = String(sourcePath.split('/').pop() || 'media').replace(/[^a-zA-Z0-9._-]+/g, '-');
      const target = 'media/transmissions/' + draft.post_id + '/' + fileName;
      mediaChanges.push({ path: target, content: source.bytes });
      pathMap.set(sourcePath, target);
      return target;
    };
    const promote = async item => {
      if (!item || !String(item.path || '').startsWith(privateMediaPrefix)) return item;
      const target = await promotePath(item.path);
      const fileName = String(target.split('/').pop() || item.name || 'media');
      return { ...item, name: item.name || fileName, path: target, src: target, url: target, storage: 'github-public', status: 'available' };
    };
    const promoteHtml = async html => {
      const value = String(html || '');
      const matches = [...value.matchAll(/cms-data\/v1\/media\/drafts\/[^\s"'<>)]*/g)].map(match => match[0]);
      for (const sourcePath of new Set(matches)) await promotePath(sourcePath);
      return value.replace(/cms-data\/v1\/media\/drafts\/[^\s"'<>)]*/g, match => pathMap.get(match) || match);
    };
    post.media_items = await Promise.all(post.media_items.map(promote));
    const outputMedia = {};
    for (const kind of ['image', 'audio', 'video']) {
      outputMedia[kind] = await Promise.all((draft.content.output_media?.[kind] || []).map(promote));
    }
    post.content_html = await promoteHtml(post.content_html);
    const blocks = await Promise.all((Array.isArray(draft.content.blocks) ? draft.content.blocks : []).map(async block => ({
      ...block,
      html: await promoteHtml(block.html || '')
    })));

    // Verify local media references against the existing public media tree plus
    // files staged for this publication. Include block-only media in media_items:
    // the public renderer intentionally serves local media only from that list.
    const publicFiles = await github().listFiles('public', 'media', { atCommit: publicHead });
    const availablePaths = new Set(publicFiles.map(item => item.path));
    mediaChanges.forEach(change => availablePaths.add(change.path));
    post.media_items = buildPublishedMediaItems(
      post.media_items,
      [post.content_html, ...blocks.map(block => block.html || '')],
      availablePaths
    );
    post.media_url = post.media_items[0]?.url || '';
    post.media_path = post.media_items[0]?.path || '';
    post.media_type = post.media_items[0]?.type || '';

    const oldIndex = transmissions.value.records.findIndex(item => item.id === draft.post_id);
    if (oldIndex >= 0) transmissions.value.records[oldIndex] = post;
    else transmissions.value.records.push(post);
    const existingStructure = archive.value.editor_structures.find(item => String(item.record_id) === String(draft.record_id)) || null;
    const structure = buildPublishedStructure({
      ...draft,
      content: { ...draft.content, transmission_body: post.content_html, output_media: outputMedia, blocks }
    }, existingStructure);
    const structures = archive.value.editor_structures;
    const structureIndex = structures.findIndex(item => String(item.record_id) === String(draft.record_id));
    if (structureIndex >= 0) structures[structureIndex] = structure; else structures.push(structure);
    if ([post.content_html, JSON.stringify(outputMedia), JSON.stringify(blocks)].some(value => value.includes('cms-data/v1/media/drafts/'))) throw new Error('A private draft media reference could not be promoted safely.');
    const cleanupPrivateDraft = async () => {
      let privateCleanupPending = false;
      try {
        await deleteDraft(draftId, draft._repoCommitSha);
      } catch (cleanupError) {
        const latest = await getDraft(draftId);
        if (!latest) privateCleanupPending = false;
        else if (latest.revision === draft.revision && latest.updated_at === draft.updated_at) {
          try { await deleteDraft(draftId, latest._repoCommitSha); }
          catch (retryError) { privateCleanupPending = true; }
        } else privateCleanupPending = true;
        if (privateCleanupPending) console.warn('Transmission published, but the private draft was retained because it changed during publication.', cleanupError);
      }
      return privateCleanupPending;
    };

    // An unchanged edit should close its private draft without creating a public
    // commit. Canonical URL aliases and regenerated manifest IDs are ignored,
    // while real content, metadata, structure or media changes still publish.
    if (isPublicationUnchanged(post, existingPost, structure, existingStructure)) {
      const privateCleanupPending = await cleanupPrivateDraft();
      return { post: existingPost, commitSha: publicHead, privateCleanupPending, unchanged: true, promotedMediaPaths: [] };
    }

    const changes = [
      { path: CONFIG.transmissionsPath, content: json(transmissions.value) },
      { path: CONFIG.archivePath, content: json(archive.value) },
      ...mediaChanges
    ];
    const result = await write('public', changes, 'Publish Transmission ' + draft.post_id, publicHead);
    const privateCleanupPending = await cleanupPrivateDraft();
    return {
      post, commitSha: result.commitSha, privateCleanupPending, unchanged: false,
      promotedMediaPaths: mediaChanges.map(change => change.path)
    };
  }


  async function createEditDraft(postId) {
    const privateHead = await currentHead('private') || await github().initializePrivateRepository();
    if (privateHead) {
      const existing = (await listDrafts(privateHead)).find(item => item.post_id === postId && item.source === 'existing');
      if (existing) return existing;
    }
    const publicHead = await currentHead('public');
    const [transmissions, archive] = await Promise.all([
      readJson('public', CONFIG.transmissionsPath, null, { atCommit: publicHead }),
      readJson('public', CONFIG.archivePath, null, { atCommit: publicHead })
    ]);
    if (!transmissions?.data?.records || !archive?.data?.editor_structures) throw new Error('The canonical public collections are incomplete.');
    transmissions.value = transmissions.data; archive.value = archive.data;
    const post = transmissions.value.records.find(item => item.id === postId);
    if (!post) throw new Error('The published Transmission could not be found.');
    const structure = (archive.value.editor_structures || []).find(item => String(item.record_id) === String(post.archive_record_id)) || {};
    const draftId = crypto.randomUUID ? crypto.randomUUID() : 'draft-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    const now = new Date().toISOString();
    const draft = {
      schema_version: 1, draft_id: draftId, kind: 'transmission',
      record_id: Number(post.archive_record_id), post_id: post.id, source: 'existing',
      status: 'draft', created_at: post.created_at || post.published_at || now, updated_at: now, revision: 1,
      published_at: post.published_at || post.created_at || now,
      original_post: snapshotPostMetadata(post),
      original_structure: snapshotStructureMetadata(structure),
      base_public_commit: publicHead,
      metadata: { title: post.title || '', slug: post.slug || '', category: post.category || '', excerpt: post.excerpt || '', media_width: post.media_width || 100, publish_to_legacy: Boolean(post.publish_to_legacy) },
      content: {
        transmission_body: structure.transmission_body || post.content_html || '',
        prompt_style: structure.prompt_style || '', lyrics_style: structure.lyrics_style || '',
        output_text: structure.output_text || '',
        output_media: structure.output_media || { image: [], audio: [], video: [] },
        blocks: Array.isArray(structure.blocks) ? structure.blocks : [],
        media_items: Array.isArray(post.media_items) ? post.media_items : []
      }
    };
    const saved = await saveDraft(draft, privateHead || undefined);
    return { ...draft, revision: saved.draft.revision, _repoCommitSha: saved.commitSha, commitSha: saved.commitSha };
  }


  async function unpublishDraft(draftId) {
    const draft = await getDraft(draftId);
    if (!draft || draft.kind !== 'transmission') throw new Error('Only a Transmission draft can be unpublished.');
    const publicHead = await currentHead('public');
    if (draft.base_public_commit && draft.base_public_commit !== publicHead) throw new Error('The public repository changed after this edit draft was opened. Reload and reconcile before unpublishing.');
    const [transmissions, archive] = await Promise.all([
      readJson('public', CONFIG.transmissionsPath, null, { atCommit: publicHead }),
      readJson('public', CONFIG.archivePath, null, { atCommit: publicHead })
    ]);
    if (!transmissions?.data?.records || !archive?.data?.editor_structures) throw new Error('The canonical public collections are incomplete.');
    const existingPost = transmissions.data.records.find(item => item.id === draft.post_id) || null;
    if (existingPost) {
      draft.original_post = draft.original_post || snapshotPostMetadata(existingPost);
      draft.created_at = existingPost.created_at || existingPost.published_at || draft.created_at || new Date().toISOString();
      draft.published_at = existingPost.published_at || existingPost.created_at || draft.published_at || new Date().toISOString();
    }
    const existingStructure = archive.data.editor_structures.find(item => String(item.record_id) === String(draft.record_id)) || null;
    if (existingStructure) draft.original_structure = draft.original_structure || snapshotStructureMetadata(existingStructure);
    const postExists = Boolean(existingPost);
    if (!postExists) {
      draft.source = 'existing';
      draft.base_public_commit = publicHead;
      const saved = await saveDraft(draft, draft._repoCommitSha);
      return { commitSha: publicHead, privateCommitSha: saved.commitSha, alreadyUnpublished: true };
    }
    transmissions.data.records = transmissions.data.records.filter(item => item.id !== draft.post_id);
    archive.data.editor_structures = archive.data.editor_structures.filter(item => String(item.record_id) !== String(draft.record_id));
    const result = await write('public', [
      { path: CONFIG.transmissionsPath, content: json(transmissions.data) },
      { path: CONFIG.archivePath, content: json(archive.data) }
    ], 'Unpublish Transmission ' + draft.post_id, publicHead);
    draft.source = 'existing';
    draft.base_public_commit = result.commitSha;
    let saved;
    try {
      saved = await saveDraft(draft, draft._repoCommitSha);
    } catch (saveError) {
      const latest = await getDraft(draftId);
      if (!latest) throw new Error('The public Transmission was unpublished, but its private draft could not be reconciled. Preserve the private repository before retrying.');
      latest.base_public_commit = result.commitSha;
      saved = await saveDraft(latest, latest._repoCommitSha);
    }
    return { commitSha: result.commitSha, privateCommitSha: saved.commitSha };
  }

  async function unpublishTransmission(postId) {
    const publicHead = await currentHead('public');
    const [transmissions, archive] = await Promise.all([
      readJson('public', CONFIG.transmissionsPath, null, { atCommit: publicHead }),
      readJson('public', CONFIG.archivePath, null, { atCommit: publicHead })
    ]);
    if (!transmissions?.data?.records || !archive?.data?.editor_structures) throw new Error('The canonical public collections are incomplete.');
    transmissions.value = transmissions.data; archive.value = archive.data;
    const post = transmissions.value.records.find(item => item.id === postId);
    if (!post) throw new Error('The published Transmission could not be found.');
    const structureIndex = (archive.value.editor_structures || []).findIndex(item => String(item.record_id) === String(post.archive_record_id));
    const structure = structureIndex >= 0 ? archive.value.editor_structures[structureIndex] : {};
    const draftId = crypto.randomUUID ? crypto.randomUUID() : 'draft-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    const now = new Date().toISOString();
    const draft = {
      schema_version: 1, draft_id: draftId, kind: 'transmission',
      record_id: Number(post.archive_record_id), post_id: post.id, source: 'existing',
      status: 'draft', created_at: post.created_at || post.published_at || now, updated_at: now, revision: 1,
      published_at: post.published_at || post.created_at || now,
      original_post: snapshotPostMetadata(post),
      original_structure: snapshotStructureMetadata(structure),
      base_public_commit: publicHead,
      metadata: { title: post.title || '', slug: post.slug || '', category: post.category || '', excerpt: post.excerpt || '', media_width: post.media_width || 100, publish_to_legacy: Boolean(post.publish_to_legacy) },
      content: {
        transmission_body: structure.transmission_body || post.content_html || '',
        prompt_style: structure.prompt_style || '', lyrics_style: structure.lyrics_style || '',
        output_text: structure.output_text || '',
        output_media: structure.output_media || { image: [], audio: [], video: [] },
        blocks: Array.isArray(structure.blocks) ? structure.blocks : [],
        media_items: Array.isArray(post.media_items) ? post.media_items : []
      }
    };
    await saveDraft(draft);
    const head = publicHead;
    transmissions.value.records = transmissions.value.records.filter(item => item.id !== postId);
    if (structureIndex >= 0) archive.value.editor_structures.splice(structureIndex, 1);
    const result = await write('public', [
      { path: CONFIG.transmissionsPath, content: json(transmissions.value) },
      { path: CONFIG.archivePath, content: json(archive.value) }
    ], 'Unpublish Transmission ' + postId, head);
    draft.base_public_commit = result.commitSha;
    await saveDraft(draft);
    return { draftId, commitSha: result.commitSha };
  }



  // GitHub-backed Media Library. The inventory is built from the current public
  // Git tree and canonical post data, not from a browser-side cache.
  const mediaLibraryPath = 'content/media-library.json';
  const mediaMimeTypes = {
    pdf: 'application/pdf', txt: 'text/plain', md: 'text/markdown',
    doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    zip: 'application/zip', json: 'application/json'
  };
  function mediaPathKind(path) {
    return mediaTypeForPath(path) || 'file';
  }
  function cleanMediaFilename(value) {
    const name = String(value || 'media').normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9._-]+/g, '-')
      .replace(/-+/g, '-').replace(/^-|-$/g, '').slice(-110);
    return name || 'media';
  }
  function mediaAliasesForPath(path, workspace) {
    const item = (workspace.archive.media_manifest?.items || []).find(entry =>
      publicMediaPath(entry.local_path || entry.path) === path ||
      (Array.isArray(entry.aliases) && entry.aliases.some(alias => publicMediaPath(alias) === path))
    );
    return item ? [item.source_url, ...(item.aliases || [])].filter(Boolean) : [];
  }
  function normalizeMediaAlias(value) {
    const raw = String(value || '').replace(/&amp;/g, '&').trim();
    if (!raw) return '';
    try {
      const url = new URL(raw, 'https://iyakuza.github.io/landing-page/');
      url.hash = '';
      url.search = '';
      return url.origin + url.pathname;
    } catch { return raw.split('?')[0].split('#')[0]; }
  }
  function htmlMediaMatches(value, targetPath, aliases = []) {
    const raw = String(value || '');
    if (!raw) return false;
    if (publicMediaPath(raw) === targetPath) return true;
    const normalized = normalizeMediaAlias(raw);
    return aliases.some(alias => normalizeMediaAlias(alias) === normalized);
  }
  function editMediaHtml(html, targetPath, metadata, remove = false, aliases = []) {
    const source = String(html || '');
    if (!source || typeof document === 'undefined') return source;
    const template = document.createElement('template');
    template.innerHTML = source;
    const selectors = 'img[src],audio[src],video[src],source[src],a[href]';
    const nodes = [...template.content.querySelectorAll(selectors)]
      .filter(node => htmlMediaMatches(node.getAttribute('src') || node.getAttribute('href'), targetPath, aliases));
    for (const node of nodes) {
      if (remove) {
        const wrapper = node.closest('figure,.ha-audio-block,.ha-video-block,.ha-media-block,.wp-block-image,.wp-block-audio,.wp-block-video');
        if (wrapper) {
          const parentMediaBlock = wrapper.matches('figure') ? wrapper.parentElement?.closest('.ha-audio-block,.ha-video-block,.ha-media-block') : null;
          if (parentMediaBlock && parentMediaBlock.contains(wrapper)) parentMediaBlock.remove();
          else wrapper.remove();
        }
        else node.remove();
      } else {
        if (node.tagName === 'IMG') node.setAttribute('alt', String(metadata.alt_text || ''));
        if (metadata.title !== undefined && metadata.title !== '') node.setAttribute('title', String(metadata.title));
        else if (metadata.title !== undefined) node.removeAttribute('title');
        const figure = node.closest('figure');
        let caption = figure?.querySelector('figcaption');
        if (figure && metadata.caption !== undefined) {
          if (metadata.caption && !caption) {
            caption = document.createElement('figcaption');
            figure.appendChild(caption);
          }
          if (caption && metadata.caption) caption.textContent = String(metadata.caption);
          else if (caption && !metadata.caption) caption.remove();
        }
      }
    }
    return template.innerHTML;
  }
  function pathInValue(value, targetPath) {
    if (typeof value === 'string') return value.includes(targetPath);
    if (Array.isArray(value)) return value.some(item => pathInValue(item, targetPath));
    if (value && typeof value === 'object') return Object.values(value).some(item => pathInValue(item, targetPath));
    return false;
  }
  function removePathFromCollection(items, paths) {
    if (!Array.isArray(items)) return items;
    return items.filter(item => {
      const candidates = [item?.path, item?.src, item?.url, item?.local_path];
      return !candidates.some(value => {
        const path = publicMediaPath(value);
        return path && paths.has(path);
      });
    });
  }
  function updateMediaItems(items, path, metadata) {
    if (!Array.isArray(items)) return items;
    return items.map(item => {
      const itemPath = [item?.path, item?.src, item?.url, item?.local_path].map(publicMediaPath).find(Boolean);
      return itemPath === path ? { ...item, title: metadata.title, alt_text: metadata.alt_text, caption: metadata.caption, description: metadata.description } : item;
    });
  }
  async function readMediaWorkspace(head) {
    const [archive, transmissions, signals, mediaIndex] = await Promise.all([
      readJson('public', CONFIG.archivePath, null, { atCommit: head }),
      readJson('public', CONFIG.transmissionsPath, null, { atCommit: head }),
      readJson('public', 'content/signals.json', { records: [] }, { atCommit: head }),
      readJson('public', mediaLibraryPath, { schema_version: 1, items: [] }, { atCommit: head })
    ]);
    if (!archive?.data?.records || !Array.isArray(archive.data.records)) throw new Error('The Human Archive collection could not be read.');
    if (!transmissions?.data?.records || !Array.isArray(transmissions.data.records)) throw new Error('The Transmissions collection could not be read.');
    const signalsData = signals?.data || signals?.value;
    const mediaIndexData = mediaIndex?.data || mediaIndex?.value;
    if (!Array.isArray(signalsData?.records)) throw new Error('The Signals collection could not be read.');
    if (!Array.isArray(mediaIndexData?.items)) throw new Error('The Media Library metadata file is malformed.');
    return { archive: archive.data, transmissions: transmissions.data, signals: signalsData, mediaIndex: mediaIndexData, hasMediaIndex: Boolean(mediaIndex.sha) };
  }
  function mediaOwnerForPath(path, workspace) {
    let match = path.match(/^media\/human-archive\/HA-(\d+)\//);
    if (match) {
      const archiveId = 'HA-' + String(Number(match[1])).padStart(4, '0');
      const record = workspace.archive.records.find(item => String(item.id) === archiveId);
      const legacyRecordId = Number(record?.legacy_id);
      const recordId = Number.isSafeInteger(legacyRecordId) && legacyRecordId > 0 ? legacyRecordId : Number(match[1]);
      return record ? {
        kind: 'human-archive', code: archiveId, recordId,
        title: record.title || archiveId, date: record.date || '',
        url: '/landing-page/human-archive/?record=' + encodeURIComponent(recordId),
        editUrl: '/landing-page/human-archive/?record=' + encodeURIComponent(recordId)
      } : { kind: 'human-archive', code: archiveId, recordId, title: archiveId, date: '', url: '/landing-page/human-archive/?record=' + recordId, editUrl: '/landing-page/human-archive/?record=' + recordId };
    }
    match = path.match(/^media\/transmissions\/(T-\d+)\//);
    if (match) {
      const record = workspace.transmissions.records.find(item => String(item.id) === match[1]);
      const recordId = Number(record?.archive_record_id || 0);
      return record ? {
        kind: 'transmission', code: match[1], recordId,
        title: record.title || match[1], date: record.created_at || record.published_at || '',
        url: '/landing-page/transmissions/?post=' + encodeURIComponent(record.slug || ''),
        editUrl: recordId ? '/landing-page/human-archive/?record=' + encodeURIComponent(recordId) : '/landing-page/transmissions/?post=' + encodeURIComponent(record.slug || '')
      } : { kind: 'transmission', code: match[1], recordId: 0, title: match[1], date: '', url: '/landing-page/transmissions/', editUrl: '/landing-page/transmissions/' };
    }
    match = path.match(/^media\/signals\/(S-\d+)\//);
    if (match) {
      const record = workspace.signals.records.find(item => String(item.id) === match[1]);
      return record ? { kind: 'signal', code: match[1], recordId: 0, title: record.title || match[1], date: record.created_at || '', url: '/landing-page/signals/', editUrl: '/landing-page/signals/' } :
        { kind: 'signal', code: match[1], recordId: 0, title: match[1], date: '', url: '/landing-page/signals/', editUrl: '/landing-page/signals/' };
    }
    return null;
  }
  function mediaManifestMetadata(path, workspace) {
    const indexItem = workspace.mediaIndex.items.find(item => publicMediaPath(item.path || item.local_path || item.url) === path);
    const manifestItem = (workspace.archive.media_manifest?.items || []).find(item =>
      publicMediaPath(item.local_path || item.path) === path ||
      (Array.isArray(item.aliases) && item.aliases.some(alias => publicMediaPath(alias) === path))
    );
    let collectionItem = null;
    for (const record of [...workspace.archive.records, ...workspace.transmissions.records, ...workspace.signals.records]) {
      collectionItem = (record.media_items || []).find(item =>
        [item.path, item.src, item.url, item.local_path].some(value => publicMediaPath(value) === path)
      );
      if (collectionItem) break;
    }
    const captionSource = indexItem?.caption ?? collectionItem?.caption ?? manifestItem?.caption_html ?? '';
    const captionText = String(captionSource || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    return {
      title: String(indexItem?.title || collectionItem?.title || manifestItem?.title || ''),
      alt_text: String(indexItem?.alt_text || collectionItem?.alt_text || manifestItem?.alt_text || ''),
      caption: captionText,
      description: String(indexItem?.description || collectionItem?.description || manifestItem?.description || ''),
      uploaded_at: String(indexItem?.uploaded_at || '')
    };
  }
  async function getMediaLibrary() {
    const head = await currentHead('public');
    if (!head) throw new Error('The public GitHub repository is unavailable.');
    const [files, workspace] = await Promise.all([
      github().listFiles('public', 'media', { atCommit: head }),
      readMediaWorkspace(head)
    ]);
    const mediaFiles = files.filter(file => {
      const name = file.path.split('/').pop();
      return file.path.startsWith('media/') && !/^readme\.md$/i.test(name) && !/\.md$/i.test(name) && !file.path.endsWith('/');
    });
    const searchable = JSON.stringify({
      archive: workspace.archive.records,
      structures: workspace.archive.editor_structures,
      transmissions: workspace.transmissions.records,
      signals: workspace.signals.records,
      attachedManifest: (workspace.archive.media_manifest?.items || []).filter(item => Array.isArray(item.post_ids) && item.post_ids.length > 0)
    });
    const items = mediaFiles.map(file => {
      const path = file.path;
      const owner = mediaOwnerForPath(path, workspace);
      const metadata = mediaManifestMetadata(path, workspace);
      const used = searchable.includes(path);
      const name = path.split('/').pop();
      const extension = name.includes('.') ? name.split('.').pop().toLowerCase() : '';
      const mimeType = mediaMimeTypes[extension] || mimeTypeForPath(path, mediaPathKind(path)) || 'application/octet-stream';
      const indexItem = workspace.mediaIndex.items.find(item => publicMediaPath(item.path || item.local_path || item.url) === path) || {};
      const sourceDate = metadata.uploaded_at || owner?.date || '';
      return {
        id: path, path, name, title: metadata.title || indexItem.title || name.replace(/\.[^.]+$/, ''),
        type: mediaPathKind(path), mime_type: mimeType, size: Number(file.size || 0),
        date: sourceDate, uploaded_at: metadata.uploaded_at || '',
        uploaded_by: indexItem.uploaded_by || 'iYakuza',
        alt_text: metadata.alt_text, caption: metadata.caption,
        description: metadata.description || indexItem.description || '',
        used, owner_type: owner?.kind || '', owner_code: owner?.code || '',
        record_id: owner?.recordId || 0, post_title: owner?.title || '',
        post_url: owner?.url || '', edit_url: owner?.editUrl || '',
        url: 'https://iyakuza.github.io/landing-page/' + path.split('/').map(encodeURIComponent).join('/')
      };
    }).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || a.name.localeCompare(b.name));
    return { items, commitSha: head, totalBytes: items.reduce((sum, item) => sum + item.size, 0), totalFiles: items.length };
  }

  function removeMediaHtmlPaths(html, paths, aliasMap = new Map()) {
    const source = String(html || '');
    if (!source || typeof document === 'undefined') return source;
    const template = document.createElement('template');
    template.innerHTML = source;
    const nodes = [...template.content.querySelectorAll('img[src],audio[src],video[src],source[src],a[href]')]
      .filter(node => {
        const value = node.getAttribute('src') || node.getAttribute('href');
        const path = publicMediaPath(value);
        if (path && paths.has(path)) return true;
        const normalized = normalizeMediaAlias(value);
        return [...paths].some(target => (aliasMap.get(target) || []).some(alias => normalizeMediaAlias(alias) === normalized));
      });
    const removed = new Set();
    for (const node of nodes) {
      const wrapper = node.closest('figure,.ha-audio-block,.ha-video-block,.ha-media-block,.wp-block-image,.wp-block-audio,.wp-block-video');
      if (wrapper) {
        const parentMediaBlock = wrapper.matches('figure') ? wrapper.parentElement?.closest('.ha-audio-block,.ha-video-block,.ha-media-block') : null;
        const target = parentMediaBlock && parentMediaBlock.contains(wrapper) ? parentMediaBlock : wrapper;
        if (!removed.has(target)) { target.remove(); removed.add(target); }
      } else node.remove();
    }
    return template.innerHTML;
  }
  function removeMediaReferencesDeep(value, paths) {
    if (Array.isArray(value)) {
      return value
        .filter(item => !pathInAnyValue(item, paths))
        .map(item => removeMediaReferencesDeep(item, paths));
    }
    if (value && typeof value === 'object') {
      const copy = {};
      for (const [key, child] of Object.entries(value)) {
        const normalized = publicMediaPath(child);
        if (['path','src','url','local_path'].includes(key) && normalized && paths.has(normalized)) continue;
        copy[key] = removeMediaReferencesDeep(child, paths);
      }
      return copy;
    }
    if (typeof value === 'string') {
      const normalized = publicMediaPath(value);
      return normalized && paths.has(normalized) ? '' : value;
    }
    return value;
  }
  function pathInAnyValue(value, paths) {
    if (typeof value === 'string') {
      const normalized = publicMediaPath(value);
      return Boolean(normalized && paths.has(normalized));
    }
    if (Array.isArray(value)) return value.some(item => pathInAnyValue(item, paths));
    if (value && typeof value === 'object') return Object.values(value).some(item => pathInAnyValue(item, paths));
    return false;
  }
  function removeMediaFromWorkspace(workspace, paths) {
    const aliasMap = new Map([...paths].map(path => [path, mediaAliasesForPath(path, workspace)]));
    const edit = html => removeMediaHtmlPaths(html, paths, aliasMap);
    workspace.archive.records = workspace.archive.records.map(record => ({
      ...record,
      content_html: edit(record.content_html || ''),
      excerpt_html: edit(record.excerpt_html || ''),
      media_items: removePathFromCollection(record.media_items, paths)
    }));
    workspace.archive.editor_structures = (workspace.archive.editor_structures || []).map(structure => ({
      ...structure,
      body: edit(structure.body || ''),
      transmission_body: edit(structure.transmission_body || ''),
      blocks: (structure.blocks || []).map(block => ({ ...block, html: edit(block.html || '') })).filter(block => String(block.html || '').trim()),
      output_media: removeMediaReferencesDeep(structure.output_media, paths)
    }));
    workspace.transmissions.records = workspace.transmissions.records.map(record => {
      const media_items = removePathFromCollection(record.media_items, paths);
      const primaryRemoved = [record.media_url, record.media_path].some(value => {
        const path = publicMediaPath(value);
        return path && paths.has(path);
      });
      const fallback = media_items.find(item => item.status !== 'pending_recovery') || {};
      return {
        ...record,
        content_html: edit(record.content_html || ''),
        media_items,
        media_url: primaryRemoved ? (fallback.url || fallback.src || '') : record.media_url,
        media_path: primaryRemoved ? (fallback.path || fallback.src || '') : record.media_path
      };
    });
    workspace.signals.records = workspace.signals.records.map(record => ({
      ...record,
      content_html: edit(record.content_html || ''),
      media_items: removePathFromCollection(record.media_items, paths)
    }));
    if (workspace.archive.media_manifest?.items) {
      workspace.archive.media_manifest.items = workspace.archive.media_manifest.items.filter(item =>
        !paths.has(publicMediaPath(item.local_path || item.path)) &&
        !(item.aliases || []).some(alias => paths.has(publicMediaPath(alias)))
      );
      workspace.archive.media_manifest.item_count = workspace.archive.media_manifest.items.length;
    }
    workspace.mediaIndex.items = workspace.mediaIndex.items.filter(item =>
      !paths.has(publicMediaPath(item.path || item.local_path || item.url))
    );
  }

  function updateWorkspaceHtml(workspace, path, metadata, remove = false) {
    const aliases = mediaAliasesForPath(path, workspace);
    const edit = html => editMediaHtml(html, path, metadata, remove, aliases);
    workspace.archive.records = workspace.archive.records.map(record => ({
      ...record,
      content_html: edit(record.content_html || ''),
      excerpt_html: edit(record.excerpt_html || ''),
      media_items: remove ? removePathFromCollection(record.media_items, new Set([path])) : updateMediaItems(record.media_items, path, metadata)
    }));
    workspace.archive.editor_structures = (workspace.archive.editor_structures || []).map(structure => ({
      ...structure,
      body: edit(structure.body || ''),
      transmission_body: edit(structure.transmission_body || ''),
      blocks: (structure.blocks || []).map(block => ({ ...block, html: edit(block.html || '') })).filter(block => String(block.html || '').trim()),
      output_media: remove ? removePathFromCollection(structure.output_media, new Set([path])) : structure.output_media
    }));
    workspace.transmissions.records = workspace.transmissions.records.map(record => {
      const media_items = remove ? removePathFromCollection(record.media_items, new Set([path])) : updateMediaItems(record.media_items, path, metadata);
      let media_url = record.media_url || '', media_path = record.media_path || '';
      if (remove && [media_url, media_path].some(value => publicMediaPath(value) === path)) {
        const fallback = media_items.find(item => item.status !== 'pending_recovery') || {};
        media_url = fallback.url || fallback.src || '';
        media_path = fallback.path || fallback.src || '';
      }
      return {
        ...record, content_html: edit(record.content_html || ''),
        media_items, media_url, media_path
      };
    });
    workspace.signals.records = workspace.signals.records.map(record => ({
      ...record,
      content_html: edit(record.content_html || ''),
      media_items: remove ? removePathFromCollection(record.media_items, new Set([path])) : updateMediaItems(record.media_items, path, metadata)
    }));
    if (workspace.archive.media_manifest?.items) {
      if (remove) {
        workspace.archive.media_manifest.items = workspace.archive.media_manifest.items.filter(item =>
          publicMediaPath(item.local_path || item.path) !== path &&
          !(item.aliases || []).some(alias => publicMediaPath(alias) === path)
        );
        workspace.archive.media_manifest.item_count = workspace.archive.media_manifest.items.length;
      } else {
        workspace.archive.media_manifest.items = workspace.archive.media_manifest.items.map(item => {
          const match = publicMediaPath(item.local_path || item.path) === path || (item.aliases || []).some(alias => publicMediaPath(alias) === path);
          return match ? { ...item, title: metadata.title, alt_text: metadata.alt_text, caption_html: metadata.caption ? '<p>' + String(metadata.caption).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</p>' : '' } : item;
        });
      }
    }
    if (remove) workspace.mediaIndex.items = workspace.mediaIndex.items.filter(item => publicMediaPath(item.path || item.local_path || item.url) !== path);
    else {
      const index = workspace.mediaIndex.items.findIndex(item => publicMediaPath(item.path || item.local_path || item.url) === path);
      const value = { path, title: metadata.title, alt_text: metadata.alt_text, caption: metadata.caption, description: metadata.description };
      if (index >= 0) workspace.mediaIndex.items[index] = { ...workspace.mediaIndex.items[index], ...value };
      else workspace.mediaIndex.items.push(value);
    }
  }
  async function updateMediaMetadata(path, metadata) {
    const safePath = publicMediaPath(path);
    if (!safePath) throw new Error('The selected media path is not a valid public asset.');
    const clean = {
      title: String(metadata?.title ?? '').slice(0, 300),
      alt_text: String(metadata?.alt_text ?? '').slice(0, 1000),
      caption: String(metadata?.caption ?? '').slice(0, 2000),
      description: String(metadata?.description ?? '').slice(0, 5000)
    };
    for (let attempt = 0; attempt < 3; attempt++) {
      const head = await currentHead('public');
      const workspace = await readMediaWorkspace(head);
      const existing = await github().listFiles('public', safePath, { atCommit: head });
      if (!existing.some(file => file.path === safePath)) throw new Error('This media file no longer exists in GitHub. Refresh the library.');
      updateWorkspaceHtml(workspace, safePath, clean, false);
      try {
        const changes = [
          { path: CONFIG.archivePath, content: json(workspace.archive) },
          { path: CONFIG.transmissionsPath, content: json(workspace.transmissions) },
          { path: 'content/signals.json', content: json(workspace.signals) },
          { path: mediaLibraryPath, content: json(workspace.mediaIndex) }
        ];
        return await write('public', changes, 'Update media details ' + safePath.split('/').pop(), head);
      } catch (error) {
        if ((error?.code !== 'EDIT_CONFLICT' && error?.status !== 409) || attempt === 2) throw error;
      }
    }
    throw new Error('Media details could not be saved after repeated repository updates.');
  }
  async function deleteMediaFiles(paths) {
    const safePaths = [...new Set((paths || []).map(publicMediaPath).filter(Boolean))];
    if (!safePaths.length) return { deleted: 0 };
    if (safePaths.some(path => !/^media\/(?:human-archive\/HA-\d+|transmissions\/T-\d+|signals\/S-\d+|library(?:\/|$))/.test(path) || /\/readme\.md$/i.test(path))) {
      throw new Error('One or more selected paths are outside the managed media folders.');
    }
    for (let attempt = 0; attempt < 3; attempt++) {
      const head = await currentHead('public');
      const [tree, workspace] = await Promise.all([
        github().listFiles('public', 'media', { atCommit: head }),
        readMediaWorkspace(head)
      ]);
      const allowed = new Set(tree.map(file => file.path));
      const deleting = safePaths.filter(path => allowed.has(path));
      if (!deleting.length) return { deleted: 0 };
      removeMediaFromWorkspace(workspace, new Set(deleting));
      const changes = [
        { path: CONFIG.archivePath, content: json(workspace.archive) },
        { path: CONFIG.transmissionsPath, content: json(workspace.transmissions) },
        { path: 'content/signals.json', content: json(workspace.signals) },
        { path: mediaLibraryPath, content: json(workspace.mediaIndex) },
        ...deleting.map(path => ({ path, delete: true }))
      ];
      try {
        const result = await write('public', changes, 'Delete media and remove its post blocks (' + deleting.length + ' file' + (deleting.length === 1 ? '' : 's') + ')', head);
        return { deleted: deleting.length, commitSha: result.commitSha, paths: deleting };
      } catch (error) {
        if ((error?.code !== 'EDIT_CONFLICT' && error?.status !== 409) || attempt === 2) throw error;
      }
    }
    throw new Error('Media deletion could not be completed after repeated repository updates.');
  }
  async function replaceMediaFile(path, file) {
    const safePath = publicMediaPath(path);
    if (!safePath || !(file instanceof Blob)) throw new Error('Choose a valid replacement file.');
    if (file.size > CONFIG.maxMediaBytes) throw new Error('The replacement exceeds the 30 MB CMS upload limit.');
    const oldExtension = safePath.split('.').pop().toLowerCase();
    const newExtension = String(file.name || '').split('.').pop().toLowerCase();
    if (!newExtension || oldExtension !== newExtension) throw new Error('The replacement must keep the original file extension (' + oldExtension + ') so existing media URLs remain valid.');
    for (let attempt = 0; attempt < 3; attempt++) {
      const head = await currentHead('public');
      const existing = await github().listFiles('public', safePath, { atCommit: head });
      if (!existing.some(item => item.path === safePath)) throw new Error('This media file no longer exists. Refresh the library.');
      try {
        return await write('public', [{ path: safePath, content: file }], 'Replace media file ' + safePath.split('/').pop(), head);
      } catch (error) {
        if ((error?.code !== 'EDIT_CONFLICT' && error?.status !== 409) || attempt === 2) throw error;
      }
    }
    throw new Error('The media file could not be replaced after repeated repository updates.');
  }
  async function addMediaFiles(files, uploadedBy = 'iYakuza') {
    const selected = [...(files || [])];
    if (!selected.length) return { uploaded: 0, items: [] };
    const now = new Date();
    const folder = 'media/library/' + now.getUTCFullYear() + '/' + String(now.getUTCMonth() + 1).padStart(2, '0');
    const changes = [];
    const indexItems = [];
    for (const file of selected) {
      if (!(file instanceof Blob)) throw new Error('Every upload must be a browser File or Blob.');
      if (file.size > CONFIG.maxMediaBytes) throw new Error(file.name + ' exceeds the 30 MB CMS upload limit.');
      const name = cleanMediaFilename(file.name);
      const token = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
      const path = folder + '/' + token + '-' + name;
      changes.push({ path, content: file });
      indexItems.push({
        path, title: name.replace(/\.[^.]+$/, ''), alt_text: '', caption: '', description: '',
        uploaded_at: now.toISOString(), uploaded_by: String(uploadedBy || 'iYakuza'),
        mime_type: file.type || mediaMimeTypes[name.split('.').pop().toLowerCase()] || 'application/octet-stream'
      });
    }
    for (let attempt = 0; attempt < 3; attempt++) {
      const head = await currentHead('public');
      const workspace = await readMediaWorkspace(head);
      workspace.mediaIndex.items.push(...indexItems);
      try {
        const result = await write('public', [
          ...changes,
          { path: mediaLibraryPath, content: json(workspace.mediaIndex) }
        ], 'Add media to the library (' + selected.length + ' file' + (selected.length === 1 ? '' : 's') + ')', head);
        return { uploaded: selected.length, items: indexItems, commitSha: result.commitSha };
      } catch (error) {
        if ((error?.code !== 'EDIT_CONFLICT' && error?.status !== 409) || attempt === 2) throw error;
      }
    }
    throw new Error('The media upload could not be completed after repeated repository updates.');
  }
  async function downloadMediaFile(path) {
    const safePath = publicMediaPath(path);
    if (!safePath) throw new Error('The media path is invalid.');
    const head = await currentHead('public');
    const file = await github().readFile('public', safePath, { atCommit: head });
    if (!file) throw new Error('The media file no longer exists in GitHub.');
    const name = safePath.split('/').pop();
    const extension = name.includes('.') ? name.split('.').pop().toLowerCase() : '';
    return { blob: new Blob([file.bytes], { type: mediaMimeTypes[extension] || mimeTypeForPath(safePath, mediaPathKind(safePath)) }), name, size: file.size };
  }

  window.VHACMSStore = Object.freeze({
    config: CONFIG,
        getMediaLibrary,
        updateMediaMetadata,
        deleteMediaFiles,
        replaceMediaFile,
        addMediaFiles,
        downloadMediaFile,
    getPublicMediaReferencesFromHtml,
    buildPublishedMediaItems,
    isPublicationUnchanged,
    snapshotPostMetadata,
    buildPublishedPost,
    snapshotStructureMetadata,
    buildPublishedStructure,
    getPublicCollections,
    savePublicJson,
    listDrafts,
    getDraft,
    saveDraft,
    deleteDraft,
    savePrivateMedia,
    uploadDraftMedia,
    readPrivateMedia,
    getDraftMediaFiles,
    deleteDraftMedia,
    createDraft,
    publishDraft,
    createEditDraft,
    unpublishTransmission,
    unpublishDraft,
    getPublicStructure,
    savePublicStructure,
    uploadPublicMedia,
    deletePublicMedia,
    getFavorites,
    setFavorite,
    getSequences,
    seedSequences,
    reserveSequence,
    savePrivateOverride,
    getPrivateOverride
  });
})();