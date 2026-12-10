'use strict';

function createGameQueue() {
  const tails = new Map();
  const reads = new Map();

  function enqueue(gameId, run) {
    const pending = (tails.get(gameId) || Promise.resolve()).then(run);
    const clear = () => { if (tails.get(gameId) === tail) tails.delete(gameId); };
    const tail = pending.then(clear, clear);
    tails.set(gameId, tail);
    return pending;
  }

  function invalidate(gameId) { reads.delete(gameId); }

  function write(gameId, run) {
    invalidate(gameId);
    return enqueue(gameId, run);
  }

  function read(gameId, key, run) {
    let requests = reads.get(gameId);
    if (!requests) reads.set(gameId, requests = new Map());
    if (requests.has(key)) return requests.get(key);
    const pending = run().finally(() => {
      requests.delete(key);
      if (!requests.size && reads.get(gameId) === requests) invalidate(gameId);
    });
    requests.set(key, pending);
    return pending;
  }

  return {enqueue, invalidate, write, read};
}

module.exports = {createGameQueue};
