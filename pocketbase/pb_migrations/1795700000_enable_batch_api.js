/// <reference path="../pb_data/types.d.ts" />
/**
 * Batch API is off by default. The manager API saves a game's questions and
 * bumps bank counters in one atomic batch (max 20 questions + deletes).
 */
migrate((app) => {
  const settings = app.settings()
  settings.batch.enabled = true
  settings.batch.maxRequests = 50
  app.save(settings)
}, (app) => {
  const settings = app.settings()
  settings.batch.enabled = false
  app.save(settings)
})
