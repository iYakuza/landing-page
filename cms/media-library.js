(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const github = window.VHAGitHub;
  const store = window.VHACMSStore;
  const loginPanel = $('media-login');
  const workspace = $('media-workspace');
  const loginMessage = $('media-login-message');
  const listMessage = $('media-list-message');
  const detailsPanel = $('media-details');
  const tableBody = $('media-table-body');
  const selected = new Set();
  let currentUser = null;
  let items = [];
  let activePath = '';

  function message(element, value, isError = false) {
    if (!element) return;
    element.textContent = value || '';
    element.classList.toggle('error', Boolean(isError));
  }
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
  }
  function formatBytes(bytes) {
    const value = Number(bytes || 0);
    if (value < 1024) return value + ' B';
    const units = ['KiB', 'MiB', 'GiB', 'TiB'];
    let amount = value / 1024, unit = 0;
    while (amount >= 1024 && unit < units.length - 1) { amount /= 1024; unit++; }
    return amount.toFixed(amount >= 100 ? 0 : amount >= 10 ? 1 : 2) + ' ' + units[unit];
  }
  function formatDate(value) {
    if (!value) return '—';
    const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(value + 'T12:00:00') : new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat(undefined, { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
  }
  function formatType(item) {
    if (item.type === 'image') return 'IMAGE';
    if (item.type === 'audio') return 'AUDIO';
    if (item.type === 'video') return 'VIDEO';
    return 'FILE';
  }
  function currentItem() { return items.find(item => item.path === activePath) || null; }
  function visibleItems() {
    const query = $('media-search').value.trim().toLowerCase();
    const type = $('media-type-filter').value;
    const year = $('media-date-filter').value;
    const usage = $('media-usage-filter').value;
    return items.filter(item => {
      if (type && item.type !== type) return false;
      if (year && String(item.date || '').slice(0, 7) !== year) return false;
      if (usage === 'used' && !item.used) return false;
      if (usage === 'unused' && item.used) return false;
      if (query) {
        const haystack = [item.name, item.title, item.path, item.post_title, item.mime_type, item.owner_code].join(' ').toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }
  function renderDateFilter() {
    const select = $('media-date-filter');
    const old = select.value;
    const months = [...new Set(items.map(item => String(item.date || '').slice(0, 7)).filter(month => /^\d{4}-\d{2}$/.test(month)))].sort().reverse();
    select.innerHTML = '<option value="">All dates</option>' + months.map(month => {
      const date = new Date(month + '-01T12:00:00');
      const label = new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' }).format(date);
      return '<option value="' + month + '">' + escapeHtml(label) + '</option>';
    }).join('');
    if (months.includes(old)) select.value = old;
  }
  function renderStorage(data) {
    const total = Number(data.totalBytes || 0);
    const count = Number(data.totalFiles || 0);
    const reference = 10 * 1000 * 1000 * 1000;
    const percent = Math.min(100, total / reference * 100);
    $('media-storage-size').textContent = formatBytes(total);
    $('media-storage-count').textContent = count + ' MEDIA FILE' + (count === 1 ? '' : 'S');
    $('media-storage-summary').textContent = 'You are currently using ' + formatBytes(total) + ' across ' + count + ' media files in the public repository. This is the raw media-file total, not the compressed Git history size.';
    $('media-storage-fill').style.width = percent.toFixed(2) + '%';
    $('media-storage-reference').textContent = percent.toFixed(1) + '% of 10 GB reference';
  }
  function renderSelection() {
    const count = selected.size;
    const visible = visibleItems();
    const visibleSelected = visible.filter(item => selected.has(item.path)).length;
    const hiddenSelected = count - visibleSelected;
    $('media-selection-count').textContent = count + ' selected' + (hiddenSelected ? ' · ' + hiddenSelected + ' hidden by filters' : '');
    $('media-bulk-delete').disabled = count === 0;
    $('media-select-all').checked = visible.length > 0 && visibleSelected === visible.length;
    $('media-select-all').indeterminate = visibleSelected > 0 && visibleSelected < visible.length;
  }
  function renderTable() {
    const visible = visibleItems();
    $('media-list-count').textContent = visible.length + ' of ' + items.length + ' media items';
    if (!visible.length) {
      tableBody.innerHTML = '<tr><td colspan="6" class="media-table-empty">NO MEDIA MATCHES THESE FILTERS.</td></tr>';
      renderSelection();
      return;
    }
    tableBody.innerHTML = visible.map(item => {
      const checked = selected.has(item.path);
      let thumb = '<span>' + formatType(item) + '</span>';
      if (item.type === 'image') thumb = '<img loading="lazy" src="' + escapeHtml(item.url) + '" alt="">';
      const uploadedTo = item.post_title
        ? '<a class="media-uploaded-to" href="' + escapeHtml(item.post_url || '#') + '" target="_blank" rel="noopener" title="Open owning post">' + escapeHtml(item.post_title) + '</a>'
        : '<span class="media-uploaded-to media-unused">— Unattached —</span>';
      const usage = item.used ? '' : '<span class="media-file-kind media-unused">NOT USED</span>';
      return '<tr data-media-row="' + escapeHtml(item.path) + '" class="' + (checked ? 'selected' : '') + '">' +
        '<td><input type="checkbox" aria-label="Select ' + escapeHtml(item.name) + '" data-media-select="' + escapeHtml(item.path) + '"' + (checked ? ' checked' : '') + '></td>' +
        '<td><div class="media-file-cell"><span class="media-file-thumb">' + thumb + '</span><span><button class="media-row-open" type="button" data-media-open="' + escapeHtml(item.path) + '" aria-label="Open details for ' + escapeHtml(item.name) + '"><strong class="media-file-name">' + escapeHtml(item.name) + '</strong><small class="media-file-kind">' + formatType(item) + ' · ' + escapeHtml(item.owner_code || 'MEDIA LIBRARY') + '</small></button>' + usage + '</span></div></td>' +
        '<td>' + uploadedTo + '</td>' +
        '<td title="' + (item.uploaded_at ? 'Upload date' : 'Post date; original upload timestamp not retained') + '">' + escapeHtml(formatDate(item.date)) + '</td>' +
        '<td>' + escapeHtml(item.mime_type || '—') + '</td>' +
        '<td class="media-size-column">' + escapeHtml(formatBytes(item.size)) + '</td>' +
        '</tr>';
    }).join('');
    renderSelection();
  }
  function renderPreview(item) {
    const preview = $('media-preview');
    const dateLabel = item.uploaded_at ? formatDate(item.uploaded_at) : item.date ? formatDate(item.date) + ' (post date)' : 'Not recorded';
    const owner = item.post_title ? '<a href="' + escapeHtml(item.post_url || '#') + '" target="_blank" rel="noopener">' + escapeHtml(item.post_title) + '</a>' : 'Unattached';
    $('media-attachment-metadata').innerHTML = [
      ['Uploaded on', dateLabel],
      ['Uploaded by', item.uploaded_by || 'iYakuza'],
      ['Uploaded to', owner],
      ['File name', item.name],
      ['File type', item.mime_type || '—'],
      ['File size', formatBytes(item.size)],
      ['Dimensions', '<span id="media-metadata-dimensions">' + (item.type === 'image' ? 'Loading…' : '—') + '</span>'],
      ['File URL', '<a href="' + escapeHtml(item.url) + '" target="_blank" rel="noopener">' + escapeHtml(item.url) + '</a>']
    ].map(([label, value]) => '<div><dt>' + escapeHtml(label) + '</dt><dd>' + value + '</dd></div>').join('');
    if (item.type === 'image') {
      preview.innerHTML = '<img src="' + escapeHtml(item.url) + '" alt="' + escapeHtml(item.alt_text || item.name) + '">';
      const image = preview.querySelector('img');
      image.addEventListener('load', () => {
        const dimensions = image.naturalWidth + ' × ' + image.naturalHeight + ' px';
        $('media-file-facts').textContent = item.mime_type + ' · ' + formatBytes(item.size) + ' · ' + dimensions;
        const value = $('media-metadata-dimensions');
        if (value) value.textContent = dimensions;
      }, { once: true });
      image.addEventListener('error', () => {
        const value = $('media-metadata-dimensions');
        if (value) value.textContent = 'Unavailable';
      }, { once: true });
    } else if (item.type === 'audio') {
      preview.innerHTML = '<audio controls preload="none" src="' + escapeHtml(item.url) + '"></audio>';
    } else if (item.type === 'video') {
      preview.innerHTML = '<video controls preload="metadata" src="' + escapeHtml(item.url) + '"></video>';
    } else {
      preview.innerHTML = '<a href="' + escapeHtml(item.url) + '" target="_blank" rel="noopener">' + escapeHtml(item.name) + ' ↗</a>';
    }
    $('media-file-facts').textContent = item.mime_type + ' · ' + formatBytes(item.size) + (item.type === 'image' ? ' · loading dimensions…' : '');
  }
  function showDetails(path) {
    const item = items.find(row => row.path === path);
    if (!item) return;
    activePath = path;
    detailsPanel.hidden = false;
    $('media-title').value = item.title || '';
    $('media-alt-text').value = item.alt_text || '';
    $('media-caption').value = item.caption || '';
    $('media-description').value = item.description || '';
    $('media-view-file').href = item.url;
    $('media-edit-post').hidden = !item.edit_url;
    $('media-edit-post').href = item.edit_url || '#';
    $('media-view-file').textContent = 'VIEW ATTACHMENT ↗';
    $('media-metadata-form').dataset.path = path;
    $('media-replace-input').value = '';
    message($('media-metadata-message'), '');
    renderPreview(item);
    detailsPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  async function loadLibrary(options = {}) {
    $('media-refresh-button').disabled = true;
    $('media-add-button').disabled = true;
    message(listMessage, 'READING THE CURRENT GITHUB REPOSITORY SNAPSHOT…');
    try {
      const data = await store.getMediaLibrary();
      items = data.items || [];
      const availablePaths = new Set(items.map(item => item.path));
      selected.forEach(path => { if (!availablePaths.has(path)) selected.delete(path); });
      renderStorage(data);
      renderDateFilter();
      renderTable();
      if (activePath && items.some(item => item.path === activePath) && options.keepDetails !== false) showDetails(activePath);
      else {
        activePath = '';
        detailsPanel.hidden = true;
      }
      message(listMessage, 'LIBRARY SYNCHRONIZED // COMMIT ' + String(data.commitSha || '').slice(0, 7));
    } catch (error) {
      message(listMessage, error.message || 'The Media Library could not be loaded.', true);
      tableBody.innerHTML = '<tr><td colspan="6" class="media-table-empty">GITHUB MEDIA COULD NOT BE READ.</td></tr>';
    } finally {
      $('media-refresh-button').disabled = false;
      $('media-add-button').disabled = false;
    }
  }
  async function showWorkspace(user) {
    currentUser = user;
    loginPanel.hidden = true;
    workspace.hidden = false;
    $('media-user-line').textContent = 'SIGNED IN // ' + (user.login || 'iYakuza') + ' // GITHUB OWNER';
    await loadLibrary({ keepDetails: false });
  }
  async function connect(token) {
    const result = await github.authenticate(token);
    $('media-github-token').value = '';
    if (workspace.hidden) await showWorkspace(result.user);
    message(loginMessage, '');
  }
  $('media-login-form').addEventListener('submit', async event => {
    event.preventDefault();
    const button = $('media-login-form').querySelector('button[type="submit"]');
    button.disabled = true;
    message(loginMessage, 'VERIFYING GITHUB ACCOUNT AND REPOSITORY ACCESS…');
    try { await connect($('media-github-token').value); }
    catch (error) { message(loginMessage, error.message || 'GitHub authentication failed.', true); }
    finally { button.disabled = false; }
  });
  $('media-sign-out').addEventListener('click', () => {
    github.signOut();
    currentUser = null;
    items = [];
    selected.clear();
    activePath = '';
    workspace.hidden = true;
    detailsPanel.hidden = true;
    loginPanel.hidden = false;
    message(loginMessage, 'Signed out. The session token has been cleared from this tab.');
  });
  $('media-search').addEventListener('input', renderTable);
  ['media-type-filter','media-date-filter','media-usage-filter'].forEach(id => $(id).addEventListener('change', renderTable));
  $('media-select-all').addEventListener('change', event => {
    visibleItems().forEach(item => event.target.checked ? selected.add(item.path) : selected.delete(item.path));
    renderTable();
  });
  tableBody.addEventListener('change', event => {
    const checkbox = event.target.closest('[data-media-select]');
    if (!checkbox) return;
    checkbox.checked ? selected.add(checkbox.dataset.mediaSelect) : selected.delete(checkbox.dataset.mediaSelect);
    renderTable();
  });
  tableBody.addEventListener('click', event => {
    const openButton = event.target.closest('[data-media-open]');
    if (openButton) {
      showDetails(openButton.dataset.mediaOpen);
      return;
    }
    if (event.target.closest('a,input,button,label')) return;
    const row = event.target.closest('[data-media-row]');
    if (row) showDetails(row.dataset.mediaRow);
  });
  $('media-add-button').addEventListener('click', () => $('media-upload-input').click());
  $('media-upload-input').addEventListener('change', async event => {
    const files = [...(event.target.files || [])];
    event.target.value = '';
    if (!files.length) return;
    $('media-add-button').disabled = true;
    message(listMessage, 'UPLOADING ' + files.length + ' FILE' + (files.length === 1 ? '' : 'S') + ' TO GITHUB…');
    try {
      const result = await store.addMediaFiles(files, currentUser?.login || 'iYakuza');
      selected.clear();
      activePath = result.items[0]?.path || '';
      await loadLibrary({ keepDetails: true });
      message(listMessage, 'UPLOADED ' + result.uploaded + ' FILE' + (result.uploaded === 1 ? '' : 'S') + ' // COMMIT ' + result.commitSha.slice(0, 7));
    } catch (error) {
      message(listMessage, error.message || 'The upload failed.', true);
    } finally { $('media-add-button').disabled = false; }
  });
  $('media-refresh-button').addEventListener('click', () => loadLibrary());
  $('media-close-details').addEventListener('click', () => { detailsPanel.hidden = true; activePath = ''; });
  $('media-metadata-form').addEventListener('submit', async event => {
    event.preventDefault();
    const path = event.currentTarget.dataset.path;
    if (!path) return;
    const button = $('media-save-metadata');
    button.disabled = true;
    message($('media-metadata-message'), 'SAVING MEDIA DETAILS AND SYNCHRONIZING THE POST BLOCK…');
    try {
      await store.updateMediaMetadata(path, {
        title: $('media-title').value,
        alt_text: $('media-alt-text').value,
        caption: $('media-caption').value,
        description: $('media-description').value
      });
      await loadLibrary();
      message($('media-metadata-message'), 'DETAILS SAVED TO GITHUB.');
    } catch (error) {
      message($('media-metadata-message'), error.message || 'The metadata could not be saved.', true);
    } finally { button.disabled = false; }
  });
  async function deletePaths(paths) {
    if (!paths.length) return;
    const label = paths.length === 1 ? 'this media file' : paths.length + ' media files';
    const visiblePaths = new Set(visibleItems().map(item => item.path));
    const hiddenCount = paths.filter(path => !visiblePaths.has(path)).length;
    const hiddenNote = hiddenCount ? ' ' + hiddenCount + ' selected file' + (hiddenCount === 1 ? ' is' : 's are') + ' hidden by the current filters.' : '';
    const confirmed = window.confirm('Delete ' + label + ' from the current GitHub main branch?' + hiddenNote + ' Matching media blocks and references will also be removed from their posts. Earlier versions remain in Git history; this does not rewrite commit history. This cannot be undone through the library.');
    if (!confirmed) return;
    $('media-delete').disabled = true;
    $('media-bulk-delete').disabled = true;
    message(listMessage, 'REMOVING FILES, POST BLOCKS AND REFERENCES IN ONE GITHUB COMMIT…');
    try {
      const result = await store.deleteMediaFiles(paths);
      paths.forEach(path => selected.delete(path));
      if (paths.includes(activePath)) activePath = '';
      await loadLibrary({ keepDetails: Boolean(activePath) });
      message(listMessage, 'REMOVED ' + result.deleted + ' FILE' + (result.deleted === 1 ? '' : 'S') + ' FROM THE CURRENT MAIN TREE. POST REFERENCES UPDATED // COMMIT ' + String(result.commitSha || '').slice(0, 7));
    } catch (error) {
      message(listMessage, error.message || 'The media deletion failed.', true);
    } finally {
      $('media-delete').disabled = false;
      renderSelection();
    }
  }
  $('media-bulk-delete').addEventListener('click', () => deletePaths([...selected]));
  $('media-delete').addEventListener('click', () => activePath && deletePaths([activePath]));
  $('media-replace-input').addEventListener('change', async event => {
    const file = event.target.files?.[0];
    const path = activePath;
    event.target.value = '';
    if (!file || !path) return;
    if (!window.confirm('Replace the file at its existing GitHub path? The file URL and post block will remain unchanged.')) return;
    const button = event.currentTarget;
    button.disabled = true;
    message($('media-metadata-message'), 'REPLACING FILE CONTENT IN GITHUB…');
    try {
      await store.replaceMediaFile(path, file);
      await loadLibrary();
      message($('media-metadata-message'), 'FILE REPLACED. THE ORIGINAL URL IS PRESERVED.');
    } catch (error) {
      message($('media-metadata-message'), error.message || 'The replacement failed.', true);
    } finally { button.disabled = false; }
  });
  $('media-download').addEventListener('click', async () => {
    const item = currentItem();
    if (!item) return;
    $('media-download').disabled = true;
    message($('media-metadata-message'), 'PREPARING DOWNLOAD…');
    try {
      const result = await store.downloadMediaFile(item.path);
      const url = URL.createObjectURL(result.blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = result.name;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      message($('media-metadata-message'), 'DOWNLOAD STARTED.');
    } catch (error) {
      message($('media-metadata-message'), error.message || 'The download failed.', true);
    } finally { $('media-download').disabled = false; }
  });
  github.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') {
      currentUser = null;
      workspace.hidden = true;
      loginPanel.hidden = false;
      detailsPanel.hidden = true;
    } else if (event === 'SIGNED_IN' && session?.user) showWorkspace(session.user);
  });
  window.__vhaMediaLibraryReady = (async () => {
    try {
      const session = await github.restoreSession();
      if (session?.user) await showWorkspace(session.user);
      else { workspace.hidden = true; loginPanel.hidden = false; }
    } catch (error) {
      workspace.hidden = true;
      loginPanel.hidden = false;
      message(loginMessage, error.message || 'The saved GitHub session could not be restored. Sign in again.', true);
    }
  })();
})();