'use strict';

/*
 * DockWatch - your JavaScript goes in this file.
 *
 * STATIONS (the array of station objects) is defined in js/data.js and is
 * available here as a global.
 *
 * See README.md for the tasks. How you organise your code is up to you.
 */

// Badge text for each card state (see README, Task 1).
const STATE_LABELS = {
  available: 'Available',
  low: 'Low',
  empty: 'Empty',
  maintenance: 'Maintenance',
};

// The elements you will need.
const els = {
  search: document.getElementById('search'),
  district: document.getElementById('district'),
  rideable: document.getElementById('rideable'),
  sort: document.getElementById('sort'),
  list: document.getElementById('station-list'),
  cardTemplate: document.getElementById('station-card-template'),
  emptyState: document.getElementById('empty-state'),
  statCount: document.getElementById('stat-count'),
  statBikes: document.getElementById('stat-bikes'),
  statFill: document.getElementById('stat-fill'),
};

// TODO: Task 1 - render the station cards
// TODO: Task 3 - filtering and sorting
// TODO: Task 5 - summary and empty state
