/* ==========================================================
   my-profile.js — /my-profile.html
   Generic, single sign-in destination for ALL FOUR account types:
   player, team (contact), referee, official. Renders the right card
   for whichever type is signed in, shows a Pending banner if the
   listing hasn't been activated yet, and (players only) the existing
   bio/photo edit panel from profile-edit.js.

   Each type is looked up from its public CSV tab by matching the
   signed-in email — same tabs the public listing pages already read,
   so nothing here needs new backend reads. Referees/Officials store a
   single free-text "Contact" field (phone OR email), so the match
   there is best-effort: exact email match first, falling back to
   name match against the session. See BACKEND-TODO.md for a cleaner
   fix (backend returning a stable row key from `login`).
   ========================================================== */

async function initMyProfilePage() {
  const root = document.getElementById('my-profile-root');
  const session = cplGetSession();

  if (!session.email) {
    root.innerHTML = `
      <div class="panel" style="text-align:center;">
        <span class="eyebrow">Not Signed In</span>
        <h1>My Profile</h1>
        <p>Sign in to see your player card, team status, or referee/official listing — whichever account you registered.</p>
        <a class="btn" href="login.html?redirect=my-profile.html">Sign In</a>
      </div>`;
    return;
  }

  const type = (session.accountType || 'player').toLowerCase();
  try {
    if (type === 'team') await renderTeamProfile(root, session);
    else if (type === 'referee') await renderRefereeOrOfficialProfile(root, session, 'Referees', 'Referee');
    else if (type === 'official') await renderRefereeOrOfficialProfile(root, session, 'Officials', 'Official');
    else await renderPlayerProfile(root, session);
  } catch (err) {
    console.error(err);
    root.innerHTML = `<p class="empty">Could not load your profile. ${cplEscape(err.message)}</p>`;
  }
}

function pendingBanner(status) {
  if ((status || '').trim().toLowerCase() !== 'pending') return '';
  return `<div class="banner-pending">Your listing is still <strong>Pending</strong> admin approval — only you can see it right now. It'll go public once activated.</div>`;
}

async function renderPlayerProfile(root, session) {
  const profiles = await CPL.get('Player_Profiles');
  const player = profiles.find(p => (p.Email || '').toLowerCase() === session.email.toLowerCase());
  if (!player) {
    root.innerHTML = `<p class="empty">We couldn't find a player profile for ${cplEscape(session.email)}. If you just registered, an admin needs to activate it first.</p>`;
    return;
  }

  root.innerHTML = `
    ${pendingBanner(player.Status)}
    <div class="panel player-header">
      ${player['Photo URL']
        ? `<img class="photo" src="${cplEscape(player['Photo URL'])}" alt="${cplEscape(player.Player)}">`
        : `<div class="avatar-fallback">${cplEscape((player.Player || '?').slice(0, 2).toUpperCase())}</div>`}
      <div class="meta">
        <span class="profile-hub-type">Player</span>
        <h1>${cplEscape(player.Player)}</h1>
        <p>${cplEscape(player.Team)} ${player.Position ? '&middot; ' + cplEscape(player.Position) : ''}</p>
        <p class="cpl-number">${cplEscape(player.CPL_Number || 'Pending assignment')}</p>
      </div>
    </div>

    <div class="panel">
      <span class="eyebrow">Player Card</span>
      <div id="playerCardTemplate"></div>
      <button id="download-card-btn">Download My Card</button>
    </div>

    <div class="panel" id="player-edit-panel"></div>

    <p style="text-align:center;"><a href="player.html?id=${encodeURIComponent(player.CPL_Number || player.Player)}">View public profile page &rarr;</a></p>
  `;

  initCardGenerator(player);
  initProfileEdit(document.getElementById('player-edit-panel'), player.Bio);
}

async function renderTeamProfile(root, session) {
  const rows = await CPL.get('Team_Registrations');
  const team = rows.find(r => (r['Contact Email'] || '').toLowerCase() === session.email.toLowerCase());
  if (!team) {
    root.innerHTML = `<p class="empty">We couldn't find a team registration for ${cplEscape(session.email)}.</p>`;
    return;
  }

  root.innerHTML = `
    ${pendingBanner(team.Status)}
    <div class="panel player-header">
      <div class="avatar-fallback">${cplEscape((team.Team || '?').slice(0, 2).toUpperCase())}</div>
      <div class="meta">
        <span class="profile-hub-type">Team Contact</span>
        <h1>${cplEscape(team.Team)}</h1>
        <p>League ${cplEscape(team.League || '')} &middot; Contact: ${cplEscape(team['Contact Name'] || '')}</p>
        <span class="pill ${(team.Status || '').toLowerCase() === 'pending' ? 'warn' : 'ok'}">${cplEscape(team.Status || 'Active')}</span>
      </div>
    </div>

    <div class="panel">
      <span class="eyebrow">Squad</span>
      <p>Once your team is approved and added to League A/B listings, your squad appears on your <a href="team.html?team=${encodeURIComponent(team.Team)}">team page</a>. Players join by <a href="register-player.html">registering individually</a> and selecting your team.</p>
    </div>
  `;
}

async function renderRefereeOrOfficialProfile(root, session, tabName, typeLabel) {
  const rows = await CPL.get(tabName);
  const emailLower = session.email.toLowerCase();
  let person = rows.find(r => (r.Contact || '').toLowerCase() === emailLower);
  if (!person && session.name) {
    person = rows.find(r => (r.Name || '').toLowerCase() === session.name.toLowerCase());
  }
  if (!person) {
    root.innerHTML = `<p class="empty">We couldn't find a ${cplEscape(typeLabel.toLowerCase())} listing matching your sign-in. If you just registered, an admin needs to activate it first.</p>`;
    return;
  }

  root.innerHTML = `
    ${pendingBanner(person.Status)}
    <div class="panel player-header">
      ${person['Photo URL']
        ? `<img class="photo" src="${cplEscape(person['Photo URL'])}" alt="${cplEscape(person.Name)}">`
        : `<div class="avatar-fallback">${cplEscape((person.Name || '?').slice(0, 2).toUpperCase())}</div>`}
      <div class="meta">
        <span class="profile-hub-type">${cplEscape(typeLabel)}</span>
        <h1>${cplEscape(person.Name)}</h1>
        <p>${cplEscape(person.Role || typeLabel)}</p>
      </div>
    </div>

    <div class="panel">
      <span class="eyebrow">${cplEscape(typeLabel)} Card</span>
      <div id="playerCardTemplate"></div>
      <button id="download-card-btn">Download My Card</button>
      <p style="font-size:0.78rem;color:var(--muted);margin-top:10px;">QR verification for ${cplEscape(typeLabel.toLowerCase())}s needs a small backend addition — see BACKEND-TODO.md. The card still downloads with your photo and name.</p>
    </div>
  `;

  initCardGenerator(person, { typeLabel, name: person.Name, subtitle: person.Role || typeLabel, idNumber: person.CPL_Number || '' });
}
