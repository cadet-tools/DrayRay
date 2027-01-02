// Google Drive programmas slēptā mape (drive.appdata): tikai šīs programmas faili, lietotāja pārējo Drive neredz.
// Katra ierīce raksta tikai savu failu, tāpēc divas ierīces viena otru nepārraksta (kā RouteMaster).
export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const API = 'https://www.googleapis.com';
const PREFIX = 'dryray-data-v1-';
export const fileName = (device) => `${PREFIX}${device}.json`;

export function drive(token, fetcher = (...a) => fetch(...a)) {
  const call = async (path, options = {}) => {
    let response;
    try {
      response = await fetcher(API + path, { ...options, headers: { Authorization: `Bearer ${token}`, ...options.headers } });
    } catch (_) {
      throw Object.assign(new Error('drive: network'), { code: 'offline' });
    }
    if (!response.ok) throw Object.assign(new Error(`drive: ${response.status}`), { code: response.status === 401 ? 'login' : 'error' });
    return response;
  };
  return {
    // Konts, kura Drive tas ir. about.get ar drive.appdata atļauju ir atļauts.
    async account() {
      const { user } = await (await call('/drive/v3/about?fields=user(permissionId,emailAddress)')).json();
      return { id: String(user.permissionId), email: String(user.emailAddress || '') };
    },
    async list() {
      const files = [];
      let page = '';
      do {
        const query = new URLSearchParams({ spaces: 'appDataFolder', q: `trashed = false and name contains '${PREFIX}'`, fields: 'nextPageToken,files(id,name)', pageSize: '100', ...(page ? { pageToken: page } : {}) });
        const data = await (await call(`/drive/v3/files?${query}`)).json();
        files.push(...data.files.filter((f) => f.name.startsWith(PREFIX)));
        page = data.nextPageToken || '';
      } while (page);
      return files;
    },
    // Bojāts fails nav iemesls apturēt sinhronizāciju: to neņem vērā un neaiztiek.
    async read(file) {
      const text = await (await call(`/drive/v3/files/${encodeURIComponent(file.id)}?alt=media`)).text();
      try { return JSON.parse(text); } catch (_) { return null; }
    },
    async create(name, data) {
      const edge = `dryray${Date.now().toString(36)}`;
      const part = (body) => `--${edge}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${body}\r\n`;
      await call('/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${edge}` },
        body: `${part(JSON.stringify({ name, parents: ['appDataFolder'] }))}${part(JSON.stringify(data))}--${edge}--\r\n`
      });
    },
    async update(file, data) {
      await call(`/upload/drive/v3/files/${encodeURIComponent(file.id)}?uploadType=media`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    },
    async remove(file) {
      await call(`/drive/v3/files/${encodeURIComponent(file.id)}`, { method: 'DELETE' });
    }
  };
}
