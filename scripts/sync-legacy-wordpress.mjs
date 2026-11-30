import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const TRANSMISSIONS_FILE = 'content/transmissions.json';
const SYNC_STATE_FILE = '.github/legacy-wordpress-sync.json';
const SITE_ID = process.env.WP_SITE_ID || 'emanuelstefancu.wordpress.com';
const ACCESS_TOKEN = String(process.env.WP_ACCESS_TOKEN || '').trim();
const PUBLIC_SITE_BASE = 'https://iyakuza.github.io/landing-page/';
const WORDPRESS_API = 'https://public-api.wordpress.com/wp/v2/sites/' + encodeURIComponent(SITE_ID);
const DEFAULT_CATEGORY_ID = 57930; // Existing legacy-site category: "Fără categorie".

const readJson = async path => JSON.parse(await readFile(path, 'utf8'));
const writeJson = async (path, value) => writeFile(path, JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha256 = value => createHash('sha256').update(value).digest('hex');
const escapeAttribute = value => String(value || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function publicAssetUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^(?:https?:|data:|blob:|mailto:|tel:|#)/i.test(raw)) return raw;
  if (raw.startsWith('//')) return 'https:' + raw;
  if (raw.startsWith('/landing-page/')) return 'https://iyakuza.github.io' + raw;
  if (raw.startsWith('/')) return PUBLIC_SITE_BASE + raw.slice(1);
  return PUBLIC_SITE_BASE + raw.replace(/^\.\//, '').replace(/^\/+/, '');
}

function absolutizeBodyMedia(html) {
  return String(html || '').replace(/\b(src|href|poster)=(["'])([^"']+)\2/gi, (whole, attribute, quote, value) => {
    const absolute = publicAssetUrl(value);
    return absolute ? attribute + '=' + quote + absolute + quote : whole;
  });
}

function mediaAttachmentMarkup(item, existingBody) {
  if (!item || !['image', 'audio', 'video'].includes(String(item.type || '').toLowerCase())) return '';
  const source = publicAssetUrl(item.url || item.src || item.path);
  if (!source || existingBody.includes(source)) return '';
  const safeSource = escapeAttribute(source);
  const caption = String(item.name || item.title || '').trim();
  const safeCaption = caption ? '<figcaption>' + escapeAttribute(caption) + '</figcaption>' : '';

  if (item.type === 'image') {
    return '<figure class="wp-block-image"><img src="' + safeSource + '" alt="' + escapeAttribute(caption) + '" loading="lazy">' + safeCaption + '</figure>';
  }
  if (item.type === 'audio') {
    return '<figure class="wp-block-audio"><audio controls preload="none" src="' + safeSource + '"></audio>' + safeCaption + '</figure>';
  }
  return '<figure class="wp-block-video"><video controls preload="metadata" src="' + safeSource + '"></video>' + safeCaption + '</figure>';
}

function buildWordPressContent(post) {
  const body = absolutizeBodyMedia(post.content_html || '');
  const attachmentBlocks = (Array.isArray(post.media_items) ? post.media_items : [])
    .map(item => mediaAttachmentMarkup(item, body))
    .filter(Boolean);
  return [body, ...attachmentBlocks].filter(Boolean).join('\n\n');
}

function publicationSignature(post) {
  return sha256(JSON.stringify({
    title: String(post.title || ''),
    slug: String(post.slug || ''),
    excerpt: String(post.excerpt || ''),
    content: buildWordPressContent(post)
  }));
}

async function wordpressRequest(path, { method = 'GET', body } = {}) {
  const response = await fetch(WORDPRESS_API + path, {
    method,
    headers: {
      Authorization: 'Bearer ' + ACCESS_TOKEN,
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  const text = await response.text();
  let payload;
  try { payload = text ? JSON.parse(text) : null; }
  catch { payload = { message: text.slice(0, 500) }; }

  if (!response.ok) {
    const error = new Error('WordPress API ' + response.status + ': ' + String(payload?.message || response.statusText || 'Request failed').slice(0, 500));
    error.status = response.status;
    throw error;
  }
  return payload;
}

async function findExistingPost(entry, slug) {
  if (entry?.wp_post_id) {
    try {
      return await wordpressRequest('/posts/' + encodeURIComponent(String(entry.wp_post_id)) + '?context=edit');
    } catch (error) {
      if (error.status !== 404) throw error;
    }
  }

  const matches = await wordpressRequest('/posts?slug=' + encodeURIComponent(slug) + '&status=publish&per_page=10');
  return Array.isArray(matches)
    ? matches.find(item => String(item.slug || '').toLowerCase() === slug.toLowerCase()) || null
    : null;
}

function safeErrorMessage(error) {
  return String(error?.message || 'Unknown WordPress publishing error')
    .replace(/Bearer\s+\S+/gi, 'Bearer [redacted]')
    .slice(0, 700);
}

async function main() {
  const collection = await readJson(TRANSMISSIONS_FILE);
  if (!Array.isArray(collection.records)) throw new Error('The canonical Transmissions collection has no records array.');

  let syncState;
  try { syncState = await readJson(SYNC_STATE_FILE); }
  catch { syncState = { schema_version: 1, updated_at: null, records: {} }; }
  if (!syncState.records || typeof syncState.records !== 'object') syncState.records = {};

  const publishedById = new Map(collection.records
    .filter(post => post && post.status === 'published' && typeof post.id === 'string')
    .map(post => [post.id, post]));
  const selected = [...publishedById.values()].filter(post =>
    post.publish_to_legacy === true &&
    /^[A-Za-z0-9_-]+$/.test(post.id)
  );
  const toUnpublish = Object.entries(syncState.records).filter(([sourceId, entry]) =>
    entry &&
    ['published', 'unpublish_error'].includes(entry.status) &&
    entry.wp_post_id &&
    !publishedById.has(sourceId)
  );

  console.log('Legacy WordPress sync: ' + selected.length + ' opted-in published Transmission(s), ' + toUnpublish.length + ' WordPress copy/copies to unpublish.');
  if (!selected.length && !toUnpublish.length) return;

  if (!ACCESS_TOKEN) {
    const message = 'Missing GitHub Actions secret WP_ACCESS_TOKEN. Complete the one-time WordPress connection setup, then rerun this workflow.';
    for (const post of selected) {
      const current = syncState.records[post.id] || {};
      syncState.records[post.id] = { ...current, status: 'needs_setup', error: message, checked_at: new Date().toISOString() };
    }
    for (const [sourceId, entry] of toUnpublish) {
      syncState.records[sourceId] = { ...entry, status: 'unpublish_error', error: message, checked_at: new Date().toISOString() };
    }
    syncState.updated_at = new Date().toISOString();
    await writeJson(SYNC_STATE_FILE, syncState);
    console.error(message);
    process.exitCode = 1;
    return;
  }

  let failures = 0;
  for (const post of selected) {
    const previous = syncState.records[post.id] || {};
    const signature = publicationSignature(post);

    if (previous.status === 'published' && previous.signature === signature && previous.wp_post_id) {
      console.log('Already current: ' + post.id + ' → ' + previous.url);
      continue;
    }

    try {
      const slug = String(post.slug || '').trim().toLowerCase();
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('The post slug is not valid for WordPress.');
      const existing = await findExistingPost(previous, slug);
      const payload = {
        title: String(post.title || 'Untitled Transmission'),
        slug,
        excerpt: String(post.excerpt || ''),
        content: buildWordPressContent(post),
        status: 'publish',
        categories: [DEFAULT_CATEGORY_ID],
        meta: { _jetpack_dont_email_post_to_subs: true }
      };
      const remote = existing
        ? await wordpressRequest('/posts/' + encodeURIComponent(String(existing.id)), { method: 'POST', body: payload })
        : await wordpressRequest('/posts', { method: 'POST', body: payload });

      if (!remote?.id || !remote?.link) throw new Error('WordPress did not return a post ID and public URL.');
      syncState.records[post.id] = {
        wp_post_id: Number(remote.id),
        url: String(remote.link),
        slug: String(remote.slug || slug),
        status: 'published',
        signature,
        synced_at: new Date().toISOString(),
        source_updated_at: String(post.updated_at || post.published_at || post.created_at || '')
      };
      console.log((existing ? 'Updated ' : 'Published ') + post.id + ' → ' + remote.link);
    } catch (error) {
      failures++;
      syncState.records[post.id] = {
        ...previous,
        status: 'error',
        error: safeErrorMessage(error),
        checked_at: new Date().toISOString()
      };
      console.error('Could not sync ' + post.id + ': ' + safeErrorMessage(error));
    }
  }

  for (const [sourceId, previous] of toUnpublish) {
    try {
      try {
        await wordpressRequest('/posts/' + encodeURIComponent(String(previous.wp_post_id)), {
          method: 'POST',
          body: { status: 'draft', meta: { _jetpack_dont_email_post_to_subs: true } }
        });
      } catch (error) {
        if (error.status !== 404) throw error;
      }
      syncState.records[sourceId] = {
        ...previous,
        status: 'unpublished',
        unpublished_at: new Date().toISOString(),
        error: undefined
      };
      console.log('Unpublished legacy WordPress copy for ' + sourceId + '.');
    } catch (error) {
      failures++;
      syncState.records[sourceId] = {
        ...previous,
        status: 'unpublish_error',
        error: safeErrorMessage(error),
        checked_at: new Date().toISOString()
      };
      console.error('Could not unpublish legacy copy for ' + sourceId + ': ' + safeErrorMessage(error));
    }
  }

  syncState.updated_at = new Date().toISOString();
  await writeJson(SYNC_STATE_FILE, syncState);
  if (failures) process.exitCode = 1;
}

main().catch(error => {
  console.error('Legacy WordPress sync stopped: ' + safeErrorMessage(error));
  process.exitCode = 1;
});
