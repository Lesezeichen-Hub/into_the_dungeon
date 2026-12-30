# Into the Dungeon

Ein rundenbasierter 3D-Dungeon-Crawler in eigener Pixelgrafik. Durchsuche die Tiefen von Aschengrund, entschärfe Fallen, sammle Beute und berge die Krone. Vier Monstertypen und der Aschenkönig verteidigen die Gewölbe.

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

Die Steuerung ist auch anklickbar. Monster reagieren auf Aktionen wie Laufen, Angreifen und Heilen. Drehungen kosten keinen Zug. Das Schwert ist von Beginn an verfügbar, die Axt verbraucht für hohen Schaden zwei Züge und der Speer trifft bis zu zwei Felder weit. Waffen und Heiltränke liegen in Truhen. Auf ausgewählten Etagen ist der Durchgang versiegelt, solange der Aschenkönig lebt.

Der Browser speichert den letzten Spielstand für diese Modul-URL. **Spiel einrichten** startet auf Wunsch eine neue Expedition und ersetzt den bisherigen Stand.

## Eigene Dungeon-Profile

In [config.js](config.js) stehen drei Profile: **Aschengrund**, **Kleine Gruft** und **Eisenfinsternis**. Weitere Profile können unter `profiles` ergänzt werden. Jedes Profil erhält einen Namen, eine Beschreibung, Startwerte und ein Array von Etagen. `defaultProfile` wählt das Profil für den ersten Start.

| Einstellung | Bedeutung |
| --- | --- |
| `health`, `potions`, `heal`, `rest` | Maximale Lebenspunkte, Starttränke, Heilung pro Trank und Heilung bei einem Etagenwechsel |
| `floors` | 1 bis 20 Etagen in ihrer Spielreihenfolge |
| `width`, `height` | Kartenmaße von 11 bis 51 Feldern, gerade Werte werden auf die nächste ungerade Zahl gesetzt |
| `rooms`, `loops` | Versuche für zusätzliche Räume und gewünschte Querverbindungen |
| `monsters`, `treasures`, `traps`, `torches` | Anzahl der Objekte, soweit passende Felder frei sind |
| `enemies` | Monsterauswahl: `rat`, `skeleton`, `slime`, `sentinel`. Wiederholungen erhöhen die Ziehungswahrscheinlichkeit. |
| `weapon` | Garantierte Waffe in der Starttruhe. Für neue Funde `axe` oder `spear` verwenden. |
| `theme` | Stein- und Lichtpalette: `ember`, `moss` oder `iron` |
| `boss` | Bei `true` erscheint der Aschenkönig und sperrt den Durchgang. |

Ein Seed und ein Profil erzeugen dieselben Karten und Startverteilungen. Lässt man das Seed-Feld leer, wählt das Spiel einen zufälligen Seed. Änderungen an einem Profil werden beim Neuladen eingelesen und starten für dieses Profil einen neuen Spielstand.
