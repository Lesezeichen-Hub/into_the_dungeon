# Into the Dungeon

Ein rundenbasierter 3D-Dungeon-Crawler in eigener Pixelgrafik. Erkunde die Dungeon-Profile, entschärfe Fallen, sammle Beute und besiege die Wächter der Gewölbe.

## Start im Lesezeichen-Hub

Im Hub **Hinzufügen → Lokales Modul** wählen, eine Gruppe auswählen und den Ordner `C:\Users\winzi\Documents\git\into_the_dungeon` angeben. Der Hub erzeugt ein Start-Lesezeichen für `index.html`. Außerhalb des Hubs lässt sich die Datei auch direkt in einem Browser öffnen. Das Spiel benötigt keinen Build, keine externen Dienste und keine Netzwerkverbindung.

## Spielen

| Taste | Aktion |
| --- | --- |
| ↑ / ↓ | Ein Feld vorwärts / rückwärts gehen |
| ← / → | Um 90° drehen |
| Leertaste | Mit der ausgerüsteten Waffe angreifen |
| E | Truhe öffnen, benachbarte Falle entschärfen oder Durchgang benutzen |
| W | Zwischen Grundarsenal und Bosswaffen wechseln |
| 1 bis 0, Q, R | Waffe ausrüsten, auf der Bossseite mit 1 bis 8 |
| H | Einen Heiltrank trinken |
| Z | Mit dem Zombieherz einen Gegner als Wachhund binden |
| I | Inventar, Ausrüstung und Talentbaum öffnen |
| S | Schmiede öffnen, Rezepte prüfen und Waffenmodifikationen umschalten |
| G | Gefolge benennen, füttern und befehligen |
| U | Umgebung untersuchen, handeln, opfern oder warten |
| K | Sammlung mit Monsterbuch, Trophäen, Waffenoptiken, Kampfsiegeln und Erfolgen |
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
| Endloser Abstieg | Nach der Eingangsebene wechseln sich die Bauwerke in einer vom Seed bestimmten Reihenfolge mit gemischten Labyrinthen ab. Die Gegner gewinnen LP und Schaden. Jede fünfte Ebene hat einen Boss. |
| Permadeath | Du beginnst mit einer frischen Figur. Nur der automatische Spielstand ist verfügbar. Der Tod beendet diese Expedition. Der Friedhof im Inventar merkt sich die Gefallenen aller Modi lokal. |
| Arena | Sieben Wellen auf einem offenen Feld. Die dritte, fünfte und siebte Welle bringen Bosse. Zwischen Wellen erhältst du Heilung und einen Trank. |
| Tagesdungeon | Das UTC-Datum dient als Seed. Die Karte ist für alle mit derselben Konfiguration gleich. Das erste Profil wird automatisch gewählt. |
| Wochenaufgabe | Ab Montag um 0 Uhr UTC gilt ein gemeinsamer Seed mit besonderer Regel und einem Ziel. Gewinne mit einer frischen Figur und erfülle das Ziel für eine Wochenmedaille. |
| Gottmodus | Unverwundbarkeit, alle Waffen und Gegenstände, unbegrenzte Vorräte und eine eigene, vollständig freigeschaltete Sammlung. |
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

### Kämpfe zwischen Monstern

Im Umkreis von sechs Wegfeldern um dich bekämpfen sich drei Gruppen. Die Mitglieder derselben Gruppe halten zusammen.

| Gruppe | Mitglieder |
| --- | --- |
| Wächter | Skelettwache, Eisenwache, Beichtvater, Totengräber |
| Brut | Gruftratte, Grabkriecher, Madenschwarm, Kerzenfresser, Truhenmaul |
| Verstoßene | Namenloser, Sammler, Spiegelbruder |

Rivalen auf benachbarten Feldern können sofort zuschlagen. Auf ihrem Bewegungszug verfolgen sie nähere Rivalen über bis zu drei freie Wegfelder. Wände, geschlossene Türen und Barrikaden sperren den Weg. Bosse und Tausendmäuler behalten ihr eigenes Verhalten.

Locke mit **L** mehrere Gruppen zusammen und geh auf Abstand. Unter **U → Einen Zug warten** kannst du zusehen. Stehst du oder ein Wachhund direkt neben einem Gegner, hat der Angriff auf euch Vorrang vor dem Streit. Für einen fremden Abschuss gibt es keine EP, Schmiedeteile oder automatischen Goldbelohnungen. Gestohlene Beute bekommst du zurück und hinterlassene Leichen kannst du durchsuchen.

### Veteranen, Chimären und Mutationen

Nach dem ersten gewonnenen Monsterduell trägt der Sieger eine Krone. Beim zweiten Sieg wird er zum Elitegegner mit einem Schlachtruf, der alle vier Züge auf zwei Feldern 3 LP kostet. Besiegst du ihn, erhältst du 20 Gold zusätzlich. Verwundete können einmal fliehen und eine Skelettwache rufen. Benachbarte Kreaturen können zu einer Chimäre verschmelzen. Unter den Totengräbern gibt es Nekromanten, die bis zu zwei Leichen auf einmal erwecken.

Seltene Albinos heilen sich, Pestbruten ziehen Gas hinter sich her und Kristallwesen schwächen den ersten Treffer ab. Schatten springen in deine Nähe. Dämonen hinterlassen Feuer. Unter **U → Umgebung** findest du die Regeln der Mutanten in der Nähe. **K → Mutanten** zeigt entdeckte Kombinationen aus Art und Merkmal mit Bild und Klang.

Auf neu erzeugten Ebenen erhält jeder Boss außerhalb eigener Karten eine Mutation. Den Namen siehst du am Lebensbalken.

