/// <reference path="../pb_data/types.d.ts" />
/**
 * The game engine writes a whole round's answers (up to ~2000) and, at the end, every
 * player's score in batches of BATCH_SIZE (sendInBatches in apps/api/src/repo/pb.ts): 50 requests
 * a batch would mean 40 round trips a round.
 */
migrate((app) => {
  const settings = app.settings()
  settings.batch.maxRequests = 500
  settings.batch.timeout = 10
  app.save(settings)
}, (app) => {
  const settings = app.settings()
  settings.batch.maxRequests = 50
  settings.batch.timeout = 3
  app.save(settings)
})
