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
| 1 bis 0, Q, R | Waffe ausrüsten |
| H | Einen Heiltrank trinken |
| Z | Mit dem Zombieherz einen Gegner als Wachhund binden |
| M | Die Karte ein- oder ausblenden |
| F | In Gelbe Vesper ein Omen einsetzen, im Lichtschacht eine Fackel entzünden |
| B | Bombe anvisieren, mit B oder der Leertaste werfen |
| ↑ / ↓ beim Zielen | Wurfweite erhöhen oder verringern |
| Esc | Zielen abbrechen |

Die Steuerung ist auch anklickbar. Monster reagieren auf Aktionen wie Laufen, Angreifen und Heilen. Drehungen kosten keinen Zug. Auf ausgewählten Etagen versiegelt ein Boss den Durchgang.

## Spielton

Der Ton startet bei der ersten Spielaktion. Oben kannst du ihn stummschalten oder die Lautstärke einstellen. Der Browser merkt sich beides für diese Modul-URL. Die Geräusche entstehen offline im Browser. Jede Waffe klingt anders. Im Lichtschacht hörst du Tropfen, in der Gelben Vesper ferne Glocken. Beim Wechsel in einen anderen Tab pausiert der Ton.

## Waffen und Relikte

Wähle die Waffe per Taste oder im Ausrüstungsgürtel und greife mit der Leertaste oder **Angriff** an. Schwert und neun Relikte stehen sofort bereit. Axt und Speer liegen in den ersten Beuteplätzen der entsprechenden Etagen. Alle zwölf Waffen können unbegrenzt oft eingesetzt werden. Ein Fehlschlag kostet einen Zug.

| Taste | Waffe | Wirkung |
| --- | --- | --- |
| 1 | Schwert | Schneller Hieb direkt vor dir |
| 2 | Streitaxt | Rundhieb nach vorn, links und rechts in zwei Zügen |
| 3 | Speer | Durchbohrt die ersten zwei Felder |
| 4 | Zahnorgel | Schießt eine Salve Backenzähne bis zu sechs Felder weit |
| 5 | Galgenhaken | Zieht ein Ziel heran und unterbindet den Gegenangriff |
| 6 | Höllenschlund | Verbrennt einen drei Felder langen Kegel |
| 7 | Donnerwirbel | Kettenblitz auf bis zu vier Gegner |
| 8 | Blutkelch | Entzieht Leben und heilt bis zu 6 LP |
| 9 | Totenglocke | Stößt Gegner ringsum bis zu zwei Felder entfernt zurück |
| 0 | Frostauge | Friert einen Gegner für drei Gegnerzüge ein |
| Q | Ketzerrad | Durchsägt eine Reihe auf dem Hin- und Rückweg |
| R | Hand Gottes | Vernichtet alle Gegner und Bosse im goldfarbenen Kartenbereich |

Die Hand Gottes erfasst die offene Raumfläche um dich herum, auch hinter dir. Mauerecken und schmale Türen begrenzen die Wirkung. In einem Gang reicht sie bis zur nächsten Kreuzung. Beim Ausrüsten siehst du die Zahl der betroffenen Gegner. Auch in älteren Spielständen sind alle freigeschalteten Waffen unbegrenzt nutzbar.

## Zombieherz

Du startest mit einem Zombieherz. Weitere Herzen liegen auf jeder Ebene im zweiten, fünften und jedem dritten weiteren Beuteplatz. Auch ältere Spielstände erhalten ein Herz.

Schau einen Gegner an und drücke **Z** oder tippe auf **Zombieherz**. Das Herz bindet den ersten Gegner bis zu vier Felder geradeaus. Im dunklen Lichtschacht reicht es nur ein Feld weit. Bosse widerstehen der Bindung. Nur eine erfolgreiche Bindung kostet ein Herz und einen Zug.

Dein Wachhund steht mit vollen Lebenspunkten auf. Er folgt dir auch über Treppen, greift Feinde in deiner Nähe an und fängt die Schläge direkt benachbarter Gegner ab. Sein Biss verursacht zwei Punkte mehr als sein früherer Angriff. Du bekommst Gold und Erfahrung für seine Siege. Deine Waffen und Bomben schaden ihm nicht.

Das schwebende Herz und der grüne Punkt auf der Karte markieren deinen Wachhund. Seine Lebenspunkte siehst du oben im Bild. Er bleibt im Spielstand gespeichert. Erst wenn er fällt, kannst du einen neuen Gegner binden.

## Bomben