| Mutation | Was sich im Kampf ändert |
|---|---|
| Zweikopf | Alle vier Züge spuckt der zweite Kopf Säure bis zu drei Felder weit. |
| Wiedergänger | Steht nach dem ersten tödlichen Treffer mit halben LP wieder auf. |
| Brutmutter | Hinterlässt bis zu fünf Madenschwärme. |
| Blinder | Reagiert auf Schritte, Angriffe, Bomben und Lockrufe. Drehen und Warten sind lautlos. |
| Verschlinger | Frisst Nachbarn, um sich zu heilen. |
| Splitterleib | Zerfällt beim Tod in bis zu drei kleine Spiegelbrüder. |
| Spiegelhaut | Übernimmt Reichweite und Stärke der zuvor getragenen Waffe. Alle drei Züge drohen bis zu 7 Schaden auf höchstens fünf Feldern. |
| Fäulnis | Zieht eine giftige Spur durch die Gänge. |

### Seltene Begegnungen und geheime Welten

Rosa Markierungen auf der Karte zeigen besondere Begegnungen. Stell dich davor oder darauf und lies den Hinweis, bevor du mit **E** entscheidest. Ein Händler verlangt Blut, ein Dämon eine Bombe und eine sprechende Tür Gold. Ein Deckenauge enthüllt die Karte. Auch ein leerer Thron, Doppelgänger, ein Riese hinter Gittern, ein Skelettbankett und ein Raum mit Zähnen können auftauchen.

Ein **türkises Portal** führt mit **E** in eine von sieben Welten. Jede nutzt ein bestehendes Bauwerk mit eigenen Wandbildern, Bewohnern, Klängen und einer besonderen Regel. Besiege den Wächter für 50 Gold und ein animiertes Sammlerstück. Am Ausgang kehrst du an die Stelle des Portals zurück. Die gewöhnlichen violetten Geheimtreppen bleiben erhalten.

| Welt | Besonderheit | Wächter | Einzelstück |
|---|---|---|---|
| Friedhof der Götter | Skelette erheben sich | Bergtroll | Zahn des Schöpfers |
| Stadt unter der Haut | Der Boden heilt Feinde | Baphomet | Puls der Stadt |
| Schwarzer Jahrmarkt | Gegner tauschen Plätze | Krampus | Maske des Gauklers |
| Uhrwerk der Verdammten | Jeder vierte Zug hält die Wachen an | Minotaurus | Ewiges Zahnrad |
| Bibliothek der ungeborenen Dinge | Truhen setzen Namenlose frei | Tiefenorakel | Erste Seite |
| Garten des Todes | Pflanzen verströmen Gift | Zentaur | Samen der Tollkirsche |
| Umgekehrte Welt | Gegner werden zurückgestoßen | Medusa | Umkehrprisma |

In [config.js](config.js) bestimmt `depths` die Chancen zwischen 0 und 1. Vorgabe sind 14 % für ein Portal pro regulärer Ebene, 32 % für eine Begegnung je Ebene und 14 % für eine Mutation je geeignetem gewöhnlichem Gegner. Arena und eigene Karten erhalten keine zusätzlichen Portale oder Begegnungen. Portale sind innerhalb geheimer Ebenen ausgeschlossen.

## Spielton

Der Ton startet bei der ersten Spielaktion. Oben regelt **Alles** die Gesamtlautstärke. Mit **Atmo** mischst du die Raumgeräusche, die Musik und die Warnsignale naher Gegner dazu. Auf null bleiben Aktionen wie Angriffe und Schritte hörbar. **Ton aus** schaltet alles stumm. Der Browser merkt sich diese Einstellungen für die Modul-URL. Die Klänge entstehen offline im Browser und pausieren beim Tabwechsel.

Jede Bosswaffe hat einen eigenen Klang beim Ausrüsten, Angreifen und Treffen. Die Rutenkette rasselt quer durchs Stereobild, Fenrirs Fang knurrt und bei einem Treffer mit der Felskeule splittert Holz. Beim Angriff tritt die Hintergrundkulisse kurz zurück.

Die Geräuschkulisse verändert sich beim Erkunden. In hohen Hallen klingt ein Schlag länger nach als im Gang. Auf Holz knarren die Schritte, auf Eis und Knochen knirschen sie. In der Bibliothek rascheln Seiten, in der Festhalle klirrt Geschirr und vor verschlossenen Türen ist gelegentlich ein Klopfen zu hören.

Über dem tiefen Grundton wechseln sich Klänge des Raumes und der Ebenenbesonderheit ab. In der Höllenschmiede hörst du Blasebalg und Amboss, in Kathedralen schwebende Orgelakkorde und im Spinnenreich wanderndes Krabbeln. Beim Blutmond antwortet ein entferntes Heulen aus der Gegenrichtung. Während der Grabesruhe klopft es unter der Erde. Sobald die Toten erwachen, hörst du sie marschieren.

Mit Kopfhörern hörst du, auf welcher Seite sich Feuer und Gegner befinden. Das Spiel berücksichtigt offene Wege bis zu sieben Felder weit. Wände, geschlossene Türen und Barrikaden blockieren den direkten Schallweg. Eingefrorene Gegner bleiben still. Nähert sich ein wacher Gegner, zieht der Rhythmus an. Bei weniger als 32 % Lebensenergie setzt ein Herzschlag ein, der mit jedem weiteren Lebensverlust schneller wird.

## Waffen und Relikte

Wähle die Waffe per Taste oder im Ausrüstungsgürtel und greife mit der Leertaste oder **Angriff** an. Schwert und neun Relikte stehen sofort bereit. Axt und Speer liegen in den ersten Beuteplätzen der entsprechenden Etagen. Acht weitere Waffen erbeutest du von den Sagenbossen. Alle 20 Waffen können unbegrenzt oft eingesetzt werden. Ein Fehlschlag kostet einen Zug.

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

### Bosswaffen

Besiege einen Sagenboss, um seine Waffe sofort zu erhalten. Drücke **W** oder klicke im Gürtel auf **Bosse** und wähle mit **1 bis 8**. Mit **W** kommst du zurück. Neben dem Totenkopf siehst du, welcher Boss dir noch fehlt.

