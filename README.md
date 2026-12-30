# Into the Dungeon

Ein rundenbasierter 3D-Dungeon-Crawler in eigener Pixelgrafik. Erkunde sieben Dungeon-Profile, entschärfe Fallen, sammle Beute und besiege die Wächter der Gewölbe.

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
| I | Inventar, Ausrüstung und Talentbaum öffnen |
| G | Gefolge benennen, füttern und befehligen |
| U | Umgebung untersuchen, handeln, opfern oder warten |
| L | Gegner mit Lärm an deine aktuelle Position locken |
| M | Die Karte ein- oder ausblenden |
| F | In Gelbe Vesper ein Omen einsetzen, im Lichtschacht eine Fackel entzünden |
| B | Bombe anvisieren, mit B oder der Leertaste werfen |
| ↑ / ↓ beim Zielen | Wurfweite erhöhen oder verringern |
| Esc | Zielen abbrechen |

Die Steuerung ist auch anklickbar. Monster reagieren auf Aktionen wie Laufen, Angreifen und Heilen. Drehungen kosten keinen Zug. Auf ausgewählten Etagen versiegelt ein Boss den Durchgang.

## Spielmodi und Editor

Unter **Spiel einrichten** wählst du den Modus. Optional löst die Weltuntergangsuhr alle 35 Züge eine von sieben zufälligen Plagen aus. Der Grabschrei lockt Feinde zu deiner Position. Nach der siebten Plage kostet jeder weitere Schlag 10 LP. Unter **Inventar → Chronik** siehst du die bisherigen Plagen und die verbleibenden Züge.

| Modus | Spielregeln |
| --- | --- |
| Expedition | Das gewählte Profil bis zum Relikt durchspielen. |
| Endloser Abstieg | Die Etagenfolge wird wiederholt. Jeder Abstieg erzeugt eine neue Karte, die Gegner gewinnen LP und Schaden. |
| Permadeath | Du beginnst mit einer frischen Figur. Nur der automatische Spielstand ist verfügbar. Der Tod beendet diese Expedition. Der Friedhof im Inventar merkt sich die Gefallenen aller Modi lokal. |
| Arena | Sieben Wellen auf einem offenen Feld. Die dritte, fünfte und siebte Welle bringen Bosse. Zwischen Wellen erhältst du Heilung und einen Trank. |
| Tagesdungeon | Das UTC-Datum dient als Seed. Die Karte ist für alle mit derselben Konfiguration gleich. Das erste Profil wird automatisch gewählt. |
| Gottmodus | Alle Waffen, beliebig viele Vorräte und alle Gegenstände zum Ausprobieren. Du bist unverwundbar. |
| Eigene Karte | Eine selbst gebaute Etage im Stil des gewählten Profils. |

Im **Dungeon-Editor** wählst du ein Werkzeug und klickst auf ein Feld des 15 × 15 großen Rasters. Mit Boden entfernst du den Inhalt. Der Rand bleibt geschlossen. Es muss genau einen Start und einen erreichbaren Abstieg geben. Auch die Bosse müssen erreichbar sein. **Speichern & auswählen** übernimmt die Karte in die lokale Bibliothek. Mit **Exportieren** und **Importieren** teilst du einzelne Karten als JSON. Komplette Spielstände enthalten die gespielte Karte.

## Gegenstände und Talente

Der Händler mit der goldenen Waage steht in der Nähe des Starts. Gehe auf sein Feld oder blicke vom Nachbarfeld zu ihm und drücke **E**. Unter **Inventar → Handel** kannst du Preise auch aus der Ferne ansehen. Ausrüsten ist kostenlos. Pro Platz passt ein Teil. Zwei Teile des Grabsets geben 1 zusätzliche Rüstung, alle vier heilen bei Siegen 2 LP.

Stärke erhöht den Schaden, Geschick die Ausweichchance und Glück verbessert Beute. Jeder Punkt Wille über 1 erhöht die Heilung pro Trank um 1 LP. Das Talent Ruhe gibt zusätzlich 2 LP pro Trank. Bei einem Stufenaufstieg erhältst du bis zum vollständigen Ausbau einen Talentpunkt. **Inventar → Talente** bietet je zwei aufeinander aufbauende Fähigkeiten für Kraft, List und Geist. Ein Charakterexport enthält Grundwerte und Talente. Tascheninhalt und angelegte Ausrüstung gehören zur Expedition.

