#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { generateRobots, validateRobots, PROVIDERS } = require('../src');

const args = process.argv.slice(2);
const command = args[0] || 'help';
const flags = new Set(args.slice(1));
const target = path.resolve(process.cwd(), 'robots.txt');

function help() {
  console.log(`
NoClaudeCrawler — AI crawler policy helper

Usage:
  npx noclaudecrawler init [--all] [--force]
  npx noclaudecrawler check
  npx noclaudecrawler list
  npx noclaudecrawler help

Commands:
  init    Create a robots.txt policy (Anthropic bots by default)
  check   Validate Anthropic directives (use --all for every built-in provider) in ./robots.txt
  list    List supported crawler user-agent names

Options:
  --all     Include all currently-known providers
  --force   Replace an existing robots.txt (otherwise refuse)

Important: robots.txt is a voluntary crawler instruction, not access
control. It cannot prevent scraping by non-compliant bots, and a file
in your repository does not control crawling of GitHub.com itself.
`);
}

if (command === 'help' || command === '--help' || command === '-h') {
  help();
} else if (command === 'list') {
  for (const [provider, bots] of Object.entries(PROVIDERS)) {
    console.log(`${provider}: ${bots.join(', ')}`);
  }
} else if (command === 'init') {
  if (fs.existsSync(target) && !flags.has('--force')) {
    console.error('robots.txt already exists. Use --force to replace it.');
    process.exitCode = 1;
  } else {
    const selected = flags.has('--all') ? Object.keys(PROVIDERS) : ['anthropic'];
    fs.writeFileSync(target, generateRobots(selected), 'utf8');
    console.log(`Created ${target}`);
    console.log(`Included: ${selected.join(', ')}`);
    console.log('Review the file before deploying it to your website root.');
  }
} else if (command === 'check') {
  if (!fs.existsSync(target)) {
    console.error('No ./robots.txt found. Run: npx noclaudecrawler init');
    process.exitCode = 1;
  } else {
    const agents = flags.has('--all') ? Object.values(PROVIDERS).flat() : PROVIDERS.anthropic;
    const result = validateRobots(fs.readFileSync(target, 'utf8'), agents);
    if (result.ok) {
      console.log('✓ All supported AI crawler groups have explicit Disallow: / rules.');
    } else {
      console.error('Policy check failed:');
      for (const issue of result.issues) console.error(`- ${issue}`);
      process.exitCode = 1;
    }
  }
} else {
  console.error(`Unknown command: ${command}`);
  help();
  process.exitCode = 1;
}
