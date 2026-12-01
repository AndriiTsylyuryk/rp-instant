/// <reference path="../pb_data/types.d.ts" />
/**
 * games.screen_token: an unguessable token for the arena screen (/screen/:token).
 * The screen no longer opens with the short join code, which is easy to brute-force.
 *
 *  - new games: PB generates 24 characters [A-Za-z0-9] itself (autogeneratePattern);
 *  - existing games: backfilled once below;
 *  - the games collection rules are null, so only the API (superuser) can read the token.
 */
migrate((app) => {
  const collection = app.findCollectionByNameOrId("games")

  collection.fields.add(new Field({
    "autogeneratePattern": "[A-Za-z0-9]{24}",
    "help": "",
    "hidden": false,
    "id": "text3002000001",
    "max": 24,
    "min": 24,
    "name": "screen_token",
    "pattern": "^[A-Za-z0-9]{24}$",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  collection.addIndex("idx_games_screen_token", true, "screen_token", "screen_token != ''")
  app.save(collection)

  // Backfill: games created earlier have no token yet.
  for (const game of app.findAllRecords("games")) {
    if (!game.getString("screen_token")) {
      game.set("screen_token", $security.randomString(24))
      app.saveNoValidate(game)
    }
  }
}, (app) => {
  const collection = app.findCollectionByNameOrId("games")
  collection.removeIndex("idx_games_screen_token")
  collection.fields.removeByName("screen_token")
  return app.save(collection)
})