Die Trophäenwand unter **K** gilt für alle Figuren und Spielstände in diesem Browser. Bereits gesammelte Köpfe zählen rückwirkend. Beim Import einer Figur gelten die Trophäen am Zielort. Im Gottmodus sind alle acht Waffen von Anfang an verfügbar. Dort errungene Siege bleiben in der getrennten Sammlung.

| Taste | Boss | Waffe | Angriff | Umbau in der Schmiede |
| --- | --- | --- | --- | --- |
| 1 | Bergtroll | Felskeule | 12 Schaden, zwei Felder Rückstoß und 8 Extraschaden beim Aufprall auf ein Hindernis | Bergsturz · 16 Aufprallschaden und ein Zug Betäubung |
| 2 | Zentaur | Sternenbogen | 7 Schaden auf bis zu acht Felder, +2 pro Feld nach dem ersten | Sternschnuppe · durchbohrt das erste Ziel und trifft ein zweites |
| 3 | Krampus | Rutenkette | 7 Schaden auf drei Spuren bis drei Felder weit, +6 Gold pro Todesstoß | Zehnt des Teufels · vier Felder Reichweite und +12 Gold pro Todesstoß |
| 4 | Medusa | Gorgonenblick | 5 Schaden und zwei Züge Starre. Ein weiterer Treffer bricht die Starre für +12 Schaden. | Marmortod · +24 Schaden beim Brechen |
| 5 | Minotaurus | Labrys | 9 Schaden in einer Reihe von vier Feldern, +5 pro zuvor getroffenem Gegner | Labyrinthspalter · sechs Felder Reichweite und +8 pro Gegner |
| 6 | Fenrir | Fenrirs Fang | 9 Schaden, doppelt gegen Verwundete. Ein tödlicher Biss heilt 4 LP. | Mondhunger · 8 LP Heilung und drei Züge Blutung |
| 7 | Tiefenorakel | Sternenbrut | Drei Arme treffen um Ecken bis zu vier Felder weit für je 7 Schaden und stoppen angekündigte Bossangriffe. | Tausend Arme · fünf Ziele auf bis zu sechs Feldern Wegstrecke |
| 8 | Baphomet | Sabbatfeuer | 9 Schaden am Ziel und seinen direkten Nachbarn, dazu zwei Züge Brandschaden | Höllenkreis · zwei Felder Explosionsradius |

### Dämonische Schmiede

Auf der Karte markiert ein orangefarbenes Feld den Amboss. Er steht meist gleich rechts vom Etagenstart. Stell dich auf sein Feld oder direkt davor mit Blick auf den Amboss und drücke **E**. Im Karteneditor kannst du die Schmiede selbst platzieren.

Besiegte Gegner liefern automatisch einen Knochensplitter, eine Giftdrüse oder einen Glutkern. Von Bossen bekommst du alle drei Teile. Wähle am Amboss eine Waffe aus deinem Besitz. Fehlen dir Zutaten, kannst du sie für **8 Gold pro Stück** nachkaufen. Erst **Schmieden** verbraucht die Zutaten und aktiviert den Umbau. Das kostet keinen Zug. Im Gottmodus kannst du überall kostenlos schmieden.

Mit **S** kannst du unterwegs Rezepte ansehen und bereits geschmiedete Verbesserungen kostenlos aus- und einschalten. Vorräte und Umbauten gehören zum Spielstand der jeweiligen Expedition. Auch ältere Spielstände erhalten beim Laden eine Schmiede.

| Waffe | Umbau | Zutaten | Wirkung |
| --- | --- | --- | --- |
| Schwert | Aderlass | 2 Knochensplitter | Die Wunde blutet 3 Züge lang für je 3 Schaden. |
| Streitaxt | Henkerflug | 2 Knochensplitter, 1 Glutkern | Die Axt fliegt bis zu 4 Felder weit und trifft auf dem Rückweg mit halbem Schaden. Der Rundhieb bleibt erhalten. |
| Speer | Berstspitze | 1 Knochensplitter, 2 Glutkerne | Eine Explosion fügt dem ersten Ziel und seinen direkten Nachbarn 8 Extraschaden zu. |
| Zahnorgel | Natternzähne | 2 Giftdrüsen | Gift verursacht 4 Züge lang je 2 Schaden. |
| Galgenhaken | Galgenstrom | 1 Glutkern, 1 Knochensplitter | Vor dem Heranziehen trifft ein Stromschlag das Ziel und seine direkten Nachbarn für 6 Extraschaden. |
| Höllenschlund | Schwarzbrand | 2 Glutkerne, 1 Giftdrüse | Alle Getroffenen brennen 2 Züge lang für je 4 Schaden. |
| Donnerwirbel | Gewitterkranz | 2 Glutkerne | Der Blitz trifft bis zu 6 Gegner und springt jeweils bis zu 3 Felder weit. |
| Blutkelch | Blutbund | 1 Giftdrüse, 1 Knochensplitter | Heilt dich um bis zu 10 LP und jeden Begleiter um bis zu 5 LP. Heilverbote gelten weiterhin. |
| Totenglocke | Mauerbrecher | 2 Knochensplitter, 1 Glutkern | Die Schockwelle reicht 3 Felder weit. Ein Aufprall an Wand oder Tür verursacht 14 Schaden. |
| Frostauge | Zwillingsfrost | 1 Giftdrüse, 1 Glutkern | Ein zweiter Strahl friert einen weiteren Gegner in der Schusslinie oder bis zu 2 Felder vom ersten Ziel entfernt ein. |
| Ketzerrad | Dritte Schneide | 2 Knochensplitter, 1 Giftdrüse | Das Rad durchsägt die Reihe ein drittes Mal. |
| Hand Gottes | Feuergericht | 3 Glutkerne, 1 Knochensplitter, 1 Giftdrüse | Nach dem Urteil regnet 3 Züge lang Feuer. Gegner im markierten Bereich verlieren pro Zug 8 LP. |