| Relikt | Einsatz |
| --- | --- |
| Auge des Gehängten | Angelegt siehst du Feinde durch Wände und auf der Karte. Alle acht Züge verlierst du 1 LP. |
| Fleischwürfel | Würfelt die vier Grundwerte zwischen 1 und 6 neu aus. |
| Krone der Maden | Beschwört einen Madenschwarm ins Gefolge. |
| Mutterleib des Bösen | Nach vier weiteren Zügen schlüpft eine zufällige Kreatur. |
| Spiegel des Verräters | Ruft einen Doppelgänger, der sich gegen dich wenden kann. |
| Gottes letzter Finger | Öffnet die Innenwand direkt vor dir. |
| Schwarzer Zahn | Anlegen und über **Umgebung → Verschlingen** eine Leiche für 10 LP fressen. |
| Das achte Siegel | Erzeugt die aktuelle Zufallsebene neu. Eigene Karten bleiben geschützt. |

## Lebendige Gewölbe

Schlüssel öffnen Türen. Du kannst sie auch aufbrechen oder sprengen. Stelle dich vor eine offene Tür und wähle **Umgebung → Verrammeln**, um Bretter zu verbrauchen. **E** baut die Barrikade ab. Bomben öffnen Innenwände direkt vor dir oder hinter dem Aufschlagfeld. Die Totenglocke kann Gegner in Stacheln stoßen. Öl und Giftgas explodieren bei Feuer, Wasser leitet den Donnerwirbel weiter. Halte Abstand.

Durchsuche Leichen und Knochen, untersuche verdächtige Wände oder opfere am Altar 5 LP. Verborgene Treppen führen in eine Zwischenebene. Ihr Ausgang bringt dich zum Ausgangspunkt zurück. Manche Truhen beißen. Räume können einstürzen und Wände ihre Position ändern. Der Weg zum Abstieg bleibt erhalten.

**Umgebung → Bestiarium** zeigt die Fähigkeiten der neuen Gegner. Jeder zehnte Sieg lockt ein Tausendmaul an. Bei 80 Gold und jedem weiteren erreichten Vielfachen erscheint ein Sammler. Jedes fünfte Urteil der Hand Gottes ruft einen Falschen Gott. Die Hand bleibt unbegrenzt nutzbar.

## Spielton

Der Ton startet bei der ersten Spielaktion. Oben kannst du ihn stummschalten oder die Lautstärke einstellen. Der Browser merkt sich beides für diese Modul-URL. Die Geräusche entstehen offline im Browser. Jede Waffe klingt anders. Im Lichtschacht hörst du Tropfen, in der Gelben Vesper ferne Glocken. Beim Wechsel in einen anderen Tab pausiert der Ton.

Die Musik wechselt bei Gefahr den Rhythmus. Angriffe erklingen aus der Richtung des Gegners.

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

### Treffer und Rückstoß

Ein kritischer Waffentreffer verursacht 50 % mehr Schaden, aufgerundet. Die Chance beträgt 8 % plus zwei Prozentpunkte pro Glückspunkt. Die Hand Gottes braucht keinen kritischen Treffer. Ein kurzes Beben und Zeitlupe markieren den Einschlag.

Mit Schwert, Axt, Haken oder Rad kannst du einer Skelettwache den Kopf abschlagen. Solange sie Lebenspunkte hat, kämpft sie weiter. Frost zersprengt Gegner in Eissplitter, Feuer lässt sie zu Asche zerfallen und Blitze machen kurz das Skelett sichtbar. Die letzten 256 Blutspuren, Brandflecken und Einschusslöcher pro Stockwerk bleiben im Spielstand.

Bomben und Totenglocke schleudern Überlebende bis zu zwei Felder vom Zentrum weg. Ein Aufprall auf eine Wand oder geschlossene Tür verursacht 4 zusätzliche Schadenspunkte. Stachelfallen stoppen den Flug und lösen aus. Du und dein Gefolge blockiert den Rückstoß.

## Zombieherz

