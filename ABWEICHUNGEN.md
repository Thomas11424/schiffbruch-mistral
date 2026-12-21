# Technische Abweichungen vom Original

Es wurden keine Kosten, Regeln, Kartenmaße, Texte, Assets oder Aktionsfolgen bewusst verändert. Die folgenden Unterschiede betreffen ausschließlich Web-APIs, Browser-Sicherheit, Timing oder Stellen, an denen das native Original von Speicherlayout beziehungsweise Undefined Behavior abhängt.

## 1. Spielstand: `localStorage` statt Binärdatei

**Original:** `Game::SaveGame()` schreibt den Speicher direkt als `save.dat`.  
**Web:** Derselbe Dateiname wird als Schlüssel im `localStorage` verwendet; die Daten liegen als JSON vor.

**Grund:** Browser dürfen aus Sicherheitsgründen nicht beliebig in das Dateisystem schreiben. Serialisiert werden dieselben Felder: `Scape`, `Guy`, die in `Game.cpp` aufgelisteten Globals, `TextBereich`, `SchatzGef` sowie `Animation`, `Phase` und `First` aller Bilder. Route, RNG-Zustand und gerenderte Schatzkarte bleiben wie im Original außerhalb des Spielstands. Native Binärdateien sind nicht kompatibel.

## 2. HTML5 Canvas statt DirectDraw/SFML-Fenster

**Original:** Exklusiver Fullscreen-Modus, DirectDraw-Surfaces und Flip, 1280×720.  
**Web:** Mehrere Offscreen-Canvas-Surfaces und ein sichtbarer Canvas, ebenfalls intern exakt 1280×720 (16:9).

**Grund:** DirectDraw ist eine Windows-API. `Surface` und `blitSurface()` übernehmen Rechtecke, Clipping, Skalierung, Selbst-Blitts und die Color Keys Magenta beziehungsweise Schwarz bei Credits. Die CSS-Darstellung skaliert nur bei abweichender Fenstergröße seitenverhältnistreu mit Letterboxing; Mauskoordinaten werden zurückgerechnet. Exklusiver Fullscreen und hardwarenahe Surface-Speicher sind im Browser nicht verfügbar.

## 3. Frame-Scheduling über `requestAnimationFrame`

**Original:** Nach einer initialen Sekunde läuft eine möglichst schnelle native Schleife mit DirectDraw-Flip.  
**Web:** Die Zustandslogik läuft pro `requestAnimationFrame`; die initiale Sekunde und die Zähler `Bild`/`LastBild` einschließlich Fünf-Sekunden-Glättung bleiben erhalten.

**Grund:** Browser kontrollieren die Framefrequenz und drosseln Hintergrund-Tabs. Die tatsächliche FPS-Zahl und damit framebasierte Animationszeit können deshalb von nativer Hardware abweichen. Es wurde keine neue feste Spiel-Tickrate oder Wallclock-Spielzeit eingeführt.

## 4. Browser-Ereignisse und Fenster schließen

**Original:** Globale SFML-Maus-/Tastaturabfrage und natives Schließen mit F4/Escape.  
**Web:** DOM-Ereignisse werden in `Direct.keys` und `Direct.mouse` gepuffert und mit denselben Flanken gepollt.

**Grund:** DOM ist die einzige Browser-Eingabeschnittstelle. Mauspositionen außerhalb des Fensters und globale System-Hotkeys sind nicht verfügbar. `window.close()` wird aufgerufen; Browser dürfen das Schließen eines nicht von Skript geöffneten Tabs verbieten. In diesem Fall stoppt die Anwendung und beendet die Sounds, ohne ein neues Menü zu erfinden. Sehr kurze Eingaben können wie im nativen Polling zwischen zwei Frames liegen.

## 5. Audio über `HTMLAudioElement`

**Original:** SFML-SoundBuffer/Sound mit 25 WAV-Dateien.  
**Web:** Ein Audio-Element pro Sound-ID mit denselben unveränderten WAV-Dateien, Standardlautstärken und Loop-Flags.

**Grund:** HTML-Audio ist die Browser-Entsprechung. Wie im aktuellen Original wird der `Volume`-Parameter von `PlaySound()` nicht angewendet und ein bereits spielender Sound nicht neu gestartet. Browser-Autoplay-Richtlinien können die erste Wiedergabe bis zur ersten Tastatur-/Mausinteraktion verschieben. Mixing und Ausgabe hängen vom Browser/Betriebssystem ab.

## 6. Gamma über SVG-Filter

**Original:** Getrennte DirectDraw-Gamma-Rampen für Rot, Grün und Blau.  
**Web:** Die Rampenwerte werden weiter berechnet; bei abweichenden Werten steuert ein SVG-`feComponentTransfer` die drei Kanäle. Bei 100/100/100 wird kein Filter verwendet.

