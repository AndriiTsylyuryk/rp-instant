/// <reference path="../pb_data/types.d.ts" />
/**
 * games.attendance: how many people were in the arena, typed in by the manager after the game.
 * The engagement score (players / attendance) is worked out where it is shown, so it is never stale.
 */
migrate((app) => {
  const games = app.findCollectionByNameOrId("games")

  games.fields.add(new Field({
    "hidden": false,
    "id": "number3005000001", "max": null, "min": 0,
    "name": "attendance", "onlyInt": true,
    "presentable": false, "required": false, "system": false, "type": "number"
  }))
  app.save(games)
}, (app) => {
  const games = app.findCollectionByNameOrId("games")
  games.fields.removeByName("attendance")
  app.save(games)
})