Du startest mit einem Zombieherz. Weitere Herzen liegen auf jeder Ebene im zweiten, fünften und jedem dritten weiteren Beuteplatz. Auch ältere Spielstände erhalten ein Herz.

Schau einen Gegner an und drücke **Z** oder tippe auf **Zombieherz**. Das Herz bindet den ersten Gegner bis zu vier Felder geradeaus. Im dunklen Lichtschacht reicht es nur ein Feld weit. Bosse widerstehen der Bindung. Nur eine erfolgreiche Bindung kostet ein Herz und einen Zug.

Dein Wachhund steht mit vollen Lebenspunkten auf. Er folgt dir auch über Treppen, greift Feinde in deiner Nähe an und fängt die Schläge direkt benachbarter Gegner ab. Sein Biss verursacht zwei Punkte mehr als sein früherer Angriff. Du bekommst Gold und Erfahrung für seine Siege. Deine Waffen und Bomben schaden ihm nicht.

Das schwebende Herz und der grüne Punkt auf der Karte markieren deinen Wachhund. Seine Lebenspunkte siehst du oben im Bild. Er bleibt im Spielstand gespeichert. Mit der seltenen doppelten Leine kannst du zwei Wesen gleichzeitig führen.

Unter **Gefolge** wählst du für jedes Wesen Folgen, Bewachen, Angreifen oder Erkunden. Bewachen hält die Position, Erkunden deckt Kartenfelder auf. Füttere es mit einer Leiche unter oder vor dir. Das heilt und erhöht seinen Rang bis 5. Ab Rang 1 stehen Reißzähne oder Blutsauger zur Wahl. Skelettwachen betäuben, Grabkriecher spucken Säure und Eisenwachen halten mehr Treffer aus.

## Bomben

Du beginnst mit drei Bomben. Weitere findest du bei jedem zweiten Beuteplatz, angefangen mit dem ersten auf jeder Etage. Mit **B** oder einem Klick auf **Bomben** zielst du bis zu fünf Felder geradeaus. Die Pfeiltasten ändern Wurfweite und Blickrichtung. Boden und Karte zeigen die Gefahrenzone. Zum Werfen drückst du **B**, die **Leertaste** oder **Werfen**. Nur der Wurf kostet einen Zug.

Die Bombe explodiert erst beim Aufprall. Besiegte Gegner zerfallen in Pixelstücke, Türen und Barrikaden zersplittern. Nach der Explosion kannst du wieder handeln.

Die Explosion verursacht im Zentrum 18 Schaden, ein Feld entfernt 12 und zwei Felder entfernt 6. Sie breitet sich über begehbare Felder in den vier Hauptrichtungen aus und zerstört aktive Fallen. Mauern blockieren den direkten Weg. Bei kurzer Wurfweite trifft die Explosion auch die eigene Figur.

## Charaktere und Spielstände

Über **Charakter → Charakter erstellen** wählst du Name, Beruf und Dungeon. Der Wanderer erhält einen zusätzlichen Trank, die Schildwache 6 LP mehr, der Jäger verursacht einen Punkt mehr Schaden. Der Späher erleidet halben Fallenschaden und erhält doppelte Erfahrung beim Entschärfen.

Besiegte Gegner, geöffnete Truhen, entschärfte Fallen und der Abschluss einer Expedition geben Erfahrung. Stufe 2 erreichst du mit 20 EP. Jeder Aufstieg erhöht die Lebenspunkte um 3, jede zweite neue Stufe erhöht den Waffenschaden um 1. Mit 900 EP erreichst du Stufe 10.

- **Charakter** benennt deine Figur beim Speichern und legt eine Kopie mit Beruf, Erfahrung und Waffen an. **Auswählen** übernimmt sie für eine neue Expedition. Gold, Tränke und Lebenspunkte starten dann mit den Werten des gewählten Profils und Berufs.
- **Spielstände** speichert unter einem eigenen Namen die gesamte Expedition einschließlich Gegnern, Karte, Beute und Zugzähler. **Laden** setzt sie direkt fort. Jeder Speichervorgang erzeugt einen eigenen Eintrag.
- **Exportieren** sichert den aktuellen Charakter oder die aktuelle Expedition als JSON-Datei. Einzelne gespeicherte Einträge haben einen eigenen **Export**. **Importieren** fügt die Datei im passenden Bereich der Liste hinzu. Danach **Auswählen** oder **Laden** anklicken. Vollständige Spielstände benötigen dasselbe Dungeon-Profil mit identischer Konfiguration.

