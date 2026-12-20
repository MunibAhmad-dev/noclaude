'use strict';

const { PROVIDERS } = require('./providers');
const { generateRobots, parseGroups, validateRobots } = require('./robots');

module.exports = { PROVIDERS, generateRobots, parseGroups, validateRobots };