Blutung, Gift, Schwarzbrand und Feuerregen wirken schon am Ende des Angriffszugs. Ein erneuter Treffer mit demselben Effekt erneuert die Dauer.

### Treffer und Rückstoß

Ein kritischer Waffentreffer verursacht 50 % mehr Schaden, aufgerundet. Die Chance beträgt 8 % plus zwei Prozentpunkte pro Glückspunkt. Die Hand Gottes braucht keinen kritischen Treffer. Ein kurzes Beben und Zeitlupe markieren den Einschlag.

Mit Schwert, Axt, Haken oder Rad kannst du einer Skelettwache den Kopf abschlagen. Solange sie Lebenspunkte hat, kämpft sie weiter. Frost zersprengt Gegner in Eissplitter, Feuer lässt sie zu Asche zerfallen und Blitze machen kurz das Skelett sichtbar. Die letzten 256 Blutspuren, Brandflecken und Einschusslöcher pro Stockwerk bleiben im Spielstand.

Bomben und Totenglocke schleudern Überlebende bis zu zwei Felder vom Zentrum weg. Ein Aufprall auf eine Wand oder geschlossene Tür verursacht 4 zusätzliche Schadenspunkte. Stachelfallen stoppen den Flug und lösen aus. Du und dein Gefolge blockiert den Rückstoß.

## Zombieherz

Du startest mit einem Zombieherz. Weitere Herzen liegen auf jeder Ebene im zweiten, fünften und jedem dritten weiteren Beuteplatz. Auch ältere Spielstände erhalten ein Herz.

Schau einen Gegner an und drücke **Z** oder tippe auf **Zombieherz**. Das Herz bindet den ersten Gegner bis zu vier Felder geradeaus. Im dunklen Lichtschacht reicht es nur ein Feld weit. Bosse widerstehen der Bindung. Nur eine erfolgreiche Bindung kostet ein Herz und einen Zug.

Dein Wachhund steht mit vollen Lebenspunkten auf. Er folgt dir auch über Treppen, greift Feinde in deiner Nähe an und fängt die Schläge direkt benachbarter Gegner ab. Sein Biss verursacht zwei Punkte mehr als sein früherer Angriff. Du bekommst Gold und Erfahrung für seine Siege. Deine Waffen und Bomben schaden ihm nicht.

Das schwebende Herz und der grüne Punkt auf der Karte markieren deinen Wachhund. Seine Lebenspunkte siehst du oben im Bild. Er bleibt im Spielstand gespeichert. Mit der seltenen doppelten Leine kannst du zwei Wesen gleichzeitig führen.

Veteranen und Elitegegner behalten beim Binden ihre Krone, Größe, gewonnene Stärke und zusätzlichen Lebenspunkte. Jeder vorherige Sieg zählt als Startrang im Gefolge. Ab zwei Siegen setzt dein Miniboss alle vier Züge seinen Schlachtruf gegen einen Gegner in bis zu zwei Feldern Entfernung ein. Der Ruf verursacht 3 Schaden und ersetzt in diesem Zug den Biss. Mit **G** erteilst du Befehle und kannst den Begleiter weiter bis Rang 5 trainieren.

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

## Zufällige Besonderheiten

Neben dem Ebenennamen steht die aktive Besonderheit. Klicke darauf oder öffne **U → Umgebung**, um die Regel nachzulesen. Ein Seed legt für das gewählte Profil die Reihenfolge fest. In jeder Gruppe von zehn regulären Ebenen kommt jede Besonderheit einmal vor. Eine Geheimkammer hat ihre eigene Regel. Auf einer Galerie läuft dagegen der Zähler des Erdgeschosses weiter.

| Besonderheit | Wirkung |
| --- | --- |
| Blutmond | Alle sieben Züge kann eine freie Leiche als Skelett zurückkehren, höchstens sechsmal. Durchsuche Leichen rechtzeitig. |
| Die große Jagd | Ein riesiger Eisenjäger verfolgt dich auch jenseits der üblichen Sichtweite. Geschlossene Türen und Barrikaden versperren ihm den Weg. |
| Goldrausch | Truhen enthalten doppelt so viel Gold. Unter den bis zu sechs zusätzlichen Truhen lauern bis zu drei Truhenmäuler. |
| Silberne Stille | Schritte, Gegner und Umgebung verstummen. Deine Waffen bleiben hörbar. Ab Zug sieben ertönt alle 13 Züge ein Schrei. |
| Knochenregen | Alle sechs Züge fällt ein durchsuchbarer Leichnam auf ein freies Feld in der Nähe. |
| Die Prozession | Drei Beichtväter ziehen zwischen Eingang und Abstieg hin und her. Halte Abstand, um deine Erfahrung zu schützen. |
| Ewige Nacht | Die Karte enthüllt nur zwei Felder voraus. Leuchtpilze und Fackeln zeigen den Weg. Im Dunkeln verraten Augen ferne Gegner. |
| Der Hunger | Alle drei Züge können Monster schwächere Nachbarn verschlingen. Sie übernehmen deren verbleibende LP und wachsen. Bosse sind ausgenommen. |
| Grabesruhe | Das Öffnen der ersten Truhe weckt die gewöhnlichen Bewohner. Bosse bewachen weiterhin den Ausgang. |
| Fleischwerdung | Das Mauerwerk pulsiert. Augen öffnen sich zwischen den Steinen und verfolgen dich. |

Die Regel, ihr Zugzähler und bereits ausgelöste Ereignisse gehören zum Spielstand. Eine vor diesem Update begonnene Ebene behält ihren bisherigen Zustand. Die nächste neue Ebene erhält eine Besonderheit. Arena und eigene Karten bleiben ausgenommen. In [config.js](config.js) bestimmt `phenomena` die Auswahl. Mit `["hunt"]` aktivierst du nur die Jagd, mit `[]` schaltest du alle Besonderheiten für neu erzeugte Ebenen aus.

