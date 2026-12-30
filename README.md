# Into the Dungeon

Ein rundenbasierter 3D-Dungeon-Crawler in eigener Pixelgrafik. Erkunde fünf Dungeon-Profile, entschärfe Fallen, sammle Beute und besiege die Wächter der Gewölbe.

## Start im Lesezeichen-Hub

Im Hub **Hinzufügen → Lokales Modul** wählen, eine Gruppe auswählen und den Ordner `C:\Users\winzi\Documents\git\into_the_dungeon` angeben. Der Hub erzeugt ein Start-Lesezeichen für `index.html`. Außerhalb des Hubs lässt sich die Datei auch direkt in einem Browser öffnen. Das Spiel benötigt keinen Build, keine externen Dienste und keine Netzwerkverbindung.

## Spielen

| Taste | Aktion |
| --- | --- |
| ↑ / ↓ | Ein Feld vorwärts / rückwärts gehen |
| ← / → | Um 90° drehen |
| Leertaste | Mit der ausgerüsteten Waffe angreifen |
| E | Truhe öffnen, benachbarte Falle entschärfen oder Durchgang benutzen |
| 1 / 2 / 3 | Schwert, Streitaxt oder Speer ausrüsten |
| H | Einen Heiltrank trinken |
| M | Die Karte ein- oder ausblenden |
| F | In Gelbe Vesper ein Omen einsetzen, im Lichtschacht eine Fackel entzünden |

Die Steuerung ist auch anklickbar. Monster reagieren auf Aktionen wie Laufen, Angreifen und Heilen. Drehungen kosten keinen Zug. Das Schwert ist von Beginn an verfügbar, die Axt verbraucht für hohen Schaden zwei Züge und der Speer trifft bis zu zwei Felder weit. Waffen und Heiltränke liegen in Truhen. Auf ausgewählten Etagen ist der Durchgang versiegelt, solange der Aschenkönig lebt.

## Charaktere und Spielstände

Über **Charakter → Charakter erstellen** wählst du Name, Beruf und Dungeon. Der Wanderer erhält einen zusätzlichen Trank, die Schildwache 6 LP mehr, der Jäger verursacht einen Punkt mehr Schaden. Der Späher erleidet halben Fallenschaden und erhält doppelte Erfahrung beim Entschärfen.

Besiegte Gegner, geöffnete Truhen, entschärfte Fallen und der Abschluss einer Expedition geben Erfahrung. Stufe 2 erreichst du mit 20 EP. Jeder Aufstieg erhöht die Lebenspunkte um 3, jede zweite neue Stufe erhöht den Waffenschaden um 1. Mit 900 EP erreichst du Stufe 10.

- **Charakter** benennt deine Figur beim Speichern und legt eine Kopie mit Beruf, Erfahrung und Waffen an. **Auswählen** übernimmt sie für eine neue Expedition. Gold, Tränke und Lebenspunkte starten dann mit den Werten des gewählten Profils und Berufs.
- **Spielstände** speichert unter einem eigenen Namen die gesamte Expedition einschließlich Gegnern, Karte, Beute und Zugzähler. **Laden** setzt sie direkt fort. Jeder Speichervorgang erzeugt einen eigenen Eintrag.
- **Exportieren** sichert den aktuellen Charakter oder die aktuelle Expedition als JSON-Datei. Einzelne gespeicherte Einträge haben einen eigenen **Export**. **Importieren** fügt die Datei im passenden Bereich der Liste hinzu. Danach **Auswählen** oder **Laden** anklicken. Vollständige Spielstände benötigen dasselbe Dungeon-Profil mit identischer Konfiguration.

Der Browser speichert nach jeder Aktion automatisch für diese Modul-URL. Das Starten oder Laden einer Expedition ersetzt diesen automatischen Stand. Alte Expeditionen aus Version 1.0 werden mit der Figur Runa auf Stufe 1 fortgesetzt.

## Zwei weitere Welten

Unter **Spiel einrichten → Dungeon-Profil** stehen zwei eigene Kampagnen mit jeweils drei Etagen zur Auswahl. Die Pixelgrafiken und Abenteuer wurden für dieses Spiel entwickelt.

- **Gelbe Vesper** greift die apokalyptische Stimmung von [MÖRK BORG](https://www.morkborg.com/) auf. Alle 20 Züge schlägt eine Glocke. Je nach Fluchstufe richten Gegner 1 bis 3 Punkte mehr Schaden an. Ab dem siebten Schlag kostet jedes Läuten zusätzlich 5 LP. Mit F verbrauchst du ein Omen und senkst den Fluch um bis zu zwei Stufen. Truhen enthalten weitere Omen. Besiege den Glockenwurm und birg das Siegel.
- **Lichtschacht** greift die Lichtknappheit und Schatzsuche aus [Shadowdark](https://www.thearcanelibrary.com/pages/shadowdark) auf. Eine Fackel brennt hier 30 Spielzüge. Ohne Licht schrumpft die Sicht und Gegner verursachen einen Punkt mehr Schaden. Jede Etage beginnt mit einer brennenden Fackel und einer Reserve. Truhen liefern Nachschub und 20 EP. Im letzten Gewölbe bewacht das Tiefenmaul das Grubenlicht.

## Eigene Dungeon-Profile

In [config.js](config.js) stehen fünf Profile. Weitere Profile können unter `profiles` ergänzt werden. Jedes Profil erhält einen Namen, eine Beschreibung, Startwerte und ein Array von Etagen. `defaultProfile` wählt das Profil für den ersten Start.

| Einstellung | Bedeutung |
| --- | --- |
| `health`, `potions`, `heal`, `rest` | Maximale Lebenspunkte, Starttränke, Heilung pro Trank und Heilung bei einem Etagenwechsel |
| `floors` | 1 bis 20 Etagen in ihrer Spielreihenfolge |
| `width`, `height` | Kartenmaße von 11 bis 51 Feldern, gerade Werte werden auf die nächste ungerade Zahl gesetzt |
| `rooms`, `loops` | Versuche für zusätzliche Räume und gewünschte Querverbindungen |
| `monsters`, `treasures`, `traps`, `torches` | Anzahl der Objekte, soweit passende Felder frei sind |
| `enemies` | Monsterauswahl: `rat`, `skeleton`, `slime`, `sentinel`. Wiederholungen erhöhen die Ziehungswahrscheinlichkeit. |
| `weapon` | Garantierte Waffe in der Starttruhe. Für neue Funde `axe` oder `spear` verwenden. |
| `theme` | `ember`, `moss` und `iron` ändern die Farbpalette. `gallows` aktiviert zusätzlich den Fluch, `ink` den Fackelverbrauch. |
| `boss` | Bei `true` sperrt der Boss der jeweiligen Welt den Durchgang. |

Ein Seed und ein Profil erzeugen dieselben Karten und Startverteilungen. Lässt man das Seed-Feld leer, wählt das Spiel einen zufälligen Seed. Änderungen an einem Profil werden beim Neuladen eingelesen und starten für dieses Profil einen neuen Spielstand.
