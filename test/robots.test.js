const test = require('node:test');
const assert = require('node:assert/strict');
const { generateRobots, validateRobots, parseGroups } = require('../src');

test('generates Anthropic rules by default', () => {
  const output = generateRobots();
  assert.match(output, /User-agent: ClaudeBot/);
  assert.match(output, /User-agent: Claude-SearchBot/);
  assert.match(output, /User-agent: Claude-User/);
});

test('supports multiple known providers', () => {
  const output = generateRobots(['anthropic', 'openai']);
  assert.match(output, /User-agent: GPTBot/);
  assert.match(output, /User-agent: ClaudeBot/);
});

test('rejects unknown providers', () => {
  assert.throws(() => generateRobots(['made-up-provider']), /Unknown provider/);
});

test('validates explicit blocking groups', () => {
  const policy = generateRobots(['anthropic', 'openai', 'google', 'commoncrawl']);
  assert.equal(validateRobots(policy).ok, true);
});

test('reports missing crawler directives', () => {
  const result = validateRobots('User-agent: ClaudeBot\nDisallow: /');
  assert.equal(result.ok, false);
  assert.ok(result.issues.some(issue => issue.includes('GPTBot')));
});

test('parses groups and directives', () => {
  const groups = parseGroups('User-agent: ExampleBot\nDisallow: /private');
  assert.equal(groups.length, 1);
  assert.equal(groups[0].agents[0], 'examplebot');
});
