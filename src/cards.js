/* KARTEN. Eine Zeile = eine Karte.
   {A} {B} = zufällige Namen. {1} {2} {3} = kleine, mittlere, große Schluckzahl.
   ~m3 = ab 3 Spielern. ~t10 = 10-Sekunden-Timer. ~s = Silvesterkarte.
   ~r5|gruppe|Text = Regel für 5 Karten, danach zeigt die App den Text.
   Zwei Regeln derselben Gruppe laufen nie gleichzeitig. */
const CARDS = {
harmlos: `
Alle flüstern ab jetzt. Wer laut wird, trinkt {2}. ~r5|sprache|Ihr dürft wieder normal laut reden.
Niemand darf mehr „ja“ oder „nein“ sagen. Jeder Ausrutscher kostet {1}. ~r6|wort|„Ja“ und „nein“ sind wieder erlaubt.
Alle trinken nur noch mit der schwachen Hand. Wer es vergisst, trinkt {2} extra. ~r6|hand|Ihr dürft wieder mit jeder Hand trinken.
{A} ist Dirigent. Hebt {A} die Hand, müssen alle summen. Wer zuletzt einsteigt, trinkt {1}. ~r5|geste|{A} legt den Taktstock ab.
Vornamen sind verboten. Wer einen ausspricht, trinkt {2}. ~r5|wort|Ihr dürft euch wieder beim Namen nennen.
{A} spricht wie eine Nachrichtensprecherin oder ein Nachrichtensprecher. Wer dabei lacht, trinkt {1}. ~r4|sprache|{A} darf wieder normal sprechen.
Der Boden ist heilig: Vor jedem Trinken klopft ihr zweimal auf den Tisch. Vergessen kostet {2}. ~r6|hand|Das Klopfen hat ein Ende.
{A} und {B} sind Spiegelbilder: Trinkt eine Person, trinkt die andere mit. ~m3 ~r5|paar|{A} und {B} trinken wieder unabhängig.
Handys sind tabu, außer diesem hier. Wer seins anfasst, trinkt {3}. ~r8|handy|Ihr dürft eure Handys wieder anfassen.
Jeder Satz von {A} endet mit „und das ist Fakt“. Vergessen kostet {1}. ~r5|sprache|{A} muss keine Fakten mehr verkünden.
{A}, sing den Refrain eines Songs aus diesem Jahr mit voller Inbrunst oder trink {3}. ~s
{A}, halte aus dem Stand eine Dankesrede, als hättest du gerade den Oscar gewonnen. 20 Sekunden, sonst {3}. ~t20
{A}, nenne in 10 Sekunden fünf Vorsätze, die nie jemand einhält. Sonst trinkst du {3}. ~t10 ~s
{A}, mach 20 Sekunden lang einen Hahn nach, der verschlafen hat. Oder trink {3}. ~t20
{A}, lass {B} einen Satz bestimmen, den du sofort ganz dramatisch vorträgst. Weigerung kostet {3}.
{A} und {B}: Starrduell. Wer zuerst lacht oder wegschaut, trinkt {3}.
{A} und {B}: Schere, Stein, Papier, zwei Siege reichen. Wer verliert, trinkt {3}.
{A} und {B}: Armdrücken mit der schwachen Hand. Wer verliert, trinkt {2}.
{A} und {B}: Nennt abwechselnd Automarken. Wer stockt, trinkt {2}.
{A} und {B}: Nennt abwechselnd Dinge, die man an Silvester braucht. Wer stockt, trinkt {2}. ~s
{A} und {B}: Steht auf einem Bein. Wer zuerst wackelt, trinkt {2}.
{A} und {B}: Führt einen Handschlag vor, den ihr jetzt erfindet. Zehn Sekunden Zeit, sonst trinkt ihr beide {2}. ~t10
{A} und {B}: Sagt gleichzeitig eine Zahl von 1 bis 5. Gleiche Zahl: alle anderen trinken {3}. Sonst trinkt ihr {1}. ~m3
{A}, imitiere eine Person aus der Runde. Wird sie in 20 Sekunden erkannt, trinkt sie {2}. Sonst du. ~m3 ~t20
{A}, sprich 30 Sekunden ohne „ähm“ über Käsefondue. Jedes „ähm“ kostet {1}. ~t30
{A}, buchstabiere „Silvesterfeuerwerk“ rückwärts. Beim ersten Fehler trinkst du {3}. ~s
{A}, sag dreimal schnell „Fischers Fritz fischt frische Fische“. Versprecher kosten {2}.
{A}, sag dreimal schnell „Zwischen zwei Zwetschgenzweigen zwitschern zwei Schwalben“. Versprecher kosten {3}.
{A}, tanz 15 Sekunden ohne Musik und mit ernstem Gesicht. Oder trink {3}. ~t15
{A}, ruf eine Person an und wünsch ihr todernst frohe Ostern. Oder trink {3}.
{A}, schick jemandem aus deinen Kontakten nur das Wort „Kartoffelsalat“. Oder trink {3}.
{A}, zeig das älteste Foto auf deinem Handy und erzähl die Geschichte dazu. Oder trink {2}.
{A}, zeig das peinlichste Selfie, das du freiwillig zeigst. Die Runde vergibt Noten. Verweigern kostet {3}.
{A}, erzähl einen Witz. Lacht niemand, trinkst du {2}. Lacht jemand, trinkt diese Person {2}.
{A}, verkauf der Runde dein Getränk in 20 Sekunden wie im Teleshopping. Wer es kaufen würde, trinkt {1}. Kauft niemand, trinkst du {3}. ~t20
{A}, erkläre das Wort „Raclette“, ohne „Käse“, „Pfanne“ oder „Essen“ zu sagen. Sonst {2}. ~s
{A}, erfinde sofort einen Trinkspruch, der sich reimt. Kein Reim, {3}. ~s
{A}, nenne in 10 Sekunden sieben Länder, die mit einem Vokal anfangen. Sonst {2}. ~t10
{A}, nenne in 10 Sekunden sechs Käsesorten. Sonst {2}. ~t10
{A}, nenne in 15 Sekunden acht Tiere mit mehr als vier Buchstaben, ohne nachzudenken. Sonst {2}. ~t15
{A}, geh wie ein Pinguin einmal um den Tisch. Oder trink {3}.
{A}, balanciere einen Löffel auf der Nase, fünf Sekunden lang. Klappt es, verteilst du {3}. Sonst trinkst du {2}. ~t5
{A}, wirf etwas Weiches in ein Ziel, das {B} bestimmt. Treffer: {B} trinkt {2}. Daneben: du trinkst {2}.
{A}, schätze die Uhrzeit, ohne nachzusehen. Pro volle fünf Minuten Abweichung trinkst du einen Schluck, höchstens {3}.
{A}, schließ die Augen. Welche Farbe hat das Oberteil von {B}? Falsch kostet {3}.
{A}, wie viele Tage hatte dieser Dezember bisher? Falsche Antwort oder langes Zögern: {2}. ~t5 ~s
{A}, sag das Alphabet rückwärts ab M auf. Beim Fehler trinkst du {2}.
{A}, komplimentiere {B} 15 Sekunden am Stück. Bei der ersten Pause trinkst du {2}. ~t15
{A}, erzähl deinen Tag als Horrorfilm-Trailer. 20 Sekunden, oder {3}. ~t20
{A}, spiel ohne Worte einen Film vor. Wird er in 30 Sekunden erraten, trinken alle anderen {2}. Sonst trinkst du {3}. ~t30
{A}, summ einen Weihnachtshit. Wer ihn zuerst errät, verteilt {2}. Errät ihn niemand, trinkst du {2}.
Stimmt ab: Wer schläft heute vor Mitternacht fast ein? Die Person trinkt {3} zum Wachwerden. ~m3 ~s
Stimmt ab: Wer bricht seinen Vorsatz als Erstes? Die Person trinkt {3}. ~m3 ~s
Stimmt ab: Wer würde eine Woche ohne Handy nicht überleben? Die Person trinkt {2}. ~m3
Stimmt ab: Wer wäre in einer Zombie-Apokalypse zuerst weg? Die Person trinkt {3}. ~m3
Stimmt ab: Wer kommt immer zu spät? Die Person trinkt {2}. ~m3
Stimmt ab: Wer kocht am schlechtesten? Die Person trinkt {2}, die beste Köchin oder der beste Koch verteilt {2}. ~m3
Stimmt ab: Wer hat heute das beste Outfit? Die Person verteilt {3}. ~m3 ~s
Stimmt ab: Wer redet am meisten? Die Person schweigt bis zur nächsten Karte oder trinkt {3}. ~m3
Stimmt ab: Wer würde bei einer Quizshow die einfachste Frage vergeigen? Die Person trinkt {2}. ~m3
Alle zeigen auf 3 auf die Person mit der lautesten Lache. Pro Finger, der auf dich zeigt, trinkst du einen Schluck, höchstens {3}. ~m3
Alle heben die Hand. Wer sie zuletzt oben hat, trinkt {2}.
Alle fassen etwas Goldenes an. Wer als Letztes etwas findet, trinkt {3}. ~s
Alle stehen auf. Wer zuletzt steht, trinkt {3}.
Alle halten die Luft an. Wer zuerst atmet, trinkt {2}. Bitte ehrlich bleiben.
Alle, die dieses Jahr ein Fitnessstudio bezahlt und kaum besucht haben, trinken {3}. ~s
Alle, die heute schon ihr Handy laden mussten, trinken {2}.
Alle, die ihren Vorsatz vom letzten Silvester gebrochen haben, trinken {3}. ~s
Alle, die dieses Jahr umgezogen sind oder den Job gewechselt haben, trinken {2}. ~s
Alle, die mehr als 20 ungelesene Nachrichten haben, trinken {3}.
Alle, die heute etwas Neues tragen, trinken {2}. ~s
Reihum: Nennt etwas, das glitzert. Wer stockt oder wiederholt, trinkt {2}. {A} fängt an. ~s
Reihum: Nennt Filme mit einer Zahl im Titel. Wer stockt, trinkt {2}. {A} fängt an.
Reihum: Zählt gemeinsam bis 20. Bei jeder Zahl mit 3 oder durch 3 teilbar klatscht ihr. Fehler kosten {2}. {A} fängt an.
Reihum: Ein Wort pro Person, zusammen wird es eine Geschichte. Wer sie ruiniert, trinkt {2}. {A} fängt an.
Reihum: Nennt etwas, das dieses Jahr passiert ist. Wer nichts mehr weiß, trinkt {3}. {A} fängt an. ~s
Reihum: „Ich packe meinen Koffer“ für die perfekte Silvesterparty. Wer etwas vergisst, trinkt {3}. {A} fängt an. ~s
La-Ola-Welle, drei Runden im Kreis, immer schneller. Wer sie unterbricht, trinkt {2}. {A} startet. ~m3
Kategorie nach Wahl: {A} nennt eine, alle antworten reihum. Wer stockt, trinkt {3}.
{A}, was war dein bester Moment dieses Jahr? Ehrlich erzählen und {3} verteilen. Oder ausweichen und {3} trinken. ~s
`,
frech: `
Alle flüstern ab jetzt wie bei einem schmutzigen Geheimnis. Wer laut wird, trinkt {2}. ~r5|sprache|Ihr dürft wieder normal laut reden.
{A} ist beleidigt und antwortet auf alles mit „Mir doch egal“. Jede andere Antwort kostet {2}. ~r5|sprache|{A} darf wieder nett sein.
{A} ist Fragemeister. Wer {A} eine Frage beantwortet, trinkt {2}. ~r6|wort|{A} ist nicht mehr Fragemeister.
Wer „trinken“ oder „Schluck“ sagt, trinkt {2}. Vorlesen zählt nicht. ~r6|wort|„Trinken“ und „Schluck“ sind wieder erlaubt.
{A} und {B} dürfen sich nicht ansehen. Jeder Blickkontakt kostet beide {1}. ~r5|paar|{A} und {B} dürfen sich wieder in die Augen schauen.
{A} ist Butler und schenkt allen nach. Wer sich selbst einschenkt, trinkt {2} extra. ~r6|dienst|{A} hat Feierabend als Butler.
Schimpfwörter sind verboten. Jedes kostet {2}. ~r6|wort|Ihr dürft wieder fluchen.
Alle siezen sich. Wer jemanden duzt, trinkt {2}. ~r5|wort|Ihr dürft euch wieder duzen.
{A} darf nicht lachen. Jedes Lachen kostet {2}. Der Rest gibt sein Bestes. ~r4|lachen|{A} darf wieder lachen.
Handys liegen gestapelt in der Mitte, dieses ausgenommen. Wer zuerst zugreift, trinkt {3}. ~r8|handy|Der Handystapel ist aufgelöst.
{A}, lies deine letzte gesendete Nachricht laut vor oder trink {3}.
{A}, lies deine letzten drei Suchanfragen vor oder trink {3}.
{A}, lass {B} zehn Sekunden durch deine Fotogalerie scrollen oder trink {3}. ~t10
{A}, zeig deine Bildschirmzeit von gestern. Mehr als fünf Stunden: {2}. Weigerung: {3}.
{A}, welche Lüge hast du dieses Jahr am häufigsten erzählt? Antworte oder trink {3}. ~s
{A}, was hast du über {B} gedacht, als ihr euch kennengelernt habt? Ehrlich oder {3}.
{A}, welche Eigenschaft von {B} nervt am meisten? Ehrlich oder {3}.
{A}, mit wem hier würdest du niemals zusammenwohnen? Antworte oder trink {3}. ~m3
{A}, wen hier würdest du anrufen, wenn du eine Leiche verstecken müsstest? Diese Person trinkt {2} mit dir. ~m3
{A}, was war dein peinlichster Moment dieses Jahr? Erzähl ihn oder trink {3}. ~s
{A}, wofür hast du dieses Jahr am sinnlosesten Geld ausgegeben? Betrag nennen oder {3} trinken. ~s
{A}, wann hast du zuletzt eine Krankheit vorgetäuscht? Erzähl es oder trink {3}.
{A}, welches Geschenk zu Weihnachten war eine Enttäuschung? Raus damit oder {3}. ~s
{A}, welchen Kontakt müsstest du längst löschen? Vorname reicht. Sonst {3}.
{A}, welches Gerücht über dich stimmt? Antworte oder trink {3}.
{A}, wann hast du zuletzt nüchtern etwas so richtig vermasselt? Geschichte oder {3}.
{A}, nenne den schlechtesten Musikgeschmack in der Runde. Die Person darf dir {2} geben. ~m3
{A}, beschreib {B} in drei Wörtern. Eins davon muss gemein sein. Sonst {3}.
{A}, imitiere {B}, bis jemand lacht. Schaffst du es nicht in 20 Sekunden, trinkst du {3}. ~t20
{A}, halte eine 20-sekündige Grabrede auf den guten Ruf von {B}. Oder trink {3}. ~t20
{A}, schreib deiner Mutter oder deinem Vater „Ich muss dir was beichten“ und löse es erst in drei Karten auf. Oder trink {3}.
{A}, {B} darf eine harmlose Nachricht an einen Kontakt deiner Wahl diktieren. Abschicken oder {3} trinken.
{A}, stell für die nächste halbe Stunde ein Profilbild ein, das {B} aussucht. Oder trink {3}.
{A}, ruf jemanden an und sing „Happy Birthday“, obwohl niemand Geburtstag hat. Oder trink {3}.
{A}, lies die letzte Sprachnachricht vor, als wäre sie ein Drama auf der Bühne. Oder trink {3}.
{A}, zeig deinen letzten Onlinekauf oder trink {3}.
{A}, lass die Runde deine Frisur neu stylen. Bleibt bis zur nächsten Wasserrunde so. Oder trink {3}.
{A}, twerke, moonwalke oder floss zehn Sekunden. Oder trink {3}. ~t10
{A}, mach {B} so übertrieben Komplimente, dass jemand rot wird. Klappt es, trinkt {B} {2}. Sonst du. ~t20
{A}, tausch ein Kleidungsstück oder Accessoire mit {B}. Wer sich weigert, trinkt {3}.
{A}, rede 20 Sekunden mit einem Gegenstand, als hättet ihr gerade Schluss gemacht. Oder trink {3}. ~t20
{A}, gestehe etwas. Die Runde entscheidet, ob es peinlich genug ist. Wenn nicht: {3}.
{A}, erzähl zwei Wahrheiten und eine Lüge. Wer falsch tippt, trinkt {2}. Liegen alle richtig, trinkst du {3}.
{A} und {B}: Beleidigt euch abwechselnd so kreativ wie möglich, ohne Schimpfwörter. Wer lacht, trinkt {3}.
{A} und {B}: Starrduell, aber die anderen dürfen stören. Wer lacht, trinkt {3}. ~m3
{A} und {B}: Wer hat mehr ungelesene Nachrichten? Diese Person trinkt {2}.
{A} und {B}: Wer hat den niedrigeren Akkustand? Diese Person trinkt {3}.
{A} und {B}: Diskutiert, wer von euch die schlimmere Ex-Geschichte hat. Die Runde entscheidet, wer verliert, trinkt {2}. ~m3
{A} und {B}: Nennt abwechselnd Ausreden, um eine Party früher zu verlassen. Wer stockt, trinkt {2}. ~s
{A} und {B}: Nennt abwechselnd Dinge, die man nie zur Schwiegermutter sagt. Wer stockt, trinkt {3}.
{A} und {B}: Beantwortet gleichzeitig, wer von euch der größere Chaot ist. Seid ihr uneinig, trinkt ihr beide {2}.
{A} und {B}: Rap-Battle, jede Seite zwei Zeilen. Der Applaus entscheidet, wer verliert, trinkt {3}. ~m3
Stimmt ab: Wer schreibt heute Nacht als Erstes dem oder der Ex? Die Person trinkt {3}. ~m3 ~s
Stimmt ab: Wer hat den schlechtesten Geschmack bei Dates? Die Person trinkt {3}. ~m3
Stimmt ab: Wer würde seine Freunde für eine Million verraten? Die Person trinkt {3}. ~m3
Stimmt ab: Wer ist betrunken am anstrengendsten? Die Person trinkt ein Glas Wasser, alle anderen {2}. ~m3
Stimmt ab: Wer schuldet hier jemandem noch Geld? Die Person trinkt {3}. ~m3
Stimmt ab: Wer stalkt am besten auf Social Media? Die Person trinkt {2} und verrät einen Trick. ~m3
Stimmt ab: Wer hat sich dieses Jahr am meisten blamiert? Die Person trinkt {3}. ~m3 ~s
Stimmt ab: Wer hat heute am längsten vor dem Spiegel gestanden? Die Person trinkt {2}. ~m3 ~s
Stimmt ab: Wer würde im Dschungelcamp als Erstes heulen? Die Person trinkt {3}. ~m3
Stimmt ab: Wer tut nur so, als hätte er oder sie alles im Griff? Die Person trinkt {3}. ~m3
Alle zeigen auf 3 auf die größte Dramaqueen. Pro Finger ein Schluck, höchstens {3}. ~m3
Alle zeigen auf 3 auf die Person, die morgen den schlimmsten Kater hat. Sie trinkt jetzt ein Glas Wasser. ~m3 ~s
Alle, die dieses Jahr jemanden geghostet haben, trinken {3}. ~s
Alle, die schon einmal ein Geschenk weiterverschenkt haben, trinken {2}. Wurde es hier verschenkt, {3}. ~s
Alle, die in dieser Runde schon über jemanden gelästert haben, trinken {3}. ~m3
Alle, die schon einmal eine Nachricht an die falsche Person geschickt haben, trinken {2}. Beste Geschichte verteilt {3}.
Alle, die heute schon im Handy ihre Ex-Person gesucht haben, trinken {3}. ~s
Alle, die schon einmal auf einer Firmenfeier negativ aufgefallen sind, trinken {3}.
Alle, die bei der Arbeit oder im Unterricht schon eingeschlafen sind, trinken {2}.
Alle, die in den letzten 24 Stunden gelogen haben, trinken {2}. Wer nicht trinkt, lügt vermutlich gerade.
Reihum: Nennt schlechte Anmachsprüche. Wer keinen mehr hat, trinkt {3}. {A} fängt an.
Reihum: Nennt etwas, das man an Silvester bereut. Wer stockt, trinkt {2}. {A} fängt an. ~s
Reihum: Jede Person nennt einen Vorsatz für die Person links von ihr. Der gemeinste gewinnt und verteilt {3}. {A} fängt an. ~m3 ~s
Reihum: Nennt Gründe, warum {A} noch nicht berühmt ist. Wer stockt, trinkt {2}. ~m3
Gerichtsverhandlung: {A} ist angeklagt, die Runde erfindet das Verbrechen. Überzeugt die Verteidigung nicht, {3}. ~t30 ~m3
{A}, wem hier würdest du dein Handy entsperrt geben? Tu es für 15 Sekunden oder trink {3}. ~t15
{A}, sag deinen Vorsatz fürs neue Jahr. Glaubt dir die Runde nicht, trinkst du {3}. ~s
{A}, fass dein Liebesleben dieses Jahr in einem Filmtitel zusammen. Oder trink {3}. ~s
`,
ab18: `
{A} flirtet mit jedem Satz. Wer dabei rot wird oder lacht, trinkt {2}. ~r5|sprache|{A} darf wieder ohne Flirten reden.
Alle flüstern ab jetzt so verführerisch wie möglich. Normale Stimme kostet {2}. ~r5|sprache|Ihr dürft wieder normal reden.
{A} und {B} sind ab jetzt ein Paar und nennen sich nur „Schatz“. Vergessen kostet {2}. ~r6|paar|{A} und {B} sind wieder getrennt.
Hängt an jeden Satz „im Bett“. Wer es vergisst, trinkt {1}. ~r4|sprache|Schluss mit „im Bett“.
{A} und {B} halten Händchen. Wer loslässt, trinkt {3}. Kein Interesse? Einfach überspringen. ~r4|hand|{A} und {B} dürfen loslassen.
{A} ist Fragemeister für unanständige Fragen. Wer antwortet, trinkt {2}. ~r6|wort|{A} ist nicht mehr Fragemeister.
„Sex“, „heiß“ und „nackt“ sind verboten. Jedes davon kostet {2}. ~r6|wort|Alle Wörter sind wieder erlaubt.
Zwinkert {A} dir zu, trinkst du {1}. Wer zurückzwinkert, gibt den Schluck zurück. ~r6|geste|{A} hat ausgezwinkert.
Vor jedem Trinken seht ihr jemandem tief in die Augen. Vergessen kostet {2}. ~r5|hand|Ihr dürft wieder ohne Blickkontakt trinken.
Wer lacht, sobald etwas zweideutig klingt, trinkt {1}. {A} ist Schiedsrichter. ~r5|lachen|Ihr dürft wieder über alles lachen.
{A}, wen hier würdest du um Mitternacht küssen? Antworte oder trink {3}. ~m3 ~s
{A}, wann hattest du zuletzt Sex? Antworte oder trink {3}.
{A}, was ist dein größter Abturner? Antworte oder trink {3}.
{A}, was macht dich sofort schwach? Antworte oder trink {3}.
{A}, wo war der ungewöhnlichste Ort, an dem du etwas mit jemandem hattest? Erzähl es oder trink {3}.
{A}, welche Fantasie hast du noch niemandem hier erzählt? Raus damit oder {3}.
{A}, wie viele Personen hast du dieses Jahr geküsst? Zahl nennen oder {3}. ~s
{A}, was war dein schlimmstes Date? Drei Sätze oder {3}.
{A}, was war dein peinlichster Moment im Bett? Erzähl ihn oder trink {3}.
{A}, hattest du schon einmal etwas mit jemandem, dessen Namen du nicht wusstest? Antworte oder trink {3}.
{A}, welche prominente Person dürfte heute Nacht klingeln? Antworte oder trink {2}.
{A}, welcher Song läuft bei dir im Schlafzimmer? Sing eine Zeile oder trink {3}.
{A}, lies deine letzte Flirtnachricht vor. Ohne Namen ist erlaubt. Oder trink {3}.
{A}, zeig das heißeste Foto von dir, das du noch jugendfrei findest. Oder trink {3}.
{A}, hast du schon einmal ein Nacktfoto verschickt? Ja oder nein, oder trink {3}.
{A}, an wen hast du zuletzt vor dem Einschlafen gedacht? Antworte oder trink {3}.
{A}, Licht an oder Licht aus? Begründe es überzeugend oder trink {2}.
{A}, was war die schlechteste Ausrede, mit der du jemanden abserviert hast? Oder trink {3}.
{A}, bereust du einen One-Night-Stand? Geschichte oder {3}.
{A}, was würdest du beim ersten Date nie zugeben? Gib es jetzt zu oder trink {3}.
{A}, nenne deinen Beziehungsstatus in Form eines Wetterberichts. Oder trink {2}.
{A}, welcher Vorsatz fürs Liebesleben steht fürs neue Jahr? Ehrlich oder {3}. ~s
{A}, bewerte dein Liebesleben dieses Jahr mit Sternen und einer kurzen Rezension. Oder trink {3}. ~s
{A}, was würdest du heute Nacht nur tun, wenn es morgen niemand erfährt? Antworte oder trink {3}. ~s
{A}, sag {B}, was an ihm oder ihr am attraktivsten ist. Oder trink {3}.
{A}, flüstere {B} etwas Unanständiges ins Ohr. Wird {B} rot, trinkt {B} {2}. Weigerung kostet dich {3}.
{A}, mach {B} mit dem schlechtesten Spruch an, den du kennst. Lacht {B}, trinkt {B} {3}. Sonst du.
{A}, lies den nächstbesten Text in Sichtweite vor, als wäre er ein Erotikroman. Oder trink {3}.
{A}, stöhne einmal so, als wäre es nur die Wärmflasche. Lacht die Runde, trinken alle anderen {2}. Weigerung: {3}.
{A}, iss oder trink etwas so verführerisch wie möglich. Zehn Sekunden oder {3}. ~t10
{A}, zieh ein Kleidungsstück deiner Wahl aus, Socken zählen. Oder trink {3}.
{A}, tanz 15 Sekunden so, als würdest du dafür bezahlt. Oder trink {3}. ~t15
{A}, {B} darf deine nächste Antwort in einer Dating-App oder an einen Flirt vorschlagen. Abschicken oder {3} trinken.
{A}, erkläre „Kondom“, ohne „Sex“, „Verhütung“ oder „Gummi“ zu sagen. 20 Sekunden, sonst {2}. ~t20
{A}, nenne in 10 Sekunden fünf Kosenamen, die wirklich jemand benutzt. Sonst {2}. ~t10
{A}, mach eine Sexszene aus einem schlechten Film nach, nur mit Geräuschen. Oder trink {3}.
{A}, beschreib dein letztes Mal nur mit einem Filmtitel. Oder trink {3}.
{A}, massier {B} 20 Sekunden die Schultern, wenn {B} mag. Sonst trinkt ihr beide {2}. ~t20
{A} und {B}: Schaut euch 20 Sekunden tief in die Augen. Wer lacht, trinkt {3}. ~t20
{A} und {B}: Stoßt mit verschränkten Armen an und trinkt beide {2}. ~s
{A} und {B}: Nennt abwechselnd Orte, an denen man Sex haben könnte. Wer stockt, trinkt {3}.
{A} und {B}: Nennt abwechselnd Dinge, die man im Bett besser nicht sagt. Wer stockt, trinkt {3}.
{A} und {B}: Spielt euer erstes Date nach. 30 Sekunden. Wer aus der Rolle fällt, trinkt {3}. ~t30
{A} und {B}: Verrat auf 3 gleichzeitig: Wer flirtet besser? Uneinig heißt {2} für beide.
{A} und {B}: Kuss auf die Wange, wenn ihr beide mögt. Sonst trinkt ihr beide {3}.
{A} und {B}: Schätzt gegenseitig, wie lange der letzte Kuss her ist. Wer weiter danebenliegt, trinkt {2}.
{A} und {B}: Macht euch abwechselnd Komplimente, jedes heißer als das davor. Wer aussteigt, trinkt {3}.
Stimmt ab: Wer küsst heute Nacht noch jemanden? Die Person trinkt {2}. ~m3 ~s
Stimmt ab: Wer hat die unanständigsten Gedanken? Die Person trinkt {3}. ~m3
Stimmt ab: Wer hätte am ehesten Sex auf einer Party? Die Person trinkt {3}. ~m3
Stimmt ab: Wer ist im Bett eher faul? Die Person trinkt {3} oder widerspricht überzeugend. ~m3
Stimmt ab: Wer flirtet, ohne es zu merken? Die Person trinkt {2}. ~m3
Stimmt ab: Wer hat die wildeste Vergangenheit? Die Person trinkt {3} oder erzählt etwas davon. ~m3
Stimmt ab: Wer würde am ehesten auf einer Dating-Show landen? Die Person trinkt {3}. ~m3
Stimmt ab: Wer hat dieses Jahr am meisten geflirtet? Die Person trinkt {3}. ~m3 ~s
Stimmt ab: Welche zwei hier wären das heißeste Paar? Beide trinken {2} zusammen. ~m4
Alle zeigen auf 3 auf die Person, die am besten küsst, geraten oder gewusst. Pro Finger ein Schluck, höchstens {3}. ~m3
Alle, die schon einmal etwas mit jemandem aus dieser Runde hatten, trinken {3}. Ausreden zählen nicht. ~m3
Alle, die schon einmal beim Sex erwischt wurden, trinken {3}. Beste Geschichte verteilt {3}.
Alle, die dieses Jahr eine Dating-App installiert haben, trinken {2}. Wieder gelöscht und neu installiert: {3}. ~s
Alle, die schon einmal den falschen Namen gesagt haben, trinken {3}.
Alle, die gerade an jemand Bestimmtes denken, trinken {2}.
Alle, die heute zu ihrer Unterwäsche extra etwas Rotes ausgesucht haben, verteilen {3}. Der Rest trinkt {1}. ~s
Alle, die schon einmal ein Date nur wegen des Essens hatten, trinken {2}.
Alle, die einer Ex-Person noch auf Social Media folgen, trinken {3}.
Reihum: „Ich hab noch nie …“, aber nur unanständig. Wer es schon getan hat, trinkt {2}. {A} fängt an.
Reihum: Nennt etwas, das beim ersten Date sofort zum Abbruch führt. Wer stockt, trinkt {2}. {A} fängt an.
Reihum: Jede Person sagt ein Wort, zusammen wird es ein Erotikroman. Wer lacht, trinkt {2}. {A} fängt an.
Reihum: Nennt Gegenstände in diesem Raum, die zweideutig klingen. Wer stockt, trinkt {2}. {A} fängt an.
{A}, küss, heirate, meide: {B} sucht drei Promis aus, du verteilst. Weigerung kostet {3}.
`};

