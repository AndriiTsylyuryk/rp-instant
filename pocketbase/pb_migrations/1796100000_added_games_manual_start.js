/// <reference path="../pb_data/types.d.ts" />
/**
 * games.manual_start: the manager starts the game by hand (start-now) instead of at a set time.
 *
 * Every game now has a `starts_at`, because it is what orders the games list. For a manual game
 * it is only the planned day (the wizard sends noon, so the day is the same in every time zone):
 * the API reads such a game as having no start time, so the placeholder never starts anything.
 * start-now writes the real start and clears the flag.
 */
migrate((app) => {
  const games = app.findCollectionByNameOrId("games")

  games.fields.add(new Field({
    "help": "", "hidden": false,
    "id": "bool3004000001", "name": "manual_start",
    "presentable": false, "required": false, "system": false, "type": "bool"
  }))
  app.save(games)
}, (app) => {
  const games = app.findCollectionByNameOrId("games")
  games.fields.removeByName("manual_start")
  app.save(games)
})