## Wechselnde Räume und Gänge

Auf derselben Zufallsebene wechseln sich niedrige Stein-, Sporen- und Rankengänge mit Steinhallen, Pilzgewölben, Wurzelhallen und Wildwuchsdomen ab. Die Raumhöhe ist bereits durch einen Durchgang erkennbar. Unter dem Spieltitel steht der aktuelle Bereich. Auf der Karte markieren Braun, Türkis, Grün und Violett die verschiedenen Wandarten.

Der Seed bestimmt die Abfolge. Die Raumaufteilung bleibt beim Zurückgehen, nach Wanddurchbrüchen und im Spielstand erhalten. Arena und eigene Karten behalten zunächst ihren einheitlichen Stil. Für eigene Karten kannst du im Editor **Raumhöhen und Bewuchs abwechseln** einschalten. Die Einstellung wird mit der Karte exportiert.

## Zehn Abgründe

Unter **Spiel einrichten → Dungeon-Profil → Zehn Abgründe** durchquerst du alle zehn Bauwerke in der Reihenfolge der Tabelle. Ihr Grundriss und ihre Besonderheiten hängen vom Seed ab. Die neuen Räume erscheinen auch in gemischten Labyrinthen und als ganze Ebenen im endlosen Abstieg.

| Ebene | Architektur in der Config | Erkennungsmerkmale |
| --- | --- | --- |
| Fleischkathedrale | `ichor` | Pulsierende Herzen und Adern zwischen hohen Bögen |
| Endlose Bibliothek | `stacks` | Hohe Regale, Leitern, fliegende Bücher, Geheimgänge und eine begehbare Galerie |
| Spinnenreich | `web` | Kokons und herabhängende Spinnen. Auf hellen, klebrigen Netzen setzen gewöhnliche Gegner jeden vierten Zug aus. |
| Verlassene Mine | `mine` | Holzstützen, Schienen, Kristalle und beladene Loren |
| Knochenpalast | `ossuary` | Wirbelsäulen und dicht mit Schädeln besetzte Pfeiler |
| Wald der Leuchtpilze | `spores` | Riesige Pilze, leuchtende Kappen und schwebende Sporen |
| Sternenobservatorium | `stars` | Astrolabien und eine offene Kuppel mit einem fremden Mond |
| Höllenschmiede | `foundry` | Glühende Öfen, Hämmer, Ketten und Funken |
| Umgekehrte Kathedrale | `inverted` | Kopfüber hängende Throne, umgedrehte Kreuze und eine Galerie |
| Der Schlund | `gulletHall` | Enge, pulsierende Gänge und Zahnreihen im Gewebe |

## Domänen der Mythen

Beim ersten Sichtkontakt mit einem Boss läuft ein 4,6 Sekunden langer Kurzfilm. Die acht Mythenbosse haben eigene Auftritte, die übrigen Bosse erscheinen während einer Sonnenfinsternis. Mit **Esc** oder **Überspringen** beendest du die Szene sofort. Während des Films ruht der Kampf. Der Spielstand merkt sich pro Boss, ob der Auftritt bereits begonnen hat.

Wähle unter **Spiel einrichten → Dungeon-Profil → Domänen der Mythen** eine Expedition durch acht Schauplätze. Im **Gottmodus** kannst du mit **Startebene** direkt zum gewünschten Boss springen. Die Seitengänge, Nebenräume und Funde variieren mit dem Startwert.

| Ebene | Schauplatz | Besonderheiten |
| --- | --- | --- |
| 1 | Kathedrale des Baphomet | Spitzbögen, Fensterrose, Bankreihen und ein Opferaltar am Ende des roten Läufers. Mit **U** kannst du dort fünf LP gegen eine Gabe eintauschen. |
| 2 | Krampus’ Almhütte | Holzbalken, verschneite Fenster, Geweihe, Schellen und ein Kamin. Die Seitenausgänge liegen hinter den Tischen. |
| 3 | Steinbruch des Bergtrolls | Erzloren und Felswände mit glühenden Rissen |
| 4 | Jagdhain des Zentauren | Lichtung mit Zielscheiben zwischen den Bäumen |
| 5 | Skulpturengarten der Medusa | Versteinerte Opfer zwischen Marmorsäulen und Schlangenmosaiken |
| 6 | Labyrinth des Minotaurus | Verwinkelte Gänge mit Doppelaxtreliefs und Stierhörnern |
| 7 | Fenrirs Frostpass | Eis, Ketten und Nordlichter über den Gipfeln |
| 8 | Sternenschrein des Tiefenorakels | Tentakel und ein gewaltiges Auge unter dem Sternenhimmel |

Die Bänke und Tische lassen den Blick über die Einrichtung frei und blockieren den Weg. In eigenen Profilen aktiviert `sanctum: true` den Grundriss des unter `boss` gesetzten Mythenbosses ab 15 × 15 Feldern. Die Pläne stehen in `sanctums.js` und beginnen mit der Eingangsreihe.

## Sagenkrypten

Unter **Spiel einrichten → Dungeon-Profil → Sagenkrypten** führt dich eine Expedition durch acht Bossräume. Vor einem Spezialangriff erscheint eine Warnung. Verlasse das anvisierte Feld, bis der Angriff vorbei ist. Die Streitaxt verbraucht zwei Züge und kann einem Boss Zeit zum Ausholen und Zuschlagen geben.