Der Browser speichert nach jeder Aktion automatisch für diese Modul-URL. Das Starten oder Laden einer Expedition ersetzt diesen automatischen Stand. Alte Expeditionen aus Version 1.0 werden mit der Figur Runa auf Stufe 1 fortgesetzt.

## Wechselnde Räume und Gänge

Auf derselben Zufallsebene wechseln sich niedrige Stein-, Sporen- und Rankengänge mit Steinhallen, Pilzgewölben, Wurzelhallen und Wildwuchsdomen ab. Die Raumhöhe ist bereits durch einen Durchgang erkennbar. Unter dem Spieltitel steht der aktuelle Bereich. Auf der Karte markieren Braun, Türkis, Grün und Violett die verschiedenen Wandarten.

Der Seed bestimmt die Abfolge. Die Raumaufteilung bleibt beim Zurückgehen, nach Wanddurchbrüchen und im Spielstand erhalten. Arena und eigene Karten behalten zunächst ihren einheitlichen Stil. Für eigene Karten kannst du im Editor **Raumhöhen und Bewuchs abwechseln** einschalten. Die Einstellung wird mit der Karte exportiert.

## Die Nachtlande

Wähle **Die Nachtlande** über die Themenwelten oder unter **Spiel einrichten**. Die zehn Etagen führen durch eine Kathedrale mit Buntglasfenstern, einen Pilzwald, einen unterirdischen See mit Stegen, eine Folterkammer, eine Knochenkapelle, ein pulsierendes Fleischgewölbe, eine Bibliothek, einen Abgrund mit schmalen Brücken, eine überflutete Gruft und eine verlassene Stadt.

- In Kathedrale, Bibliothek und Stadt betrittst du eine goldene Treppe und drückst **E**. Die Galerie hat eine eigene Karte, eine bewachte Truhe und einen zweiten Treppenabgang. Das jeweils andere Stockwerk pausiert. Dein Gefolge kommt mit.
- Die Pendelklingen der Folterkammer treffen in jedem geraden Zug. Die Karte warnt in Rot, wenn der nächste Zug gefährlich ist. Auf der Klinge verlierst du 4 LP, deine Gegner 6 LP.
- In der Bibliothek öffnest du das verborgene Regal mit **E**. In der Gruft steigt das Wasser während der ersten 60 Züge von 5 auf 35 cm und verdeckt zunehmend den Boden.
- Die Raumstile kommen auch in neu generierten Mischdungeons vor. Die großen Grundrisse mit Galerien und Brücken entstehen auf den dafür konfigurierten Etagen.

## Wurzeldom

Über **Spiel einrichten → Dungeon-Profil → Wurzeldom** betrittst du die Sporenbasilika. Leuchtende Pilzkolonien wachsen an Steinpfeilern und Sporen treiben zwischen den Bögen. Auf der zweiten Etage überwuchern Baumstämme und Ranken die Halle. Im fünf Stockwerke hohen Herz des Urwalds bewacht der Borkenkönig den Herzsamen.

Im **Dungeon-Editor** wählst du Deckenhöhe und Wandbewuchs unabhängig voneinander. Die Auswahl wird beim Speichern und im Kartenexport mitgeführt. Alte Karten verwenden die Werte des gewählten Profils.

## Zwei weitere Welten

Die beiden Weltenschaltflächen unter der Ausrüstung öffnen die Einrichtung für jeweils drei Etagen. Die Pixelgrafiken und Abenteuer wurden für dieses Spiel entwickelt.

