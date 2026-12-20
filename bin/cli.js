#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { generateRobots, validateRobots, PROVIDERS } = require("../src");

const args = process.argv.slice(2);
const command = args[0] || "help";
const flags = new Set(args.slice(1));
const target = path.resolve(process.cwd(), "robots.txt");

function help() {
  console.log(`
NoClaude — AI Crawler Policy Toolkit

Usage:
  noclaude init [--all] [--force]
  noclaude check [--all]
  noclaude list
  noclaude help

Commands:
  init    Generate a robots.txt policy
  check   Validate crawler blocking rules
  list    List supported AI crawler user agents
  help    Display this help message

Options:
  --all     Include all supported providers
  --force   Replace an existing robots.txt file

Important:
  robots.txt provides voluntary crawler instructions.
  It cannot prevent non-compliant scraping or control
  crawling of GitHub.com.
`);
}

if (command === "help" || command === "--help" || command === "-h") {
  help();
} else if (command === "list") {
  for (const [provider, bots] of Object.entries(PROVIDERS)) {
    console.log(`${provider}: ${bots.join(", ")}`);
  }
} else if (command === "init") {
  if (fs.existsSync(target) && !flags.has("--force")) {
    console.error("robots.txt already exists. Use --force to replace it.");
    process.exitCode = 1;
  } else {
    const selected = flags.has("--all")
      ? Object.keys(PROVIDERS)
      : ["anthropic"];
    fs.writeFileSync(target, generateRobots(selected), "utf8");
    console.log(`Created ${target}`);
    console.log(`Included: ${selected.join(", ")}`);
    console.log("Review the file before deploying it to your website root.");
  }
} else if (command === "check") {
  if (!fs.existsSync(target)) {
    console.error("No ./robots.txt found. Run: npx noclaudecrawler init");
    process.exitCode = 1;
  } else {
    const agents = flags.has("--all")
      ? Object.values(PROVIDERS).flat()
      : PROVIDERS.anthropic;
    const result = validateRobots(fs.readFileSync(target, "utf8"), agents);
    if (result.ok) {
      console.log(
        "✓ All supported AI crawler groups have explicit Disallow: / rules.",
      );
    } else {
      console.error("Policy check failed:");
      for (const issue of result.issues) console.error(`- ${issue}`);
      process.exitCode = 1;
    }
  }
} else {
  console.error(`Unknown command: ${command}`);
  help();
  process.exitCode = 1;
}
