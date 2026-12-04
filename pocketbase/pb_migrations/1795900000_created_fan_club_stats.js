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
  const date = (id, name) => ({
    "hidden": false,
    "id": id,
    "max": "",
    "min": "",
    "name": name,
    "presentable": false,
    "required": false,
    "system": false,
    "type": "date"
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
    "id": "pbc_3002000001",
    "name": "fan_club_stats",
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
      relation("relation3002000010", "fan", "pbc_2615713020"),
      relation("relation3002000011", "club", "pbc_1861980104"),
      number("number3002000012", "games"),
      number("number3002000013", "points"),
      number("number3002000014", "best_finish"),
      date("date3002000015", "first_played_at"),
      date("date3002000016", "last_played_at")
    ],
    "indexes": [
      "CREATE UNIQUE INDEX `idx_fan_club_stats_fan_club` ON `fan_club_stats` (`fan`, `club`)",
      "CREATE INDEX `idx_fan_club_stats_board` ON `fan_club_stats` (`club`, `points` DESC)"
    ]
  })

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_3002000001")
  return app.delete(collection)
})
