/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const number = (id, name) => ({
    "hidden": false,
    "id": id,
    "max": null,
    "min": 0,
    "name": name,
    "onlyInt": true,
    "presentable": false,
    "required": false,
    "system": false,
    "type": "number"
  })
  const relation = (id, name, collectionId) => ({
    "cascadeDelete": true,
    "collectionId": collectionId,
    "hidden": false,
    "id": id,
    "maxSelect": 1,
    "minSelect": 0,
    "name": name,
    "presentable": false,
    "required": true,
    "system": false,
    "type": "relation"
  })

  const collection = new Collection({
    "id": "pbc_3003000001",
    "name": "game_stats",
    "type": "base",
    "listRule": null,
    "viewRule": null,
    "createRule": null,
    "updateRule": null,
    "deleteRule": null,
    "fields": [
      {
        "autogeneratePattern": "[a-z0-9]{15}",
        "hidden": false,
        "id": "text3208210256",
        "max": 15,
        "min": 15,
        "name": "id",
        "pattern": "^[a-z0-9]+$",
        "presentable": false,
        "primaryKey": true,
        "required": true,
        "system": true,
        "type": "text"
      },
      relation("relation3003000010", "game", "pbc_879072730"),
      relation("relation3003000011", "club", "pbc_1861980104"),
      number("number3003000012", "played"),
      number("number3003000013", "signed_up"),
      number("number3003000014", "right_total"),
      number("number3003000015", "question_count"),
      {
        "hidden": false,
        "id": "json3003000016",
        "maxSize": 0,
        "name": "questions",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "json"
      }
    ],
    "indexes": [
      "CREATE UNIQUE INDEX `idx_game_stats_game` ON `game_stats` (`game`)",
      "CREATE INDEX `idx_game_stats_club` ON `game_stats` (`club`)"
    ]
  })

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_3003000001")
  return app.delete(collection)
})
