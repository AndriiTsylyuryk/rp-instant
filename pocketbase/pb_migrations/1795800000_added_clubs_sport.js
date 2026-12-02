/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const clubs = app.findCollectionByNameOrId("clubs")
  clubs.fields.add(new Field({
    "help": "", "hidden": false, "id": "select3003000005", "maxSelect": 1,
    "name": "sport", "presentable": false, "required": false, "system": false,
    "type": "select",
    "values": ["football", "basketball", "volleyball", "handball", "floorball", "ice_hockey"]
  }))
  app.save(clubs)
}, (app) => {
  const clubs = app.findCollectionByNameOrId("clubs")
  clubs.fields.removeByName("sport")
  app.save(clubs)
})