Du beginnst mit drei Bomben. Weitere findest du bei jedem zweiten Beuteplatz, angefangen mit dem ersten auf jeder Etage. Mit **B** oder einem Klick auf **Bomben** zielst du bis zu fünf Felder geradeaus. Die Pfeiltasten ändern Wurfweite und Blickrichtung. Boden und Karte zeigen die Gefahrenzone. Zum Werfen drückst du **B**, die **Leertaste** oder **Werfen**. Nur der Wurf kostet einen Zug.

Die Explosion verursacht im Zentrum 18 Schaden, ein Feld entfernt 12 und zwei Felder entfernt 6. Sie breitet sich über begehbare Felder in den vier Hauptrichtungen aus und zerstört aktive Fallen. Mauern blockieren den direkten Weg. Bei kurzer Wurfweite trifft die Explosion auch die eigene Figur.

## Charaktere und Spielstände

Über **Charakter → Charakter erstellen** wählst du Name, Beruf und Dungeon. Der Wanderer erhält einen zusätzlichen Trank, die Schildwache 6 LP mehr, der Jäger verursacht einen Punkt mehr Schaden. Der Späher erleidet halben Fallenschaden und erhält doppelte Erfahrung beim Entschärfen.

Besiegte Gegner, geöffnete Truhen, entschärfte Fallen und der Abschluss einer Expedition geben Erfahrung. Stufe 2 erreichst du mit 20 EP. Jeder Aufstieg erhöht die Lebenspunkte um 3, jede zweite neue Stufe erhöht den Waffenschaden um 1. Mit 900 EP erreichst du Stufe 10.

- **Charakter** benennt deine Figur beim Speichern und legt eine Kopie mit Beruf, Erfahrung und Waffen an. **Auswählen** übernimmt sie für eine neue Expedition. Gold, Tränke und Lebenspunkte starten dann mit den Werten des gewählten Profils und Berufs.
- **Spielstände** speichert unter einem eigenen Namen die gesamte Expedition einschließlich Gegnern, Karte, Beute und Zugzähler. **Laden** setzt sie direkt fort. Jeder Speichervorgang erzeugt einen eigenen Eintrag.
- **Exportieren** sichert den aktuellen Charakter oder die aktuelle Expedition als JSON-Datei. Einzelne gespeicherte Einträge haben einen eigenen **Export**. **Importieren** fügt die Datei im passenden Bereich der Liste hinzu. Danach **Auswählen** oder **Laden** anklicken. Vollständige Spielstände benötigen dasselbe Dungeon-Profil mit identischer Konfiguration.

Der Browser speichert nach jeder Aktion automatisch für diese Modul-URL. Das Starten oder Laden einer Expedition ersetzt diesen automatischen Stand. Alte Expeditionen aus Version 1.0 werden mit der Figur Runa auf Stufe 1 fortgesetzt.

## Zwei weitere Welten

Die beiden Weltenschaltflächen unter der Ausrüstung öffnen die Einrichtung für jeweils drei Etagen. Die Pixelgrafiken und Abenteuer wurden für dieses Spiel entwickelt.

- **Gelbe Vesper** greift die apokalyptische Stimmung von [MÖRK BORG](https://www.morkborg.com/) auf. Unter der schwarzen Sonne durchquerst du Glockenhöfe mit Opferaltären. Alle 20 Züge schlägt eine Glocke. Je nach Fluchstufe richten Gegner 1 bis 3 Punkte mehr Schaden an. Glockenbüßer heilen sich bei jedem Angriff um 1 LP, solange der Fluch wirkt. Ab dem siebten Schlag kostet jedes Läuten zusätzlich 5 LP. Mit F verbrauchst du ein Omen und senkst den Fluch um bis zu zwei Stufen. Altäre enthalten weitere Omen. Besiege den Glockenwurm und birg das Siegel.
- **Lichtschacht** greift die Lichtknappheit und Schatzsuche aus [Shadowdark](https://www.thearcanelibrary.com/pages/shadowdark) auf. Die Fackel brennt in den Tropfsteingängen 30 Züge. Ohne Licht schrumpft die Sicht und Gegner verursachen einen Punkt mehr Schaden. Nachtzehrer bewegen sich im Licht jeden vierten Zug, im Dunkeln jeden Zug. Jede Etage beginnt mit einer brennenden Fackel und einer Reserve. Knochenhorte liefern Nachschub und 20 EP. Im letzten Gewölbe bewacht das Tiefenmaul das Grubenlicht.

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
