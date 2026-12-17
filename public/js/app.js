'use strict';
const $ = id => document.getElementById(id);
let profile = null, records = [], generation = 0, loading = false;
function message(id, text, type = '') { const el = $(id); el.textContent = text; el.className = 'message ' + type; }
function errorText(error) {
  const code = error.code || '';
  if (['auth/invalid-credential','auth/invalid-login-credentials','auth/wrong-password','auth/user-not-found','auth/invalid-email'].includes(code)) return 'Sign-in failed. Check your email and password.';
  if (code === 'auth/too-many-requests') return 'Too many attempts. Try again later.';
  if (code === 'permission-denied' || code === 'firestore/permission-denied') return 'Access denied. Check your account role and published Firestore rules.';
  if (code === 'unavailable' || code === 'auth/network-request-failed' || !navigator.onLine) return 'Connection unavailable. Reconnect and try again.';
  if (code === 'auth/operation-not-allowed') return 'Enable Email/Password in Firebase Authentication.';
  if (code.startsWith('auth/')) return 'Authentication failed (' + code + '). Check Firebase setup.';
  return error.message || 'An unexpected error occurred.';
}
function resetView() {
  profile = null; records = []; loading = false;
  $('dashboard').hidden = true; $('account').hidden = true; $('login-view').hidden = false;
  $('records-body').replaceChildren(); $('issue-form').reset(); $('search').value = ''; $('status-filter').value = ''; $('sort').value = 'newest';
  $('login-button').disabled = false; $('refresh').disabled = false; $('submit-issue').disabled = false; $('identity').textContent = '';
}
function cell(row, text) { const td = document.createElement('td'); td.textContent = text; row.append(td); return td; }
function timeOf(record) { return record.createdAt && typeof record.createdAt.toMillis === 'function' ? record.createdAt.toMillis() : 0; }
function render() {
  $('total').textContent = records.length;
  $('open-count').textContent = records.filter(r => r.status === 'Open').length;
  $('progress-count').textContent = records.filter(r => r.status === 'In progress').length;
  $('resolved-count').textContent = records.filter(r => r.status === 'Resolved').length;
  const search = $('search').value.trim().toLowerCase(), status = $('status-filter').value;
  const priority = { High: 3, Normal: 2, Low: 1 };
  const filtered = records.filter(r => (!status || r.status === status) && [r.title,r.location].some(v => String(v).toLowerCase().includes(search)));
  filtered.sort((a,b) => $('sort').value === 'oldest' ? timeOf(a)-timeOf(b) : $('sort').value === 'priority' ? (priority[b.priority]-priority[a.priority] || timeOf(b)-timeOf(a)) : timeOf(b)-timeOf(a));
  $('records-body').replaceChildren(); $('empty').hidden = filtered.length !== 0;
  $('record-count').textContent = `Showing ${filtered.length} of ${records.length} loaded reports (maximum 100).`;
  for (const r of filtered) {
    const row = document.createElement('tr'); const title = cell(row, r.title);
    const detail = document.createElement('small'); detail.textContent = r.location + ' — ' + r.description; title.append(detail);
    cell(row,r.category); cell(row,r.priority);
    const statusCell = cell(row,''); const tag = document.createElement('span'); tag.className = 'status ' + (r.status === 'Resolved' ? 'resolved' : r.status === 'In progress' ? 'progress' : ''); tag.textContent = r.status; statusCell.append(tag);
    cell(row,timeOf(r) ? new Date(timeOf(r)).toLocaleString() : 'Pending');
    const action = cell(row,'');
    if (profile && profile.role === 'admin' && r.status !== 'Resolved') {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = r.status === 'Open' ? 'Start work' : 'Resolve';
      button.addEventListener('click', () => advance(r, button)); action.append(button);
    } else action.textContent = '—';
    $('records-body').append(row);
  }
}
async function refresh(announce = true) {
  if (!profile || loading) return;
  const token = generation; loading = true; $('refresh').disabled = true;
  message('notice','Loading reports…');
  try { const result = await SchoolDB.list(profile); if (token !== generation) return; records = result; render(); message('notice',announce ? 'Reports updated.' : '',announce ? 'success' : ''); }
  catch(error) { if (token !== generation) return; records = []; render(); message('notice',errorText(error),'error'); }
  finally { if (token === generation) { loading = false; $('refresh').disabled = false; } }
}
async function advance(record, button) {
  if (!profile || profile.role !== 'admin' || !navigator.onLine) { message('notice','Connect to the internet and sign in as administrator.','error'); return; }
  if (!confirm('Update the status of this report?')) return;
  const token = generation; button.disabled = true;
  try { await SchoolDB.advance(record.id, record.status); if (token !== generation) return; await refresh(false); if (token === generation && !$('notice').classList.contains('error')) message('notice','Status updated.','success'); }
  catch(error) { if (token === generation) message('notice',errorText(error),'error'); }
  finally { button.disabled = false; }
}
$('login-form').addEventListener('submit', async event => {
  event.preventDefault(); if (!schoolFirebase.ready) return;
  $('login-button').disabled = true; message('login-message','Signing in…');
  try { await SchoolAuth.signIn($('email').value.trim(),$('password').value); $('password').value = ''; }
  catch(error) { message('login-message',errorText(error),'error'); $('login-button').disabled = false; }
});
$('logout').addEventListener('click', async () => { try { await SchoolAuth.signOut(); } catch(error) { message('notice',errorText(error),'error'); } });
$('refresh').addEventListener('click', () => refresh());
for (const id of ['search','status-filter','sort']) $(id).addEventListener(id === 'search' ? 'input' : 'change', render);
$('issue-form').addEventListener('submit', async event => {
  event.preventDefault(); if (!profile || profile.role !== 'staff') return;
  const values = { title: $('issue-title').value.trim(), category: $('category').value, location: $('location').value.trim(), priority: $('priority').value, description: $('description').value.trim() };
  if (values.title.length < 5 || values.title.length > 80 || values.location.length < 2 || values.location.length > 60 || values.description.length < 10 || values.description.length > 500 || !['Maintenance','IT','Facilities','Supplies','Other'].includes(values.category) || !['Low','Normal','High'].includes(values.priority)) { message('notice','Check the required fields and text lengths.','error'); return; }
  if (!navigator.onLine) { message('notice','You are offline. Reconnect before submitting.','error'); return; }
  const token = generation; $('submit-issue').disabled = true; message('notice','Saving report…');
  try { await SchoolDB.create(profile,values); if (token !== generation) return; $('issue-form').reset(); await refresh(false); if (token === generation && !$('notice').classList.contains('error')) message('notice','Report submitted successfully.','success'); }
  catch(error) { if (token === generation) message('notice',errorText(error),'error'); }
  finally { if (token === generation) $('submit-issue').disabled = false; }
});
window.addEventListener('offline', () => message(profile ? 'notice' : 'login-message','You are offline. Reconnect before continuing.','error'));
window.addEventListener('online', () => message(profile ? 'notice' : 'login-message','Connection restored. Retry or refresh.','success'));
async function start() {
  if (!schoolFirebase.ready) { $('login-button').disabled = true; message('login-message',schoolFirebase.error,'error'); return; }
  $('login-button').disabled = true;
  try {
    await SchoolAuth.prepare();
    SchoolAuth.watch(async user => {
      const token = ++generation; resetView();
      if (!user) { if ($('login-message').textContent === 'Signing in…') message('login-message',''); return; }
      $('login-button').disabled = true;
      try {
        const p = await SchoolAuth.profile(user.uid); if (token !== generation) return;
        profile = p; $('login-view').hidden = true; $('dashboard').hidden = false; $('account').hidden = false;
        $('identity').textContent = p.name + ' · ' + p.role; $('dashboard-title').textContent = p.role === 'admin' ? 'Administrator dashboard' : 'Staff dashboard';
        $('role-description').textContent = p.role === 'admin' ? 'Review school reports and advance their status.' : 'Submit issues and track your own reports.';
        $('issue-form-panel').hidden = p.role !== 'staff'; $('records-title').textContent = p.role === 'admin' ? 'School reports' : 'My reports';
        message('login-message',''); message('notice',''); render(); await refresh();
      } catch(error) { if (token !== generation) return; message('login-message',errorText(error),'error'); try { await SchoolAuth.signOut(); } catch (_) { $('login-button').disabled = false; } }
    });
  } catch(error) { message('login-message',errorText(error),'error'); }
}
start();