| Ebene | Boss | Besonderheit |
| --- | --- | --- |
| 1 · Der Knochenpass | Bergtroll | Seine eisenbeschlagene Holzkeule reicht zwei Felder weit. |
| 2 · Die ewige Jagd | Zentaur | Sein Jagdschuss trifft über fünf Felder in gerader Linie. |
| 3 · Die lange Winternacht | Krampus | Die Schellenkette raubt bis zu fünf Gold. |
| 4 · Der versteinerte Hof | Medusa | Wende den Blick ab, bevor du den nächsten Zug verbrauchst. |
| 5 · Das Labyrinth aus Eisen | Minotaurus | Nach dem Ansturm mit den Hörnern muss er sich erholen. |
| 6 · Der Riss am Weltenrand | Fenrir | Der Wolf springt drei Felder weit und ruht sich danach einen Zug aus. |
| 7 · Der Schlaf unter den Sternen | Tiefenorakel | Im Saal der tausend Augen greifen die Fangarme auch diagonal an. |
| 8 · Der Sabbat der Asche | Baphomet | Die schwarze Flamme trifft auch diagonal und durchdringt Rüstungen. |

Die Sagengestalten haben eigene Bilder im Monsterbuch und eigene Köpfe für die Trophäenwand unter **K**. Du kannst sie im Karteneditor platzieren. In anderen Profilen verteilt `encounters` in [config.js](config.js) zusätzliche Bosse nach Profil und Ebenennummer ab 1. Im endlosen Abstieg liegt der Saal der tausend Augen in jedem Durchlauf der Bauwerke auf einer Bossebene.

## Lebende Tiefen

Über **Spiel einrichten → Dungeon-Profil → Lebende Tiefen** kannst du alle sieben Schauplätze in einer Expedition erkunden. In Zufallsdungeons tauchen sie auch als einzelne Räume zwischen den Gängen auf.

| Schauplatz | Was dich erwartet |
| --- | --- |
| Verlassene Festhalle | Hinter roten Bannern stehen gedeckte Tafeln, erloschene Kerzen und umgestürzte Stühle. |
| Eishöhle | Zwischen Eiszapfen und Kristallen sind Gegner im Eis eingeschlossen. Kommst du auf vier Wegfelder heran, erwachen sie nach zwei bis vier Zügen. Außer Reichweite pausiert das Auftauen. Ein Treffer sprengt das Eis sofort. |
| Unterirdischer Wald | Glühwürmchen tanzen zwischen abgestorbenen Baumriesen, Nebel zieht über den Boden. |
| Bibliothek der Verdammten | Lose Seiten wirbeln vor hohen Regalen. In der großen Bibliothek erreichst du die Galerie über goldene Treppen. |
| Endloser Abgrund | Holzstege führen über die Tiefe. Violette Funken steigen aus dem Abgrund auf. |
| Knochenkathedrale | Riesige Schädel flankieren die Rippenbögen im Mittelschiff. |
| Lebendes Gewölbe | Augen verfolgen dich aus pulsierenden Wänden. Die Türen atmen und tragen Zähne. |

Die Dekoration versperrt keine Wege. Für die Räume brauchst du keine neuen Tasten. Bereits erkundete Karten behalten ihren Grundriss.

## Die Nachtlande

Wähle **Die Nachtlande** über die Themenwelten oder unter **Spiel einrichten**. Die zehn Etagen führen durch eine Kathedrale mit Buntglasfenstern, einen Pilzwald, einen unterirdischen See mit Stegen, eine Folterkammer, eine Knochenkathedrale, ein pulsierendes Fleischgewölbe, eine Bibliothek, einen Abgrund mit schmalen Brücken, eine Festhalle und eine verlassene Stadt.

- In Kathedrale, Bibliothek und Stadt betrittst du eine goldene Treppe und drückst **E**. Die Galerie hat eine eigene Karte, eine bewachte Truhe und einen zweiten Treppenabgang. Das jeweils andere Stockwerk pausiert. Dein Gefolge kommt mit.
- Die Pendelklingen der Folterkammer treffen in jedem geraden Zug. Die Karte warnt in Rot, wenn der nächste Zug gefährlich ist. Auf der Klinge verlierst du 4 LP, deine Gegner 6 LP.
- In der Bibliothek öffnest du das verborgene Regal mit **E**. Die neunte Etage ist auch in älteren Spielständen eine trockene Festhalle.
- Die Raumstile kommen auch in neu generierten Mischdungeons vor. Die großen Grundrisse mit Galerien und Brücken entstehen auf den dafür konfigurierten Etagen.

## Wurzeldom

Über **Spiel einrichten → Dungeon-Profil → Wurzeldom** betrittst du die Sporenbasilika. Leuchtende Pilzkolonien wachsen an Steinpfeilern und Sporen treiben zwischen den Bögen. Auf der zweiten Etage überwuchern Baumstämme und Ranken die Halle. Im fünf Stockwerke hohen Herz des Urwalds bewacht der Borkenkönig den Herzsamen.

Im **Dungeon-Editor** wählst du Deckenhöhe und Wandbewuchs unabhängig voneinander. Die Auswahl wird beim Speichern und im Kartenexport mitgeführt. Alte Karten verwenden die Werte des gewählten Profils.

## Zwei weitere Welten

Die beiden Weltenschaltflächen unter der Ausrüstung öffnen die Einrichtung für jeweils drei Etagen. Die Pixelgrafiken und Abenteuer wurden für dieses Spiel entwickelt.

