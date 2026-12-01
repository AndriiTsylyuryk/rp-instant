/// <reference path="../pb_data/types.d.ts" />
/**
 * Fields for the game creation wizard (manager cabinet):
 *  - games: home_team, opponent, stadium;
 *  - clubs: stadium (default for new games);
 *  - games.join_code is no longer required: a draft has no PIN yet, it is
 *    generated on publish. Unique only among published, unfinished games.
 */
migrate((app) => {
  const games = app.findCollectionByNameOrId("games")

  games.fields.add(new Field({
    "autogeneratePattern": "", "help": "", "hidden": false,
    "id": "text3003000001", "max": 60, "min": 0, "name": "home_team",
    "pattern": "", "presentable": false, "primaryKey": false,
    "required": false, "system": false, "type": "text"
  }))
  games.fields.add(new Field({
    "autogeneratePattern": "", "help": "", "hidden": false,
    "id": "text3003000002", "max": 60, "min": 0, "name": "opponent",
    "pattern": "", "presentable": false, "primaryKey": false,
    "required": false, "system": false, "type": "text"
  }))
  games.fields.add(new Field({
    "autogeneratePattern": "", "help": "", "hidden": false,
    "id": "text3003000003", "max": 80, "min": 0, "name": "stadium",
    "pattern": "", "presentable": false, "primaryKey": false,
    "required": false, "system": false, "type": "text"
  }))

  games.fields.getByName("join_code").required = false
  games.indexes = games.indexes.filter((i) => !i.includes("idx_games_join_code"))
  games.addIndex("idx_games_join_code", true, "join_code", "status != 'ended' AND join_code != ''")
  app.save(games)

  const clubs = app.findCollectionByNameOrId("clubs")
  clubs.fields.add(new Field({
    "autogeneratePattern": "", "help": "", "hidden": false,
    "id": "text3003000004", "max": 80, "min": 0, "name": "stadium",
    "pattern": "", "presentable": false, "primaryKey": false,
    "required": false, "system": false, "type": "text"
  }))
  app.save(clubs)
}, (app) => {
  const games = app.findCollectionByNameOrId("games")
  games.fields.removeByName("home_team")
  games.fields.removeByName("opponent")
  games.fields.removeByName("stadium")
  games.fields.getByName("join_code").required = true
  games.indexes = games.indexes.filter((i) => !i.includes("idx_games_join_code"))
  games.addIndex("idx_games_join_code", true, "join_code", "status != 'ended'")
  app.save(games)

  const clubs = app.findCollectionByNameOrId("clubs")
  clubs.fields.removeByName("stadium")
  app.save(clubs)
})
