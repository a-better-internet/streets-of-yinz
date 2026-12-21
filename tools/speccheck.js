// speccheck.js: automatic checks for the testable acceptance criteria in SPEC.md.
// Run from anywhere: node tools/speccheck.js   (exit code 1 if anything fails)
// Text checks read the source files; data checks load the game in headless Chromium and inspect Y.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const jsFiles = fs.readdirSync(path.join(ROOT, 'js')).filter((f) => f.endsWith('.js')).map((f) => 'js/' + f);
const results = [];
const check = (id, ok, msg) => results.push({ id, ok: !!ok, msg });

// ---- text checks
const grepAll = (re, files) => files.flatMap((f) => read(f).split('\n').map((l, i) => re.test(l) ? `${f}:${i + 1}` : null).filter(Boolean));
const sources = [...jsFiles, 'README.md', 'index.html'];
const vault = grepAll(/vault/i, ['js/stage12.js', 'js/background12.js']); // (the Cathedral's stone vaults are fine)
check('J4', !vault.length, 'no "vault" at Jerry\'s Records' + (vault.length ? ': ' + vault.join(', ') : ''));
const teams = grepAll(/steelers|stillers|penguins|\bpens\b|pirates|\bbucs\b|panthers/i, sources);
check('D14', !teams.length, 'no sports team names' + (teams.length ? ': ' + teams.join(', ') : ''));
const need = (id, file, strs) => { const s = read(file).replace(/ +/g, ' '); const miss = strs.filter((t) => !s.includes(t)); check(id, !miss.length, `${file} has ${strs.join(' / ')}` + (miss.length ? ' (missing: ' + miss.join(', ') + ')' : '')); };
need('J1', 'js/background12.js', ["JERRY'S", 'FINE USED', 'BUY SELL TRADE', 'RECORDS', 'WE PAY', 'CASH', 'COME ON UP']);
need('J3', 'js/background12.js', ['HEAVY METAL', 'GOOD', 'NEW ARRIVALS', '45']);
need('T1', 'js/background14.js', ['TURN ON', 'HEADLIGHTS', 'NO LANE CHANGE', 'SQUIRREL HILL TUNNEL']);
// Round 9: Carrie without the festival look, nothing final, file numbers follow play order
const carrie = read('js/background13.js');
// S1d: background, house and stage art letters signs with Y.signText (seen by the audit); the one
// exception is background3's mirText, a deliberate mirror image
const artFiles = jsFiles.filter((f) => /^js\/(background\d*|houses|stage\d+)\.js$/.test(f));
const rawText = artFiles.flatMap((f) => read(f).split('\n').map((l, i) => (/Y\.text\(|fillText/.test(l) && !/function mirText/.test(l) ? `${f}:${i + 1}` : null)).filter(Boolean));
check('S1d', !rawText.length, 'backgrounds letter signs with Y.signText only' + (rawText.length ? ': ' + rawText.join(', ') : ''));
// SL1: the old sheared slope renderer is gone (D39): no shear, slopeSegs or foreFlat
{ const bgk = read('js/background.js'), gm = read('js/game.js');
  const bgs = jsFiles.filter((f) => /^js\/background\d+\.js$/.test(f)).filter((f) => /foreFlat/.test(read(f)));
  check('SL1', !/\bshear\b|slopeSegs|foreFlat/.test(bgk) && !/slopeSegs/.test(gm) && !bgs.length, 'no sheared slope renderer left' + (bgs.length ? ': ' + bgs.join(', ') : '')); }
// TS1: the title draws no characters, no raw fillText or skew, keeps its menu, no copyright lines (D45, D46)
{ const gm = read('js/game.js'), tj = read('js/title.js');
  const i = gm.indexOf('    drawTitle(ctx) {'), body = i < 0 ? '' : gm.slice(i, gm.indexOf('\n    }\n', i));
  const menu = (gm.match(/const TITLE_MENU = \[([^\]]*)\]/) || [, ''])[1];
  const bad = [];
  if (!body) bad.push('no drawTitle');
  if (/drawFigure/.test(body)) bad.push('draws figures');
  if (/fillText|setTransform|\.transform\(|\.rotate\(|\.scale\(/.test(body + tj)) bad.push('fillText or a skewing transform');
  if (!/STREETS OF/.test(tj) || !/'YINZ'/.test(tj)) bad.push('logo words missing');
  if (!/START GAME/.test(menu) || !/WARP/.test(menu)) bad.push('START GAME / WARP not on the title menu (D15)');
  if (/©|\(C\)|LICENSED|ALL RIGHTS|SEGA/i.test(body + tj + menu)) bad.push('copyright or company line');
  check('TS1', !bad.length, 'title: no characters, own logo, menu kept, no copyright lines' + (bad.length ? ': ' + bad.join(', ') : '')); }
check('C1', !/HOT METAL/.test(carrie), 'Carrie background has no HOT METAL sign');
const neon = (carrie.match(/#(?:ff40a0|40e0ff|60ff80|ff60c0|a040ff)/gi) || []);
check('C2', !neon.length, 'Carrie graffiti has no neon colors' + (neon.length ? ': ' + [...new Set(neon)].join(' ') : ''));
check('C2', !/rgba\(255, ?90, ?20/.test(carrie), 'Carrie color grade is not orange');
check('C5', !/floodKind: 'lava'/.test(read('js/data.js')), "no boss uses floodKind 'lava'");
// A2b: no duplicate keys in the data.js tables (a repeated key silently replaces the earlier entry)
{
  const dupes = []; let block = null, seen = null;
  read('js/data.js').split('\n').forEach((l, i) => {
    const m = l.match(/^  Y\.([A-Z_]+) = \{/); if (m) { block = m[1]; seen = {}; return; }
    if (/^  \};/.test(l)) { block = null; return; }
    const k = block && l.match(/^    ([A-Za-z_$][\w$]*)\s*:/);
    if (k) { if (seen[k[1]]) dupes.push(`${block}.${k[1]} (lines ${seen[k[1]]} and ${i + 1})`); else seen[k[1]] = i + 1; }
  });
  check('A2', !dupes.length, 'no duplicate keys in data.js tables' + (dupes.length ? ': ' + dupes.join(', ') : ''));
}
const finals = grepAll(/FINAL STAGE|FINAL SHOWDOWN|ONE LAST FIGHT/i, jsFiles.filter((f) => /stage\d+\.js$/.test(f)));
check('A5', !finals.length, 'no stage calls itself final' + (finals.length ? ': ' + finals.join(', ') : ''));
check('A5', /TO BE CONTINUED/.test(read('js/game.js')) && !/CELL BLOCK|THE END\.\.\./.test(read('js/game.js')), 'the ending is TO BE CONTINUED and claims nothing is resolved');
for (const f of jsFiles.filter((f) => /\/stage\d+\.js$/.test(f))) { const n = f.match(/stage(\d+)/)[1]; check('D23', new RegExp(`Y\\.STAGE${n} = \\{`).test(read(f)) && read(f).includes(`subtitle: 'STAGE ${n}'`), `${f} defines Y.STAGE${n} with subtitle STAGE ${n}`); }
const html = read('index.html');
const missingTags = jsFiles.filter((f) => !html.includes(`src="${f}"`));
check('A1', !missingTags.length, 'every js/ file has a script tag' + (missingTags.length ? ' (missing: ' + missingTags.join(', ') + ')' : ''));

(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + path.join(ROOT, 'index.html')); await p.waitForTimeout(400);
  const d = await p.evaluate(() => {
    const S = Y.STAGE_LIST();
    return {
      stages: S.map((s, i) => ({ i: i + 1, name: s.name, dmg: (s.difficulty || {}).dmg, hp: (s.difficulty || {}).hp, clear: !!s.clearLine, story: !!(s.story && s.story.length), boss: s.boss && s.boss.id, escape: !!s.bossEscape })),
      bosses: Object.fromEntries(Object.entries(Y.BOSSES).map(([k, v]) => [k, { moves: Object.keys(v.moves || {}).length, summons: !!(v.summons && v.summons.length) }])),
      etypes: Object.fromEntries(Object.entries(Y.ETYPES).map(([k, v]) => [k, v.name])),
      weapons: Object.keys(Y.WEAPONS), wlen: Object.keys(Y.WEAPON_LEN || {}),
      badAtk: [].concat(...Object.entries(Y.ETYPES).map(([k, T]) => (T.attacks || []).filter((a) => !Y.EATK[a] && a !== 'bossCombo' && a !== 'hug').map((a) => k + ':' + a)),
        ...Object.entries(Y.BOSSES).map(([k, C]) => (C.combo || []).concat(C.spinAtk ? [C.spinAtk] : []).filter((a) => !Y.EATK[a]).map((a) => k + ':' + a))),
      warp: Y.game.warpPoints ? S.map((_, i) => Y.game.warpPoints(i).length) : null,
    };
  });
  check('A1', !errs.length, 'page loads with no errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  check('A2', !d.badAtk.length, 'every enemy and boss attack exists in EATK' + (d.badAtk.length ? ': ' + d.badAtk.join(', ') : ''));
  // DF1: difficulty never stalls from stage 2 on
  const stall = d.stages.slice(1).filter((s, i) => { const q = d.stages[i]; return !(s.dmg >= q.dmg && s.hp >= q.hp && (s.dmg > q.dmg || s.hp > q.hp)); }).map((s) => s.i);
  check('DF1', !stall.length, 'difficulty rises every stage (dmg and hp never drop, one goes up)' + (stall.length ? ': stalls at ' + stall.join(', ') : ''));
  // M1: the meta description counts the stages and calls none of them final
  { const m = (read('index.html').match(/<meta name="(?:description|claude:search)" content="([^"]*)"/) || [])[1] || '';
    const words = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
    const n = d.stages.length, has = new RegExp('\\b(' + n + '|' + words[n] + ')\\b', 'i').test(m);
    check('M1', m && has && !/final/i.test(m), `index.html meta description names ${n} stages and no final stage` + (m ? '' : ' (missing)')); }
  check('A4', d.stages.length === 15, `15 stages in the stage list (found ${d.stages.length})`);
  check('D4', /CARRIE/.test((d.stages[12] || {}).name) && /TUNNEL/.test((d.stages[13] || {}).name) && /CATHEDRAL/.test((d.stages[14] || {}).name), 'stage order: 13 Carrie, 14 the tunnel, 15 the Cathedral of Learning');
  check('C6', d.stages[12] && d.stages[12].escape, 'Carrie boss escapes (bossEscape)');
  check('L5', d.etypes[(d.stages[14] || {}).boss] === 'NIGHT SHIFT NORM', 'the Cathedral boss is NIGHT SHIFT NORM');
  for (const s of d.stages) {
    check('A5', s.story && s.clear, `stage ${s.i} ${s.name} has a story card and a clearLine`);
    const B = d.bosses[s.boss];
    check('A3', B && B.moves > 0 && d.etypes[s.boss], `stage ${s.i} boss "${s.boss}" exists in BOSSES and ETYPES with moves`);
  }
  for (const [k, B] of Object.entries(d.bosses)) check('A3', B.summons, `boss ${k} has backup summons`);
  check('H1', d.stages[8] && d.stages[8].escape && /HIGHLAND/i.test(d.stages[8].name), 'stage 9 is Highland Park and the Old Man escapes (bossEscape)');
  check('C6', d.stages[12] && d.etypes[d.stages[12].boss] === 'THE IRON BARON', 'the Carrie boss is named THE IRON BARON');
  const noLen = d.weapons.filter((w) => !d.wlen.includes(w));
  check('A11', !noLen.length, 'every weapon has a WEAPON_LEN' + (noLen.length ? ' (missing: ' + noLen.join(', ') + ')' : ''));
  const readme = read('README.md').toUpperCase();
  const notInReadme = Object.entries(d.etypes).filter(([, n]) => !readme.includes(n.toUpperCase())).map(([k, n]) => `${k} (${n})`);
  check('A11', !notInReadme.length, 'every enemy and boss name is in the README' + (notInReadme.length ? ' (missing: ' + notInReadme.join(', ') + ')' : ''));
  if (d.warp) check('A4', d.warp.every((n) => n >= 2), 'warp offers at least START and BOSS for every stage');
  // H1/H2: kill the stage 9 boss and run the game until STAGE CLEAR, watching the escape scene
  for (const [si, cid] of [[8, 'C6'], [12, 'C6']]) {
  const esc = await p.evaluate((si) => {
    const g = Y.game, I = Y.Input, S = Y.STAGE_LIST()[si];
    const line = S.escapeLine || 'BERTRAM! THE CAR!';
    g.warpTo(si, S.sections.length - 1, true);
    const r = { bubble: false, door: false, drove: false, hitDuringLimp: false, clearAt: -1 };
    let killed = false;
    for (let f = 0; f < 4000 && r.clearAt < 0; f++) {
      I._key = {};
      if (g.state !== 'play' || g.cutscene) I._latch.start = I._latch.attack = (f % 20 === 0);
      if (!killed && g.state === 'play' && !g.cutscene && g.boss && g.boss.state !== 'intro') { const B = g.boss; B.hp = 0; B.knockDown(g, 1, 3, 4); g.onKill(B); killed = true; }
      I.update(); g.update();
      const E = g.escape;
      if (E) {
        if (g.bubbles.some((x) => x.text === line)) r.bubble = true;
        if (E.door) r.door = true; if (E.ph === 'drive' && E.dx > 200) r.drove = true;
        if (E.ph === 'limp' && E.e.hittable()) r.hitDuringLimp = true;
      }
      if (g.state === 'clear') r.clearAt = f;
    }
    r.killed = killed; return r;
  }, si);
  check(si === 8 ? 'H1' : cid, esc.killed && esc.bubble && esc.door && esc.drove, `stage ${si + 1} escape: bubble ${esc.bubble}, door ${esc.door}, limo drove off ${esc.drove}`);
  check('H2', !esc.hitDuringLimp && esc.clearAt > 0, `stage ${si + 1}: escaping boss can't be hit, and STAGE CLEAR follows (frame ${esc.clearAt})`);
  }
  check('A1', !errs.length, 'no errors during the escape scene' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();

  // S1: the sign audit flags nothing in any stage (runs tools/signaudit.js; contact sheets go to a temp dir)
  {
    const os = require('os'), { spawnSync } = require('child_process');
    const r = spawnSync(process.execPath, [path.join(__dirname, 'signaudit.js'), path.join(os.tmpdir(), 'speccheck-signs')], { encoding: 'utf8', timeout: 600000 });
    const last = (r.stdout || '').trim().split('\n').pop() || '';
    const bad = (r.stdout || '').split('\n').filter((l) => l.startsWith('  ')).slice(0, 5).map((l) => l.trim());
    check('S1', r.status === 0, 'sign audit: ' + last + (bad.length ? ' (' + bad.join(' | ') + ')' : ''));
    // SL4: hill stages: ground under the feet, whole-pixel camera, no holes, no skewed draws (tools/slopecheck.js)
    const r2 = spawnSync(process.execPath, [path.join(__dirname, 'slopecheck.js')], { encoding: 'utf8', timeout: 600000 });
    const bad2 = (r2.stdout || '').split('\n').filter((l) => l.startsWith('  ')).slice(0, 4).map((l) => l.trim());
    check('SL4', r2.status === 0, 'slope check: ' + ((r2.stdout || '').trim().split('\n').pop() || '') + (bad2.length ? ' (' + bad2.join(' | ') + ')' : ''));
    // GP1-GP9, TS2: controllers and title pixels with stubbed pads (tools/padprobe.js)
    const r3 = spawnSync(process.execPath, [path.join(__dirname, 'padprobe.js')], { encoding: 'utf8', timeout: 300000 });
    const bad3 = (r3.stdout || '').split('\n').filter((l) => l.startsWith('FAIL')).slice(0, 4).map((l) => l.trim().slice(0, 120));
    check('GP', r3.status === 0, 'pad probe: ' + ((r3.stdout || '').trim().split('\n').pop() || '') + (bad3.length ? ' (' + bad3.join(' | ') + ')' : ''));
  }
  let fail = 0;
  for (const r of results) { if (!r.ok) fail++; console.log((r.ok ? 'ok   ' : 'FAIL ') + r.id.padEnd(4) + ' ' + r.msg); }
  console.log(`\n${results.length - fail} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