- **Gelbe Vesper** greift die apokalyptische Stimmung von [MÖRK BORG](https://www.morkborg.com/) auf. Unter der schwarzen Sonne durchquerst du Glockenhöfe mit Opferaltären. Alle 20 Züge schlägt eine Glocke. Je nach Fluchstufe richten Gegner 1 bis 3 Punkte mehr Schaden an. Glockenbüßer heilen sich bei jedem Angriff um 1 LP, solange der Fluch wirkt. Ab dem siebten Schlag kostet jedes Läuten zusätzlich 5 LP. Mit F verbrauchst du ein Omen und senkst den Fluch um bis zu zwei Stufen. Altäre enthalten weitere Omen. Besiege den Glockenwurm und birg das Siegel.
- **Lichtschacht** greift die Lichtknappheit und Schatzsuche aus [Shadowdark](https://www.thearcanelibrary.com/pages/shadowdark) auf. Die Fackel brennt in den Tropfsteingängen 30 Züge. Ohne Licht schrumpft die Sicht und Gegner verursachen einen Punkt mehr Schaden. Nachtzehrer bewegen sich im Licht jeden vierten Zug, im Dunkeln jeden Zug. Jede Etage beginnt mit einer brennenden Fackel und einer Reserve. Knochenhorte liefern Nachschub und 20 EP. Im letzten Gewölbe bewacht das Tiefenmaul das Grubenlicht.

## Sammlung

Drücke **K** oder wähle **Sammlung** im Expeditionsprotokoll. Deine Figuren teilen sich die erspielte Sammlung im selben Browser an derselben Spieladresse. Sie überdauert Tod und Neustart und wird getrennt von Spielständen gespeichert. Beim Export einer Figur oder eines Spielstands wird sie nicht mitgenommen.

Im **Gottmodus** sind alle Einträge, Köpfe, Erfolge, Optiken und Kampfsiegel sofort verfügbar. Der Modus speichert seine Auswahl und die Namen erlegter Bosse separat. Wechselst du zurück zur Expedition, Arena oder einem anderen Modus, gelten wieder deine erspielten Freischaltungen. Bei neuen Gottmodus-Läufen behält die aktive Figur beim Wechsel Axt und Speer nur, wenn sie diese vor dem Einstieg in den Gottmodus bereits besaß. Ältere Spielstände behalten ihr bisheriges Verhalten.

- Das **Monsterbuch** zeichnet gesichtete oder besiegte Gegner mit Bild und Grundwerten auf. Regionale Formen und seltene Varianten haben eigene Einträge.
- An der **Trophäenwand** hängt nach dem ersten Sieg über jede Bossart ihr Kopf. Die Plakette nennt den zuletzt besiegten Boss dieser Art. Jeder Boss erhält beim Erscheinen einen zufälligen Namen, den er nach dem Laden behält. Im Kampf siehst du seinen Namen, seine Art und seine verbleibenden Lebenspunkte.
- Unter **Waffenoptiken** wählst du zuerst die Waffe und dann eine freigeschaltete Optik. Neben dem Original und vier allgemeinen Optiken gibt es vier animierte Meisterschaftsoptiken. Die Auswahl ändert keine Kampfwerte.
- Die Namen und Bedingungen der 17 **geheimen Erfolge** erscheinen erst beim Freischalten. Die Sammlung zeigt außerdem deine tiefste erreichte Ebene im endlosen Abstieg.

### Meisterschaften, Goldvarianten und Porträts

Unter **K → Meisterschaften** siehst du die 20 Waffenaufgaben und deinen Fortschritt. Ein Angriff kann einen Punkt bringen. Beim Sternenbogen zählen Schüsse ab fünf Feldern, beim Gorgonenblick zählt das Zerschmettern einer Starre. Für jede gemeisterte Waffe erhältst du vier animierte Optiken mit Feuer, Seelen, Blitzen und Blut. Klicke auf eine Aufgabe, um die Optiken für diese Waffe zu öffnen.

Gruftratte, Grabkriecher, Skelettwache und Eisenwache können in goldener Gestalt erscheinen. Für jede dieser Kreaturen ohne andere Variante liegt die Chance bei 4,5 Prozent auf neu erzeugten Expeditionsebenen. Die Sichtung füllt einen der vier Goldplätze im Monsterbuch. Ein Sieg bringt dreifaches Gold.

**K → Porträts** bietet neben dem Berufsporträt sechs Masken. Du erhältst sie für den ersten Wachhund, die erste Schmiedearbeit, sechs Bossköpfe, zwei Goldvarianten, fünf Waffenmeisterschaften und den ersten Wochensieg. Die Auswahl gilt für alle Figuren der jeweiligen Sammlung.

### Wochenaufgabe und Ruhmeshalle

Unter **Spiel einrichten → Spielmodus → Wochenaufgabe** findest du die aktuelle Prüfung. Sie wechselt zwischen doppelten Fallen ohne Einsatz der Hand Gottes, einer größeren Monsterschar mit zehn benötigten Siegen, Goldsuche ohne Wandfackeln und einem Schmiedeauftrag mit begrenzten Truhen. Profil und Seed sind vorgegeben. Ein gespeicherter Lauf behält beim Wochenwechsel seine Aufgabe. Jede Woche bringt höchstens eine Medaille.

**K → Ruhmeshalle** zeigt das aktuelle Ziel, die Zahl der Medaillen und deine zehn besten abgeschlossenen Läufe. Es zählen 100 Punkte je erreichter Ebene, 10 je besiegtem Gegner, ein Punkt je Gold und 500 für den Sieg. Bei Gleichstand gewinnt die kleinere Zugzahl. Pro Lauf zählt das beste Ergebnis. Im Gottmodus werden keine Medaillen oder Ranglistenplätze vergeben.

### Verborgene Enden und begehbare Halle

Beim Bergen des Relikts entscheidet deine Spielweise über eines von sechs Enden. Begleiter, Urteile der Hand Gottes, Umbauten und dein Goldvorrat können den Ausgang verändern. **K → Enden** verrät Hinweise und bewahrt bereits erlebte Geschichten auf.

In **K → 3D-Halle** hängen deine Bossköpfe, Kampfsiegel, Waffen, Relikte und Schätze. Der Saal der Legenden und bis zu fünf weitere Säle stellen deine neuen Funde aus. Gehe mit **↑/↓**, drehe dich mit **←/→** oder nutze die Schaltflächen. Die Türen liegen in der Mitte der Seitenwände. Die Reiter springen direkt zum gewünschten Saal. Die Expedition ruht bis zum Schließen der Sammlung mit **Esc**. Im Gottmodus sind alle 167 Plätze belegt.

### Kabinett, Titel und Gefolge

**K → Kabinett** zeigt die sieben Legenden und 100 Kuriositäten. Besiegte Bosse, Elitegegner, Chimären und abgeschlossene Begegnungen geben je einen Fund, echte Truhen mit 45 % Wahrscheinlichkeit. Bis zur vollständigen Sammlung gibt es keine doppelten Stücke.

Unter **K → Bilanz & Gefolge** siehst du deine Lieblingswaffe, deine Siege, Todesursachen und seltenen Begegnungen. Dort wählst du einen der sieben freispielbaren Titel. Mit zehn Kuriositäten kannst du den Höllenschädel rufen, der Gegner in Brand setzt. Zwei Legenden schalten die Schnapptruhe frei. Jeder Biss bringt ein Gold. Pro Lauf ist ein Ruf möglich und du brauchst einen freien Gefolgsplatz.

Die neue Bilanz beginnt ab Version 2.13.0 und bleibt wie die Sammlung lokal im Browser. Der Gottmodus hat eine eigene, vollständig freigeschaltete Sammlung. Spielstände enthalten Mutationen, Portale, Wächter, Begleiter und den Rückweg aus einer geheimen Welt.

Ältere Trophäen und Erfolge zählen für die neuen Porträts und die Halle. Waffenaufgaben, Goldsichtungen und Funde werden ab Version 2.11.0 aufgezeichnet. Gefundene Waffen oder Relikte bleiben als Ausstellungsstücke erhalten. Die Freischaltung der Bosswaffen richtet sich weiterhin nach der Trophäenwand.

### Kampfsiegel

Sechs besondere Trophäen verändern die Treffer und Todesstöße deiner Waffen. Wähle unter **K → Kampfsiegel** ein freigeschaltetes Siegel. Noch einmal anklicken legt es ab. Die Effekte verändern keine Kampfwerte. Bereits erreichte Erfolge zählen für die neuen Siegel.

| Trophäe | Freischaltung | Effekt |
| --- | --- | --- |
| Krone der Henker | Einen Boss besiegen | Goldene Klingen |
| Seelenkäfig | Einen Gegner mit dem Zombieherz binden | Fliehende Seelen |
| Stern aus Asche | Mindestens drei Gegner mit einer Bombe töten | Glühende Splitter |
| Runenamboss | Eine Waffe umbauen | Blitzschläge |
| Kelch der Witwe | Das Relikt einer Expedition bergen | Blutfontäne |
| Auge der Leere | Ebene zehn im endlosen Abstieg erreichen | Sog der Leere |

## Eigene Dungeon-Profile

In [config.js](config.js) kannst du unter `profiles` weitere Profile ergänzen. Jedes Profil erhält einen Namen, eine Beschreibung, Startwerte und ein Array von Etagen. `defaultProfile` wählt das Profil für den ersten Start.

| Einstellung | Bedeutung |
| --- | --- |
| `health`, `potions`, `heal`, `rest` | Maximale Lebenspunkte, Starttränke, Heilung pro Trank und Heilung bei einem Etagenwechsel |
| `floors` | 1 bis 20 Etagen in ihrer Spielreihenfolge |
| `width`, `height` | Kartenmaße von 11 bis 51 Feldern, gerade Werte werden auf die nächste ungerade Zahl gesetzt |
| `hall` | Bei `true` beginnt eine Zufallskarte in einem Mittelschiff mit massiven Pfeilern, Querbögen und Seitengängen. |
| `architecture` | Ab 15 × 17 Feldern kannst du einen Wert aus [Zehn Abgründe](#zehn-abgründe) oder `feast`, `ice`, `woods`, `library`, `abyss`, `bones`, `flesh`, `glass`, `forest`, `lake`, `prison`, `city` oder `tentacles` wählen. `tentacles` erzeugt den Saal der tausend Augen. |
| `variety` | Standardmäßig wechseln die Räume ihren Stil. Mit `false` gelten `ceiling` und `growth` auf der ganzen Etage, sonst nur im Eingangsbereich. |
| `ceiling` | Raumhöhe von 1 bis 5. Ohne Angabe sind Hallen und Eisenetagen 3 Einheiten hoch, Moosetagen 2 und übrige Etagen 1. |
| `growth` | `fungi` für Leuchtpilze, `roots` für Baumstämme und Ranken, `wild` für beides, `none` für kahle Wände. Moosetagen verwenden standardmäßig `wild`. |
| `rooms`, `loops` | Versuche für zusätzliche Räume und gewünschte Querverbindungen |
| `monsters`, `treasures`, `traps`, `torches` | Anzahl der Objekte, soweit passende Felder frei sind |
| `enemies` | Auswahl aus `rat`, `skeleton`, `slime`, `sentinel`, `confessor`, `faceless`, `eater`, `thief`, `jaws`, `digger`, `mimic`, `cathedral` und `god`. In zufälligen Gewölben kann jeder dritte Platz durch ein besonderes Monster ersetzt werden. |
| `weapon` | Garantierte Waffe in der Starttruhe. Für neue Funde `axe` oder `spear` verwenden. |
| `theme` | `ember`, `moss` und `iron` ändern die Farbpalette. `gallows` aktiviert zusätzlich den Fluch, `ink` den Fackelverbrauch. |
| `boss` | Bei `true` sperrt der Boss der jeweiligen Welt den Durchgang. Für eine Sagengestalt verwende `"troll"`, `"centaur"`, `"krampus"`, `"medusa"`, `"minotaur"`, `"fenrir"`, `"oracle"` oder `"baphomet"`. |

Ein Seed und ein Profil erzeugen dieselben Karten und Startverteilungen. Lässt man das Seed-Feld leer, wählt das Spiel einen zufälligen Seed. Änderungen an einem Profil werden beim Neuladen eingelesen und starten für dieses Profil einen neuen Spielstand.

## Tests

Mit Node.js im Modulordner `node --test tests/chronicle.test.cjs tests/soundscape.test.cjs` ausführen. Die Tests benötigen keine zusätzlichen Pakete.