- **Gelbe Vesper** greift die apokalyptische Stimmung von [MÖRK BORG](https://www.morkborg.com/) auf. Unter der schwarzen Sonne durchquerst du Glockenhöfe mit Opferaltären. Alle 20 Züge schlägt eine Glocke. Je nach Fluchstufe richten Gegner 1 bis 3 Punkte mehr Schaden an. Glockenbüßer heilen sich bei jedem Angriff um 1 LP, solange der Fluch wirkt. Ab dem siebten Schlag kostet jedes Läuten zusätzlich 5 LP. Mit F verbrauchst du ein Omen und senkst den Fluch um bis zu zwei Stufen. Altäre enthalten weitere Omen. Besiege den Glockenwurm und birg das Siegel.
- **Lichtschacht** greift die Lichtknappheit und Schatzsuche aus [Shadowdark](https://www.thearcanelibrary.com/pages/shadowdark) auf. Die Fackel brennt in den Tropfsteingängen 30 Züge. Ohne Licht schrumpft die Sicht und Gegner verursachen einen Punkt mehr Schaden. Nachtzehrer bewegen sich im Licht jeden vierten Zug, im Dunkeln jeden Zug. Jede Etage beginnt mit einer brennenden Fackel und einer Reserve. Knochenhorte liefern Nachschub und 20 EP. Im letzten Gewölbe bewacht das Tiefenmaul das Grubenlicht.

## Eigene Dungeon-Profile

In [config.js](config.js) stehen sieben Profile. Weitere Profile können unter `profiles` ergänzt werden. Jedes Profil erhält einen Namen, eine Beschreibung, Startwerte und ein Array von Etagen. `defaultProfile` wählt das Profil für den ersten Start.

| Einstellung | Bedeutung |
| --- | --- |
| `health`, `potions`, `heal`, `rest` | Maximale Lebenspunkte, Starttränke, Heilung pro Trank und Heilung bei einem Etagenwechsel |
| `floors` | 1 bis 20 Etagen in ihrer Spielreihenfolge |
| `width`, `height` | Kartenmaße von 11 bis 51 Feldern, gerade Werte werden auf die nächste ungerade Zahl gesetzt |
| `hall` | Bei `true` beginnt eine Zufallskarte in einem Mittelschiff mit massiven Pfeilern, Querbögen und Seitengängen. |
| `architecture` | Ab 15 × 17 Feldern legt `glass`, `forest`, `lake`, `prison`, `bones`, `flesh`, `library`, `abyss`, `flood` oder `city` das Bauwerk der Etage fest. |
| `variety` | Standardmäßig wechseln die Räume ihren Stil. Mit `false` gelten `ceiling` und `growth` auf der ganzen Etage, sonst nur im Eingangsbereich. |
| `ceiling` | Raumhöhe von 1 bis 5. Ohne Angabe sind Hallen und Eisenetagen 3 Einheiten hoch, Moosetagen 2 und übrige Etagen 1. |
| `growth` | `fungi` für Leuchtpilze, `roots` für Baumstämme und Ranken, `wild` für beides, `none` für kahle Wände. Moosetagen verwenden standardmäßig `wild`. |
| `rooms`, `loops` | Versuche für zusätzliche Räume und gewünschte Querverbindungen |
| `monsters`, `treasures`, `traps`, `torches` | Anzahl der Objekte, soweit passende Felder frei sind |
| `enemies` | Auswahl aus `rat`, `skeleton`, `slime`, `sentinel`, `confessor`, `faceless`, `eater`, `thief`, `jaws`, `digger`, `mimic`, `cathedral` und `god`. In zufälligen Gewölben kann jeder dritte Platz durch ein besonderes Monster ersetzt werden. |
| `weapon` | Garantierte Waffe in der Starttruhe. Für neue Funde `axe` oder `spear` verwenden. |
| `theme` | `ember`, `moss` und `iron` ändern die Farbpalette. `gallows` aktiviert zusätzlich den Fluch, `ink` den Fackelverbrauch. |
| `boss` | Bei `true` sperrt der Boss der jeweiligen Welt den Durchgang. |

Ein Seed und ein Profil erzeugen dieselben Karten und Startverteilungen. Lässt man das Seed-Feld leer, wählt das Spiel einen zufälligen Seed. Änderungen an einem Profil werden beim Neuladen eingelesen und starten für dieses Profil einen neuen Spielstand.

## Tests

Mit Node.js im Modulordner `node --test tests/chronicle.test.cjs` ausführen. Die Tests benötigen keine zusätzlichen Pakete.
