// Local guild used when ARCHITECT_FIXTURE=1.
// The web UI is the real one. Nothing here talks to Discord or a model.

const GUILD_ID = '900000000000000001';

function channel(id, name, type, position) {
  return {
    id,
    name,
    type,
    position,
    topic: null,
    private: false,
    overwrites: []
  };
}

function initialSnapshot() {
  return {
    guild: {
      id: GUILD_ID,
      name: 'Fixture Guild',
      description: 'Local fixture. No Discord connection.',
      memberCount: 30,
      community: false,
      iconURL: null,
      bannerURL: null,
      splashURL: null,
      vanityURLCode: null,
      afkChannelId: null,
      systemChannelId: null,
      rulesChannelId: null,
      verificationLevel: 1,
      premiumTier: 0,
      emojisCount: 0,
      stickersCount: 0,
      soundboardCount: 0,
      automodRulesCount: 0
    },
    roles: [
      { id: '900000000000000010', name: '@everyone', position: 0, color: '#000000', hoist: false, keyPerms: [] },
      { id: '900000000000000011', name: 'Member', position: 1, color: '#99aab5', hoist: false, keyPerms: ['ViewChannel', 'SendMessages'] },
      { id: '900000000000000012', name: 'Admin', position: 2, color: '#e74c3c', hoist: true, keyPerms: ['ManageChannels', 'ManageRoles'] }
    ],
    botHighestRolePosition: 2,
    categories: [],
    uncategorized: [
      channel('900000000000000101', 'general', 'text', 0),
      channel('900000000000000102', 'memes', 'text', 1),
      channel('900000000000000103', 'random', 'text', 2),
      channel('900000000000000104', 'voice-chat', 'voice', 3)
    ]
  };
}

let snapshot = initialSnapshot();

export function isFixtureMode() {
  return process.env.ARCHITECT_FIXTURE === '1';
}

export function getFixtureSnapshot() {
  return structuredClone(snapshot);
}

export function getFixtureState() {
  const channelCount = snapshot.uncategorized.length
    + snapshot.categories.reduce((n, cat) => n + 1 + cat.channels.length, 0);
  return {
    configured: true,
    fixture: true,
    botUser: {
      id: '900000000000000099',
      tag: 'architect-fixture#0000',
      username: 'architect-fixture'
    },
    guild: {
      id: GUILD_ID,
      name: snapshot.guild.name,
      memberCount: snapshot.guild.memberCount,
      community: false,
      iconURL: null
    },
    botHighestRole: { name: 'Admin', position: 2 },
    maxRolePosition: 2,
    roleHierarchyWarning: false,
    channelCount,
    maxChannels: 500,
    roleCount: snapshot.roles.length,
    maxRoles: 250,
    dryRun: true
  };
}

function gamingPlan() {
  return {
    roles: [{ name: 'LFG' }],
    categories: [
      {
        name: 'INFORMATION',
        channels: [
          { name: 'welcome', type: 'text' },
          { name: 'rules', type: 'text' },
          { name: 'announcements', type: 'announcement' }
        ]
      },
      {
        name: 'GENERAL',
        channels: [
          { name: 'general', type: 'text' },
          { name: 'media', type: 'text' }
        ]
      },
      {
        name: 'LFG',
        channels: [
          { name: 'lfg', type: 'text' },
          { name: 'lfg-voice', type: 'voice' }
        ]
      }
    ]
  };
}

function planFor(message) {
  const text = String(message || '').toLowerCase();
  if (text.includes('onboarding')) {
    return {
      roles: [],
      categories: [
        {
          name: 'START HERE',
          channels: [
            { name: 'welcome', type: 'text' },
            { name: 'rules', type: 'text' },
            { name: 'announcements', type: 'announcement' }
          ]
        }
      ]
    };
  }
  return gamingPlan();
}

function applyPlan(args) {
  const next = structuredClone(snapshot);
  for (const role of args.roles || []) {
    if (!next.roles.some((r) => r.name === role.name)) {
      next.roles.push({
        id: String(900000000000000200 + next.roles.length),
        name: role.name,
        position: next.roles.length,
        color: '#5865f2',
        hoist: true,
        keyPerms: ['ViewChannel']
      });
    }
  }
  next.categories = (args.categories || []).map((cat, i) => ({
    id: String(900000000000000300 + i),
    name: cat.name,
    position: i,
    private: false,
    channels: (cat.channels || []).map((ch, j) => channel(
      String(900000000000000400 + i * 20 + j),
      ch.name,
      ch.type || 'text',
      j
    ))
  }));
  next.uncategorized = [];
  snapshot = next;
}

function progressItems(args) {
  const items = [];
  for (const role of args.roles || []) items.push(`@${role.name}`);
  for (const cat of args.categories || []) {
    items.push(`📁 ${cat.name}`);
    for (const ch of cat.channels || []) items.push(`#${ch.name}`);
  }
  return items;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function runFixtureTurn(message, emit) {
  const args = planFor(message);
  const reasoning = 'Local fixture. No Discord token and no model call. Dry run only. ';
  for (const chunk of reasoning.match(/.{1,18}/g) || []) {
    emit('reasoning_delta', { chunk });
    await sleep(90);
  }

  const reply = 'The fixture guild is four loose channels. A dry run of batch_create_structure would replace them with INFORMATION, GENERAL, and LFG. Nothing is sent to Discord.';
  for (const chunk of reply.match(/.{1,12}/g) || []) {
    emit('assistant_delta', { chunk });
    await sleep(35);
  }

  const callId = 'fixture-batch-1';
  emit('tool_call', { name: 'batch_create_structure', args, callId });
  await sleep(280);

  const items = progressItems(args);
  for (let i = 0; i < items.length; i++) {
    emit('tool_progress', {
      callId,
      current: i + 1,
      total: items.length,
      item: items[i],
      status: 'done',
      message: `Simulated ${items[i]}`
    });
    await sleep(140);
  }

  applyPlan(args);
  emit('tool_result', {
    callId,
    name: 'batch_create_structure',
    ok: true,
    summary: 'Dry run on the local fixture. No Discord API call.'
  });
  emit('snapshot_updated', { fixture: true });
  await sleep(200);
  emit('done', { summary: 'Fixture dry run complete. No Discord connection.' });
}
