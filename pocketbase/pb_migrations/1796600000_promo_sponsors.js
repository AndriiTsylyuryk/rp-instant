/// <reference path="../pb_data/types.d.ts" />
/**
 * Promo questions (kind "promo": no right answer, no points) open a game, and each has its own
 * sponsor: quiz_questions.sponsor_name and sponsor_logo, served at /api/files/quiz_questions/...
 * The game-wide games.sponsor_name and sponsor_logo were never filled in and go.
 * game_stats.promos keeps how the answers to each promo split, saved when the game ends.
 */
migrate((app) => {
  const questions = app.findCollectionByNameOrId("quiz_questions")
  questions.fields.add(new Field({
    "hidden": false, "id": "text3006000001", "name": "sponsor_name",
    "max": 60, "min": 0, "pattern": "", "autogeneratePattern": "",
    "presentable": false, "primaryKey": false, "required": false, "system": false, "type": "text"
  }))
  questions.fields.add(new Field({
    "hidden": false, "id": "file3006000002", "name": "sponsor_logo",
    "maxSelect": 1, "maxSize": 524288,
    // The same list as LOGO_TYPES in packages/shared/src/question-schema.ts.
    "mimeTypes": ["image/png", "image/jpeg", "image/webp", "image/svg+xml"],
    "protected": false, "thumbs": [],
    "presentable": false, "required": false, "system": false, "type": "file"
  }))
  app.save(questions)

  const games = app.findCollectionByNameOrId("games")
  games.fields.removeByName("sponsor_name")
  games.fields.removeByName("sponsor_logo")
  app.save(games)

  const stats = app.findCollectionByNameOrId("game_stats")
  stats.fields.add(new Field({
    "hidden": false, "id": "json3006000003", "name": "promos", "maxSize": 0,
    "presentable": false, "required": false, "system": false, "type": "json"
  }))
  app.save(stats)
}, (app) => {
  const questions = app.findCollectionByNameOrId("quiz_questions")
  questions.fields.removeByName("sponsor_name")
  questions.fields.removeByName("sponsor_logo")
  app.save(questions)

  const games = app.findCollectionByNameOrId("games")
  games.fields.add(new Field({
    "hidden": false, "id": "text3196141030", "name": "sponsor_name",
    "max": 0, "min": 0, "pattern": "", "autogeneratePattern": "",
    "presentable": false, "primaryKey": false, "required": false, "system": false, "type": "text"
  }))
  games.fields.add(new Field({
    "hidden": false, "id": "file70048243", "name": "sponsor_logo",
    "maxSelect": 0, "maxSize": 0, "mimeTypes": ["image/jpeg", "image/png"],
    "protected": false, "thumbs": [],
    "presentable": false, "required": false, "system": false, "type": "file"
  }))
  app.save(games)

  const stats = app.findCollectionByNameOrId("game_stats")
  stats.fields.removeByName("promos")
  app.save(stats)
})