**Grund:** Canvas besitzt keine DirectDraw-Gamma-Rampen. Browser-Farbmanagement und SVG-Filter können farblich geringfügig abweichen. Die Abschaltlogik verhindert zudem unnötige Filterkosten im Normalbetrieb.

## 7. Pixelzugriff statt nativer Surface-Speicherarithmetik

**Original:** `PutPixel()`/`GetPixel()` arbeiten mit `WORD*`- und Pitch-Arithmetik auf DirectDraw-Speichern.  
**Web:** Schatzkarte und Abspann lesen/schreiben RGBA-Pixel über Canvas-`ImageData`; die RGB-Formeln und `DWORD2RGB()` einschließlich ihrer ursprünglichen Shift-Werte bleiben erhalten.

**Grund:** Das native Speicherlayout ist im Browser nicht vorhanden. Der Originalcode verwendet dabei 16-Bit-Zeiger auf einer als 32 Bit initialisierten Surface und ist damit layout- beziehungsweise plattformabhängig. Eine byteweise Speicheremulation wäre keine verlässliche Wiederherstellung desselben Verhaltens. Daher sind pixelgenaue Unterschiede bei Schatzkarte/Credits möglich; dieser Punkt ist auch in der README als offener nativer Vergleich markiert.

## 8. Deterministische Behandlung früherer Out-of-Bounds-Zugriffe

**Original:** Einzelne Randzugriffe in `Compute`, `Fluss`, Routing und Objektzugriffen liegen außerhalb der C++-Arrays; das Verhalten ist Undefined Behavior.  
**Web:** Gültige `Scape`- und `Bmp`-Indizes bleiben unverändert. Ungültige liefern eine frische standardinitialisierte Kachel/einen leeren Bilddeskriptor. Optionale `LenMap`-Lesezugriffe brechen die Bedingung ab, statt eine Exception auszulösen.

**Grund:** Es gibt kein definiertes Originalverhalten, das 1:1 übernommen werden könnte. Die Regel verhindert Speicherverletzungen und Browserabstürze, ohne gültige Indizes oder Spielwerte zu verändern. Schreibzugriffe auf solche temporären Randobjekte werden nicht auf gültige Kacheln übertragen.

## 9. Synchron erzeugte Landschaft auf dem UI-Thread

**Original:** Fortschrittstexte und Generierung laufen in der nativen Schleife.  
**Web:** `NeuesSpiel()` behält dieselbe Aufrufreihenfolge, rechnet aber synchron auf dem Browser-Hauptthread.

**Grund:** Eine asynchrone Zerlegung würde Aufrufreihenfolge und Frame-Timing verändern. Dadurch können Fortschrittstexte erst nach einem längeren Generierungsblock sichtbar werden und die Seite kurz nicht auf Eingaben reagieren. Spielalgorithmus und RNG-Aufrufreihenfolge bleiben gleich.

## 10. System-Beep und Textkodierung

- `MessageBeep()` wird durch einen kurzen Web-Audio-Ton ersetzt; auch dieser unterliegt der Browser-Interaktionspflicht. Das native Systemgeräusch ist nicht als Asset vorhanden.
- Die RC-Texte werden als UTF-8 gelesen und unverändert in `strings.js` übernommen. Bereits im Repository vorhandene Ersatzzeichen (U+FFFD) werden nicht „korrigiert“. Die Ausgabe erfolgt weiterhin ausschließlich über die originalen Bitmap-Schriftatlanten, nicht über eine Systemschrift.

## 11. Präzisions- und Zufallskompatibilität

Dies sind Implementierungsmaßnahmen statt bewusster Gameplay-Abweichungen: `i16`, `i32`, `idiv`, `f32` und `ROUND` bilden die verwendeten C++-Typen und Integer-Divisionen nach. Der Zufallsgenerator implementiert den MSVC-LCG mit `214013`, `2531011` und `(state >> 16) & 0x7fff`, geseedet mit Sekunden wie `srand(time(nullptr))`; `Math.random()` wird nicht verwendet. Andere C-Runtimes als das Windows-Ziel können eigene `rand()`-Folgen besitzen.

## Verifikationsgrenzen

Ein nativer Windows/DirectDraw-Vergleich und ein hörbarer Abgleich aller Sounds waren in der Linux-Headless-Umgebung nicht möglich. Die automatisierten Tests ersetzen außerdem keinen mehrstündigen manuellen Spieldurchlauf. Diese Punkte sind in `README.md` ausdrücklich mit ❌ statt mit einem unbegründeten ✅ gekennzeichnet.