/* Shot-Karten: alle Töne, sehr selten. Immer gegen eine Aufgabe tauschbar. */
const SHOTS = `
{A}, dieser Shot gehört dir. Tausch: Sing stattdessen 20 Sekunden ein Lied, das {B} aussucht.
{A} und {B}: ein Shot zusammen. Tausch: Tanzt 20 Sekunden miteinander, ohne zu lachen.
{A}, trink einen Shot oder lass {B} eine Frage stellen, die du ehrlich beantworten musst.
{A}, Shot auf das alte Jahr. Tausch: Halte ihm eine 20-sekündige Abschiedsrede.
{A}, bestimm eine Person für einen Shot. Tausch für sie: zehn Kniebeugen, laut gezählt.
Wer von {A} und {B} bei Schere, Stein, Papier verliert, bekommt einen Shot. Tausch: 15 Sekunden Hühnertanz.
{A}, Shot oder Wahrheit: Was weiß hier noch niemand über dich?
{A}, Shot auf deinen gebrochenen Vorsatz. Tausch: Mach 20 Sekunden Hampelmänner.
`;

/* MINISPIEL-INHALTE */
const BOMB = {
harmlos:'Dinge im Kühlschrank|Raclette-Zutaten|Getränke|Städte in Deutschland|Weihnachtslieder|Dinge aus Gold|Tiere im Zoo|Netflix-Serien|Wintersportarten|Süßigkeiten|Dinge in der Handtasche|Berühmte Paare|Pizzabeläge|Disney-Figuren|Dinge, die knallen|Vorsätze fürs neue Jahr'.split('|'),
frech:'Ausreden fürs Zuspätkommen|Dinge, die man heimlich googelt|Gründe, Schluss zu machen|Peinliche Bands|Schimpfwörter, die Oma benutzt|Dinge, für die man sich morgen schämt|Schlechte Tattoo-Ideen|Promis, die nerven|Dinge, die man am Ex-Partner hasst|Jobs, die niemand will|Ausreden beim Chef|Dinge, die man betrunken bestellt|Schlechte Geschenke|Dinge, die auf Partys kaputtgehen'.split('|'),
ab18:'Kosenamen|Orte für einen Quickie|Dinge auf dem Nachttisch|Abturner|Anmachsprüche|Filme mit heißen Szenen|Wörter für Sex|Dinge, die zweideutig klingen|Gründe für einen Korb|Promis, die man nicht wegschicken würde|Unterwäsche-Arten|Dinge, die man im Bett nicht sagt|Aphrodisierendes Essen|Lügen beim ersten Date'.split('|')};
const PAIRS = `Sekt|Bier;Raclette|Fondue;Silvester|Geburtstag;Rakete|Wunderkerze;Kater|Erkältung;Küssen|Umarmen;Sauna|Schwimmbad;Hotel|Campingplatz;Taxi|Bus;Döner|Pizza;Zahnarzt|Friseur;Oma|Lehrerin;Ex|Chef;Skifahren|Schlittschuhlaufen;Kino|Theater;Netflix|YouTube;Hund|Katze;Strand|See;Hochzeit|Beerdigung;Tattoo|Piercing;Karaoke|Konzert;Bett|Sofa;Kaffee|Energydrink;Winter|Herbst;Clown|Zauberer;Fitnessstudio|Yogakurs`.split(';').map(p=>p.split('|'));
const TERMS = {
harmlos:'Feuerwerk|Bleigießen|Raclette|Schneemann|Pinguin|Dinner for One|Luftschlange|Toilettenpapier|Zahnbürste|Känguru|Harry Potter|Titanic|Spaghetti|Staubsauger|Weihnachtsmann|Dönerspieß|Rolltreppe|Waschbär|Helene Fischer|Kaugummi|Achterbahn|Mumie|Brezel|Regenschirm|Vampir|Heißluftballon|Gurkenglas|Faultier|Polonaise|Konfetti|Wackelpudding|Eiffelturm|Fernbedienung|Einhorn|Sektkorken|Schnarchen|Fahrschule|Karaoke|Socken|Kuckucksuhr|Limbo|Gartenzwerg|Dinosaurier|Mikrowelle|Schwiegermutter|Bademeister|Popcorn|Kartoffelsalat|Discokugel|Wecker'.split('|'),
frech:'Kater|Blind Date|Steuererklärung|Filmriss|Lästern|Schwarzfahren|Betriebsfeier|Knutschfleck|Oberlehrer|Fremdschämen|Selfie-Stick|Ballermann|Rausschmeißer|Ausrede|Fettnäpfchen|Türsteher|Influencer|Seitensprung|Dramaqueen|Schnapsidee'.split('|'),
ab18:'Kondom|One-Night-Stand|Strip-Poker|Handschellen|Tanga|Quickie|Massageöl|Dirty Talk|Freunde mit Vorzügen|FKK-Strand|Lapdance|Knutschen|Sexting|Morgenlatte|Wonderbra|Kamasutra|Walk of Shame|Reizwäsche|Vorspiel|Dating-App'.split('|')};
