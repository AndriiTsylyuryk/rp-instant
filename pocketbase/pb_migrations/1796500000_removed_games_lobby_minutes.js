/// <reference path="../pb_data/types.d.ts" />
/**
 * games.lobby_minutes held the length of the fixed countdown before the quiz (3 minutes).
 * There is no such countdown any more: the big screen and the phones count down to `starts_at`
 * however far away it is, and "start now" starts the quiz 10 s after the press.
 */
migrate((app) => {
  const games = app.findCollectionByNameOrId("games")
  games.fields.removeByName("lobby_minutes")
  app.save(games)
}, (app) => {
  const games = app.findCollectionByNameOrId("games")
  // Optional on the way back: rows saved without it would not pass a required field.
  games.fields.add(new Field({
    "help": "", "hidden": false,
    "id": "number4048563411", "name": "lobby_minutes",
    "max": 30, "min": 1, "onlyInt": false,
    "presentable": false, "required": false, "system": false, "type": "number"
  }))
  app.save(games)
})
