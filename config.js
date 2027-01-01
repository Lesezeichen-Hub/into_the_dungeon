// Profile stehen im Spielmenü. Die Etagen dürfen je Profil unterschiedlich lang sein.
window.DUNGEON_CONFIG = {
  defaultProfile: "aschengrund",
  // Probabilities per floor (first two) and per eligible creature, 0 to 1.
  depths:{portalChance:.14,eventChance:.32,strainChance:.14},
  // Shuffle once per ten floors. Use a subset, one fixed effect or [] for none.
  phenomena:["moon","hunt","gold","silence","rain","parade","night","hunger","grave","skin"],
  // Extra encounters by profile and one-based floor, outside legacy save signatures.
  encounters:{
    aschengrund:{3:"troll"},finsternis:{2:"krampus"},wurzeldom:{2:"centaur"},
    tiefen:{2:"krampus",5:"fenrir"},nachtlande:{2:"medusa",5:"minotaur",9:"baphomet"}
  },
  profiles: {
    sanctums:{
      name:"Domänen der Mythen",
      description:"Acht Bossdomänen vom Kirchenschiff bis zum Sternenschrein. Im Gottmodus kannst du die Startebene wählen.",
      health:44,potions:4,heal:16,rest:16,
      floors:[
        ["Kathedrale des Baphomet","baphomet"],["Krampus’ Almhütte","krampus"],
        ["Steinbruch des Bergtrolls","troll"],["Jagdhain des Zentauren","centaur"],
        ["Skulpturengarten der Medusa","medusa"],["Labyrinth des Minotaurus","minotaur"],
        ["Fenrirs Frostpass","fenrir"],["Sternenschrein des Tiefenorakels","oracle"]
      ].map(([name,boss],i)=>({
        name,boss,sanctum:true,theme:"iron",width:21,height:21,rooms:4,loops:6,monsters:5+i,treasures:6,
        traps:2+Math.floor(i/2),torches:9,enemies:["rat","skeleton","slime","sentinel"],weapon:["axe","spear"][i]
      }))
    },
    abgruende:{
      name:"Zehn Abgründe",
      description:"Durch Fleischkathedrale, Kristallmine und Sternenwarte bis in den Schlund. Auf jeder Ebene wartet ein anderes Unheil.",
      health:42,potions:4,heal:16,rest:13,
      floors:[
        ["Kathedrale des roten Herzens","ichor"],["Endlose Bibliothek","stacks"],
        ["Spinnenreich","web"],["Verlassene Mine","mine","troll"],
        ["Knochenpalast","ossuary"],["Wald der Leuchtpilze","spores"],
        ["Sternenobservatorium","stars","oracle"],["Höllenschmiede","foundry"],
        ["Umgekehrte Kathedrale","inverted","baphomet"],["Der Schlund","gulletHall",true]
      ].map(([name,architecture,boss],i)=>({
        name,architecture,boss,theme:"iron",width:21,height:21,rooms:7,loops:9,monsters:6+i,treasures:6,
        traps:3+Math.floor(i/3),torches:i===6?3:7,enemies:["rat","skeleton","slime","sentinel"],weapon:["axe","spear"][i]
      }))
    },
    sagen:{
      name:"Sagenkrypten",
      description:"Acht Jagdgründe, acht Bosse. Weiche ihren angekündigten Angriffen aus. Im siebten Gewölbe träumt das Tiefenorakel.",
      health:42,potions:4,heal:16,rest:16,
      floors:[
        ["Der Knochenpass","bones","troll"],["Die ewige Jagd","woods","centaur"],
        ["Die lange Winternacht","ice","krampus"],["Der versteinerte Hof","glass","medusa"],
        ["Das Labyrinth aus Eisen","prison","minotaur"],["Der Riss am Weltenrand","abyss","fenrir"],
        ["Der Schlaf unter den Sternen","tentacles","oracle"],["Der Sabbat der Asche","flesh","baphomet"]
      ].map(([name,architecture,boss],i)=>({
        name,architecture,boss,theme:"iron",width:19,height:21,monsters:5+i,treasures:6,
        traps:2+Math.floor(i/2),torches:7,enemies:["rat","skeleton","slime","sentinel"],weapon:["axe","spear"][i]
      }))
    },
    tiefen: {
      name: "Lebende Tiefen",
      description: "Sieben Etagen vom verlassenen Festsaal bis in den Bauch der Bestie. Im Eis schlafen Wachen, zwischen Baumriesen tanzen Glühwürmchen.",
      health: 38, potions: 4, heal: 15, rest: 10,
      floors: [
        ["Das letzte Gastmahl","feast"], ["Der Reifbruch","ice"], ["Der tote Hain","woods"],
        ["Die verbotenen Schriften","library"], ["Der endlose Sturz","abyss"],
        ["Das Schiff der Gebeine","bones"], ["Die hungernden Pforten","flesh"]
      ].map(([name,architecture],i)=>({
        name, architecture, width:17, height:19, theme:"iron", monsters:7+i, treasures:5,
        traps:3, torches:[8,4,3,7,5,8,5][i], enemies:["rat","slime","skeleton","sentinel"],
        weapon:["axe","spear"][i], boss:i===3||i===6
      }))
    },
    nachtlande: {
      name: "Die Nachtlande",
      description: "Zehn Bauwerke, von der gläsernen Kathedrale bis zur verlassenen Stadt. Goldene Treppen führen mit E auf die Galerien.",
      health: 40, potions: 4, heal: 16, rest: 12,
      floors: [
        ["Dom der neun Sonnen","glass"], ["Der Myzelhain","forest"], ["Der schwarze Spiegel","lake"],
        ["Das Pendel","prison"], ["Ossuarium","bones"], ["Die schlafende Bestie","flesh"],
        ["Archiv der Ketzer","library"], ["Brücke der Verdammten","abyss"],
        ["Das Mahl der Namenlosen","feast"], ["Die leere Stadt","city"]
      ].map(([name,architecture],i)=>({
        name, architecture, width:15, height:17, theme:"iron", ceiling:4,
        monsters:6+i, treasures:5, traps:3, torches:8, enemies:["rat","slime","skeleton","sentinel"],
        weapon:["axe","spear"][i], boss:[3,6,9].includes(i)
      }))
    },
    wurzeldom: {
      name: "Wurzeldom",
      description: "Drei hohe Säulenhallen unter dem Wald. Folge den leuchtenden Pilzen bis in das Herz des Wurzelgeflechts.",
      health: 36, potions: 3, heal: 14, rest: 8,
      floors: [
        { name: "Die Sporenbasilika", theme: "moss", ceiling: 3, growth: "fungi", hall: true, width: 23, height: 23, rooms: 7, loops: 9, monsters: 9, treasures: 6, traps: 4, torches: 9, enemies: ["slime","rat","skeleton"], weapon: "axe" },
        { name: "Die wandelnden Bäume", theme: "moss", ceiling: 4, growth: "roots", hall: true, width: 25, height: 25, rooms: 8, loops: 10, monsters: 12, treasures: 7, traps: 6, torches: 12, enemies: ["faceless","rat","sentinel"], weapon: "spear" },
        { name: "Das Herz des Urwalds", theme: "moss", ceiling: 5, growth: "wild", hall: true, width: 27, height: 27, rooms: 10, loops: 12, monsters: 16, treasures: 8, traps: 7, torches: 14, enemies: ["jaws","slime","sentinel"], boss: true },
      ],
    },
    aschengrund: {
      name: "Aschengrund",
      description: "Vier Etagen mit zunehmender Gefahr, vom alten Tor bis zur Kronenkammer.",
      health: 32, potions: 2, heal: 13, rest: 10,
      floors: [
        { name: "Die Vorkammer", width: 19, height: 17, rooms: 7, loops: 9, monsters: 7, treasures: 5, traps: 4, torches: 18, theme: "ember", enemies: ["rat", "rat", "skeleton"], weapon: "axe" },
        { name: "Die versunkenen Gewölbe", width: 21, height: 19, rooms: 6, loops: 13, monsters: 11, treasures: 6, traps: 6, torches: 17, theme: "moss", enemies: ["rat", "skeleton", "slime"], weapon: "spear" },
        { name: "Die Hallen der Schlacke", width: 23, height: 19, rooms: 9, loops: 14, monsters: 14, treasures: 7, traps: 9, torches: 21, theme: "iron", enemies: ["skeleton", "slime", "sentinel"] },
        { name: "Die Kronenkammer", width: 23, height: 21, rooms: 10, loops: 15, monsters: 15, treasures: 8, traps: 9, torches: 23, theme: "ember", enemies: ["skeleton", "slime", "sentinel"], boss: true },
      ],
    },
    vesper: {
      name: "Gelbe Vesper",
      description: "Der Glockenwurm läutet das Ende ein. Alle 20 Züge wächst sein Fluch bis zum siebten Schlag. Öffne Reliquien und nutze Omen (F), um die Glocke zurückzudrehen.",
      health: 31, potions: 2, heal: 14, rest: 6,
      floors: [
        { name: "Der Hof der Büßer", width: 17, height: 15, rooms: 5, loops: 5, monsters: 7, treasures: 5, traps: 4, torches: 10, theme: "gallows", enemies: ["rat", "skeleton"], weapon: "axe" },
        { name: "Die Schwefelkapelle", width: 19, height: 17, rooms: 5, loops: 7, monsters: 10, treasures: 5, traps: 6, torches: 9, theme: "gallows", enemies: ["slime", "skeleton"], weapon: "spear" },
        { name: "Der letzte Glockenstuhl", width: 21, height: 17, rooms: 6, loops: 7, monsters: 12, treasures: 6, traps: 7, torches: 8, theme: "gallows", enemies: ["slime", "sentinel"], boss: true },
      ],
    },
    schacht: {
      name: "Lichtschacht",
      description: "Deine Fackel brennt 30 Züge. Truhen liefern Ersatz und besonders viel Erfahrung. Entzünde mit F die nächste Fackel. Im Dunkeln lauert das Tiefenmaul.",
      health: 30, potions: 2, heal: 13, rest: 5,
      floors: [
        { name: "Die blinde Pforte", width: 17, height: 15, rooms: 5, loops: 7, monsters: 6, treasures: 6, traps: 4, torches: 5, theme: "ink", enemies: ["rat", "rat", "slime"], weapon: "axe" },
        { name: "Das Beinhaus", width: 19, height: 17, rooms: 4, loops: 9, monsters: 9, treasures: 6, traps: 6, torches: 5, theme: "ink", enemies: ["skeleton", "slime"], weapon: "spear" },
        { name: "Der Schlund unter dem See", width: 21, height: 19, rooms: 4, loops: 8, monsters: 11, treasures: 7, traps: 7, torches: 4, theme: "ink", enemies: ["slime", "sentinel"], boss: true },
      ],
    },
    gruft: {
      name: "Kleine Gruft",
      description: "Zwei kurze Etagen mit mehr Vorräten. Ideal zum Einstieg.",
      health: 38, potions: 3, heal: 17, rest: 12,
      floors: [
        { name: "Das alte Tor", width: 13, height: 13, rooms: 5, loops: 6, monsters: 4, treasures: 4, traps: 2, torches: 12, theme: "ember", enemies: ["rat", "skeleton"], weapon: "axe" },
        { name: "Das Moosgrab", width: 15, height: 13, rooms: 5, loops: 8, monsters: 6, treasures: 5, traps: 3, torches: 14, theme: "moss", enemies: ["rat", "skeleton", "slime"], boss: true, weapon: "spear" },
      ],
    },
    finsternis: {
      name: "Eisenfinsternis",
      description: "Drei große, schwach beleuchtete Etagen mit knapper Heilung und vielen Fallen.",
      health: 28, potions: 1, heal: 11,
      floors: [
        { name: "Die kalte Wache", width: 23, height: 19, rooms: 6, loops: 5, monsters: 12, treasures: 6, traps: 9, torches: 9, theme: "iron", enemies: ["rat", "skeleton"], weapon: "axe" },
        { name: "Die Lauer", width: 25, height: 21, rooms: 5, loops: 7, monsters: 17, treasures: 7, traps: 12, torches: 9, theme: "moss", enemies: ["skeleton", "slime", "sentinel"], weapon: "spear" },
        { name: "Der schwarze Thron", width: 27, height: 23, rooms: 6, loops: 8, monsters: 20, treasures: 8, traps: 15, torches: 10, theme: "iron", enemies: ["skeleton", "sentinel", "slime"], boss: true },
      ],
    },
  },
};
