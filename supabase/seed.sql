-- WikiGeno: Startinhalte. Nach schema.sql im Supabase SQL Editor ausführen.
-- Erzeugt aus content/seed.json (npm run seed:sql). Vorhandene Einträge bleiben unverändert.

insert into public.categories (slug, name, description, position) values ('grundlagen', 'Grundlagen', 'Was eine Genossenschaft ist und wodurch sie sich von anderen Rechtsformen unterscheidet.', 1) on conflict (slug) do nothing;
insert into public.categories (slug, name, description, position) values ('gruendung', 'Gründung', 'Von der Idee über die Satzung bis zur Eintragung ins Genossenschaftsregister.', 2) on conflict (slug) do nothing;
insert into public.categories (slug, name, description, position) values ('organe', 'Organe', 'Vorstand, Aufsichtsrat und Generalversammlung und ihre Aufgaben.', 3) on conflict (slug) do nothing;
insert into public.categories (slug, name, description, position) values ('mitgliedschaft', 'Mitgliedschaft', 'Beitritt, Geschäftsanteile, Rechte, Pflichten und Ausscheiden der Mitglieder.', 4) on conflict (slug) do nothing;
insert into public.categories (slug, name, description, position) values ('pruefung', 'Prüfung', 'Prüfungsverbände, Pflichtprüfung und Erleichterungen für kleine Genossenschaften.', 5) on conflict (slug) do nothing;

insert into public.articles (slug, title, summary, content, category_id, status) values ('eingetragene-genossenschaft', 'Eingetragene Genossenschaft', 'Die eingetragene Genossenschaft (eG) ist eine Rechtsform, deren Zweck die Förderung ihrer Mitglieder durch einen gemeinschaftlichen Geschäftsbetrieb ist.', 'Die **eingetragene Genossenschaft** (abgekürzt **eG**) ist eine Gesellschaft mit nicht geschlossener Mitgliederzahl. Ihr Zweck ist darauf gerichtet, den Erwerb oder die Wirtschaft ihrer Mitglieder oder deren soziale oder kulturelle Belange durch einen gemeinschaftlichen Geschäftsbetrieb zu fördern (§ 1 GenG). Rechtsgrundlage ist das [[Genossenschaftsgesetz]].

## Merkmale

- **Förderzweck:** Im Mittelpunkt steht der Nutzen für die Mitglieder, nicht die Rendite auf eingesetztes Kapital. Siehe [[Förderzweck]].
- **Offene Mitgliederzahl:** Mitglieder können beitreten und ausscheiden, ohne dass die Satzung geändert oder ein Notar eingeschaltet werden muss.
- **Mindestens drei Mitglieder:** Eine Genossenschaft braucht mindestens drei Mitglieder (§ 4 GenG).
- **Ein Mitglied, eine Stimme:** In der [[Generalversammlung]] hat grundsätzlich jedes Mitglied eine Stimme, unabhängig von der Zahl seiner Geschäftsanteile (§ 43 Abs. 3 GenG).
- **Beschränkte Haftung:** Für Verbindlichkeiten haftet den Gläubigern nur das Vermögen der Genossenschaft (§ 2 GenG). Siehe [[Geschäftsanteil und Haftung]].

## Rechtsnatur

Die eG ist eine juristische Person und gilt als Kaufmann im Sinne des Handelsgesetzbuchs (§ 17 GenG). Sie entsteht mit der Eintragung in das Genossenschaftsregister. Siehe [[Gründung einer Genossenschaft]].

## Organe

Die Genossenschaft hat einen [[Vorstand]], einen [[Aufsichtsrat]] und die [[Generalversammlung]]. Für Genossenschaften mit nicht mehr als 20 Mitgliedern sieht das Gesetz Erleichterungen vor, siehe [[Kleingenossenschaft]].

## Prüfung

Jede Genossenschaft muss einem [[Prüfungsverband]] angehören und wird von diesem regelmäßig geprüft, siehe [[Pflichtprüfung]].', (select id from public.categories where slug = 'grundlagen'), 'published') on conflict (slug) do nothing;

insert into public.articles (slug, title, summary, content, category_id, status) values ('genossenschaftsgesetz', 'Genossenschaftsgesetz', 'Das Genossenschaftsgesetz (GenG) regelt Gründung, Verfassung, Prüfung und Auflösung der eingetragenen Genossenschaft in Deutschland.', 'Das **Genossenschaftsgesetz** (**GenG**, amtlich: *Gesetz betreffend die Erwerbs- und Wirtschaftsgenossenschaften*) ist die zentrale Rechtsgrundlage der [[Eingetragene Genossenschaft|eingetragenen Genossenschaft]] in Deutschland.

## Inhalt

Das Gesetz regelt unter anderem:

- die Errichtung der Genossenschaft und den Mindestinhalt der [[Satzung]],
- die Rechtsverhältnisse der Genossenschaft und ihrer Mitglieder,
- die Organe [[Vorstand]], [[Aufsichtsrat]] und [[Generalversammlung]],
- die [[Pflichtprüfung]] und die [[Prüfungsverband|Prüfungsverbände]],
- das Ausscheiden einzelner Mitglieder,
- Auflösung, Insolvenz und Nachschusspflicht.

## Ergänzende Vorschriften

Neben dem Genossenschaftsgesetz gelten für Genossenschaften unter anderem das Handelsgesetzbuch (insbesondere die Vorschriften zur Rechnungslegung, §§ 336 ff. HGB), die Genossenschaftsregisterverordnung sowie das Umwandlungsgesetz.', (select id from public.categories where slug = 'grundlagen'), 'published') on conflict (slug) do nothing;

insert into public.articles (slug, title, summary, content, category_id, status) values ('foerderzweck', 'Förderzweck', 'Der Förderzweck verpflichtet die Genossenschaft, ihre Mitglieder durch den gemeinschaftlichen Geschäftsbetrieb zu fördern.', 'Der **Förderzweck** (auch *Förderauftrag*) ist das prägende Merkmal der [[Eingetragene Genossenschaft|eingetragenen Genossenschaft]]. Nach § 1 GenG muss der Zweck der Genossenschaft darauf gerichtet sein, den Erwerb oder die Wirtschaft ihrer Mitglieder oder deren soziale oder kulturelle Belange durch gemeinschaftlichen Geschäftsbetrieb zu fördern.

## Bedeutung

Die Mitglieder sind zugleich Eigentümer und Nutzer der Genossenschaft, etwa als Kunden, Lieferanten, Mieter oder Beschäftigte. Der wirtschaftliche Erfolg der Genossenschaft ist kein Selbstzweck, sondern Mittel, um die Mitglieder zu fördern.

## Beispiele

- Eine Wohnungsgenossenschaft versorgt ihre Mitglieder mit Wohnraum.
- Eine Einkaufsgenossenschaft verschafft ihren Mitgliedern günstige Einkaufsbedingungen.
- Eine Energiegenossenschaft erzeugt gemeinschaftlich Energie.
- Eine Sozial- oder Kulturgenossenschaft betreibt zum Beispiel einen Dorfladen, ein Kino oder eine Kindertagesstätte.

## Investierende Mitglieder

Die [[Satzung]] kann zulassen, dass Personen als *investierende Mitglieder* aufgenommen werden, die für die Nutzung der Einrichtungen der Genossenschaft nicht in Frage kommen (§ 8 Abs. 2 GenG). Das Gesetz stellt sicher, dass sie die übrigen Mitglieder nicht überstimmen können.', (select id from public.categories where slug = 'grundlagen'), 'published') on conflict (slug) do nothing;

insert into public.articles (slug, title, summary, content, category_id, status) values ('kleingenossenschaft', 'Kleingenossenschaft', 'Als Kleingenossenschaft wird üblicherweise eine Genossenschaft mit nicht mehr als 20 Mitgliedern bezeichnet, für die das Gesetz Erleichterungen vorsieht.', '**Kleingenossenschaft** ist kein gesetzlich definierter Begriff. Üblicherweise wird damit eine [[Eingetragene Genossenschaft|eingetragene Genossenschaft]] mit nicht mehr als 20 Mitgliedern bezeichnet, für die das [[Genossenschaftsgesetz]] Erleichterungen bei den Organen vorsieht.

## Erleichterungen bei den Organen

- **Vorstand:** Die [[Satzung]] kann bestimmen, dass der [[Vorstand]] aus nur einer Person besteht (§ 24 Abs. 2 GenG).
- **Aufsichtsrat:** Die Satzung kann auf einen [[Aufsichtsrat]] verzichten. Seine Rechte und Pflichten nimmt dann grundsätzlich die [[Generalversammlung]] wahr (§ 9 Abs. 1 GenG).

## Erleichterungen bei der Prüfung

Unabhängig von der Mitgliederzahl gibt es Erleichterungen, die an die Größe des Geschäftsbetriebs anknüpfen, etwa die vereinfachte Prüfung für Kleinstgenossenschaften (§ 53a GenG). Siehe [[Pflichtprüfung]].', (select id from public.categories where slug = 'grundlagen'), 'published') on conflict (slug) do nothing;

insert into public.articles (slug, title, summary, content, category_id, status) values ('gruendung-einer-genossenschaft', 'Gründung einer Genossenschaft', 'Die Gründung einer Genossenschaft führt von der Satzung über die Gründungsprüfung durch einen Prüfungsverband bis zur Eintragung ins Genossenschaftsregister.', 'Die Gründung einer [[Eingetragene Genossenschaft|eingetragenen Genossenschaft]] erfolgt in mehreren Schritten. Ein Notar ist für die Errichtung der Satzung nicht erforderlich; die Anmeldung zum Register muss jedoch öffentlich beglaubigt werden.

## Ablauf

1. **Geschäftsidee und Konzept:** Die Gründer klären, wie die Genossenschaft ihre Mitglieder fördern soll (siehe [[Förderzweck]]), und erstellen einen Wirtschaftsplan.
2. **Satzung:** Mindestens drei Gründungsmitglieder (§ 4 GenG) stellen die [[Satzung]] schriftlich auf und unterzeichnen sie (§ 5, § 11 GenG).
3. **Gründungsversammlung:** Die Mitglieder wählen die Organe, also [[Vorstand]] und [[Aufsichtsrat]], soweit die Satzung nichts anderes vorsieht.
4. **Gründungsprüfung:** Ein [[Prüfungsverband]] bescheinigt, dass die Genossenschaft zum Beitritt zugelassen ist, und gibt eine gutachtliche Äußerung dazu ab, ob nach den persönlichen oder wirtschaftlichen Verhältnissen eine Gefährdung der Belange der Mitglieder oder der Gläubiger zu besorgen ist (§ 11 Abs. 2 Nr. 3 GenG).
5. **Anmeldung:** Der Vorstand meldet die Genossenschaft beim zuständigen Registergericht zur Eintragung in das Genossenschaftsregister an (§ 11 GenG).
6. **Eintragung:** Mit der Eintragung erlangt die Genossenschaft die Rechte einer eingetragenen Genossenschaft (§ 13 GenG) und führt den Zusatz „eG“.

## Zwischen Gründung und Eintragung

Zwischen der Errichtung der Satzung und der Eintragung besteht die Genossenschaft als sogenannte *Vorgenossenschaft*. Wer in dieser Phase für sie handelt, sollte die damit verbundenen Haftungsfragen kennen.', (select id from public.categories where slug = 'gruendung'), 'published') on conflict (slug) do nothing;

insert into public.articles (slug, title, summary, content, category_id, status) values ('satzung', 'Satzung', 'Die Satzung ist das Grundgesetz der Genossenschaft. Sie bedarf der Schriftform und muss einen gesetzlichen Mindestinhalt haben.', 'Die **Satzung** (früher auch *Statut*) regelt die Verfassung der [[Eingetragene Genossenschaft|eingetragenen Genossenschaft]]. Sie bedarf der schriftlichen Form (§ 5 GenG).

## Mindestinhalt

Nach § 6 und § 7 GenG muss die Satzung unter anderem enthalten:

- die Firma und den Sitz der Genossenschaft,
- den Gegenstand des Unternehmens,
- Bestimmungen darüber, ob die Mitglieder im Insolvenzfall Nachschüsse leisten müssen (unbeschränkt, beschränkt auf eine Haftsumme oder gar nicht),
- Bestimmungen über die Form der Einberufung der [[Generalversammlung]] und die Beurkundung ihrer Beschlüsse,
- Bestimmungen über die Form der Bekanntmachungen der Genossenschaft,
- den Betrag des Geschäftsanteils und die Einzahlungen darauf (siehe [[Geschäftsanteil und Haftung]]),
- die Bildung einer gesetzlichen Rücklage zur Deckung von Bilanzverlusten.

## Satzungsänderung

Über Änderungen der Satzung beschließt die Generalversammlung (§ 16 GenG). Für bestimmte Änderungen verlangt das Gesetz eine Mehrheit von mindestens drei Vierteln der abgegebenen Stimmen. Die Änderung wird erst mit der Eintragung in das Genossenschaftsregister wirksam.', (select id from public.categories where slug = 'gruendung'), 'published') on conflict (slug) do nothing;

insert into public.articles (slug, title, summary, content, category_id, status) values ('vorstand', 'Vorstand', 'Der Vorstand leitet die Genossenschaft in eigener Verantwortung und vertritt sie gerichtlich und außergerichtlich.', 'Der **Vorstand** leitet die [[Eingetragene Genossenschaft|Genossenschaft]] unter eigener Verantwortung (§ 27 GenG) und vertritt sie gerichtlich und außergerichtlich (§ 24 Abs. 1 GenG).

## Zusammensetzung und Bestellung

- Der Vorstand besteht aus zwei Personen und wird von der [[Generalversammlung]] gewählt und abberufen. Die [[Satzung]] kann eine höhere Zahl sowie eine andere Art der Bestellung und Abberufung bestimmen, zum Beispiel durch den [[Aufsichtsrat]] (§ 24 Abs. 2 GenG).
- Bei Genossenschaften mit nicht mehr als 20 Mitgliedern kann die Satzung bestimmen, dass der Vorstand aus einer Person besteht (siehe [[Kleingenossenschaft]]).
- Die Mitglieder des Vorstands müssen grundsätzlich Mitglieder der Genossenschaft und natürliche Personen sein (§ 9 Abs. 2 GenG).

## Sorgfaltspflicht

Die Vorstandsmitglieder haben bei ihrer Geschäftsführung die Sorgfalt eines ordentlichen und gewissenhaften Geschäftsleiters einer Genossenschaft anzuwenden (§ 34 GenG). Bei Pflichtverletzungen können sie der Genossenschaft zum Schadensersatz verpflichtet sein.', (select id from public.categories where slug = 'organe'), 'published') on conflict (slug) do nothing;

insert into public.articles (slug, title, summary, content, category_id, status) values ('aufsichtsrat', 'Aufsichtsrat', 'Der Aufsichtsrat überwacht die Geschäftsführung des Vorstands. Kleine Genossenschaften können auf ihn verzichten.', 'Der **Aufsichtsrat** überwacht den [[Vorstand]] bei dessen Geschäftsführung (§ 38 GenG). Er kann dazu jederzeit Auskunft verlangen und die Bücher und Schriften der [[Eingetragene Genossenschaft|Genossenschaft]] einsehen.

## Zusammensetzung

Der Aufsichtsrat besteht, sofern die [[Satzung]] keine höhere Zahl festsetzt, aus drei von der [[Generalversammlung]] zu wählenden Personen (§ 36 GenG). Aufsichtsratsmitglieder dürfen nicht zugleich Vorstandsmitglieder sein (§ 37 GenG).

## Verzicht auf den Aufsichtsrat

Bei Genossenschaften mit nicht mehr als 20 Mitgliedern kann durch Bestimmung in der Satzung auf einen Aufsichtsrat verzichtet werden. In diesem Fall nimmt die Generalversammlung die Rechte und Pflichten des Aufsichtsrats wahr, soweit das Gesetz nichts anderes bestimmt (§ 9 Abs. 1 GenG). Siehe [[Kleingenossenschaft]].', (select id from public.categories where slug = 'organe'), 'published') on conflict (slug) do nothing;

insert into public.articles (slug, title, summary, content, category_id, status) values ('generalversammlung', 'Generalversammlung', 'In der Generalversammlung üben die Mitglieder ihre Rechte in den Angelegenheiten der Genossenschaft aus.', 'Die **Generalversammlung** ist das Organ, in dem die Mitglieder ihre Rechte in den Angelegenheiten der [[Eingetragene Genossenschaft|Genossenschaft]] ausüben (§ 43 GenG).

## Stimmrecht

Jedes Mitglied hat eine Stimme, unabhängig von der Zahl seiner Geschäftsanteile (§ 43 Abs. 3 GenG). Die [[Satzung]] kann unter engen gesetzlichen Voraussetzungen Mehrstimmrechte vorsehen.

## Aufgaben

Die Generalversammlung beschließt unter anderem über:

- die Feststellung des Jahresabschlusses und die Verwendung des Jahresüberschusses oder die Deckung eines Jahresfehlbetrags (§ 48 GenG),
- die Entlastung von [[Vorstand]] und [[Aufsichtsrat]],
- Änderungen der Satzung (§ 16 GenG),
- die Wahl der Mitglieder des Aufsichtsrats und, soweit die Satzung nichts anderes bestimmt, des Vorstands.

## Vertreterversammlung

Bei Genossenschaften mit mehr als 1.500 Mitgliedern kann die Satzung bestimmen, dass die Generalversammlung aus Vertretern der Mitglieder besteht (§ 43a GenG).', (select id from public.categories where slug = 'organe'), 'published') on conflict (slug) do nothing;

insert into public.articles (slug, title, summary, content, category_id, status) values ('geschaeftsanteil-und-haftung', 'Geschäftsanteil und Haftung', 'Mitglieder beteiligen sich mit Geschäftsanteilen an der Genossenschaft. Für Verbindlichkeiten haftet nur das Vermögen der Genossenschaft.', '## Geschäftsanteil

Der **Geschäftsanteil** ist der Betrag, bis zu dem sich ein Mitglied mit Einlagen an der [[Eingetragene Genossenschaft|Genossenschaft]] beteiligen kann. Seine Höhe legt die [[Satzung]] fest (§ 7 GenG). Die Satzung kann zulassen oder vorschreiben, dass sich ein Mitglied mit mehreren Geschäftsanteilen beteiligt (§ 7a GenG).

Das **Geschäftsguthaben** ist der Betrag, der tatsächlich auf die Geschäftsanteile eingezahlt ist, verändert um zugeschriebene Gewinne und abgeschriebene Verluste.

## Haftung

Für die Verbindlichkeiten der Genossenschaft haftet den Gläubigern nur das Vermögen der Genossenschaft (§ 2 GenG). Die Mitglieder haften den Gläubigern nicht persönlich.

## Nachschusspflicht

Die Satzung muss bestimmen, ob die Mitglieder im Fall der Insolvenz Nachschüsse zur Insolvenzmasse leisten müssen: unbeschränkt, beschränkt auf eine bestimmte Haftsumme oder überhaupt nicht (§ 6 Nr. 3 GenG).

## Ausscheiden

Ein Mitglied kann seine Mitgliedschaft zum Schluss eines Geschäftsjahres kündigen. Die Kündigung muss mindestens drei Monate vorher in schriftlicher Form erklärt werden; die Satzung kann eine längere Frist von höchstens fünf Jahren bestimmen (§ 65 GenG). Nach dem Ausscheiden wird das Geschäftsguthaben auf der Grundlage der Bilanz ausgezahlt (§ 73 GenG).', (select id from public.categories where slug = 'mitgliedschaft'), 'published') on conflict (slug) do nothing;

insert into public.articles (slug, title, summary, content, category_id, status) values ('pruefungsverband', 'Prüfungsverband', 'Jede Genossenschaft muss einem genossenschaftlichen Prüfungsverband angehören, der sie regelmäßig prüft.', 'Ein **genossenschaftlicher Prüfungsverband** ist ein Verband, dem das Prüfungsrecht staatlich verliehen wurde. Jede [[Eingetragene Genossenschaft|Genossenschaft]] muss einem solchen Verband angehören (§ 54 GenG).

## Aufgaben

- **Gründungsprüfung:** Vor der Eintragung gibt der Verband eine gutachtliche Äußerung zur Gründung ab. Siehe [[Gründung einer Genossenschaft]].
- **Pflichtprüfung:** Der Verband prüft die wirtschaftlichen Verhältnisse und die Ordnungsmäßigkeit der Geschäftsführung seiner Mitgliedsgenossenschaften. Siehe [[Pflichtprüfung]].
- **Betreuung:** Viele Verbände beraten ihre Mitglieder darüber hinaus in rechtlichen, steuerlichen und betriebswirtschaftlichen Fragen.

## Rechtsform und Aufsicht

Der Prüfungsverband soll die Rechtsform des eingetragenen Vereins haben (§ 63b GenG). Das Prüfungsrecht wird von der zuständigen obersten Landesbehörde verliehen (§ 63 GenG), die auch die Aufsicht über den Verband führt.

## Wahl des Verbands

Die Genossenschaft kann ihren Prüfungsverband frei wählen und unter Einhaltung der Kündigungsfrist wechseln. Scheidet sie aus einem Verband aus, muss sie einem anderen beitreten.', (select id from public.categories where slug = 'pruefung'), 'published') on conflict (slug) do nothing;

insert into public.articles (slug, title, summary, content, category_id, status) values ('pflichtpruefung', 'Pflichtprüfung', 'Bei der Pflichtprüfung stellt der Prüfungsverband die wirtschaftlichen Verhältnisse und die Ordnungsmäßigkeit der Geschäftsführung fest.', 'Die **Pflichtprüfung** dient dazu, die wirtschaftlichen Verhältnisse und die Ordnungsmäßigkeit der Geschäftsführung der [[Eingetragene Genossenschaft|Genossenschaft]] festzustellen. Geprüft werden die Einrichtungen, die Vermögenslage sowie die Geschäftsführung einschließlich der Führung der Mitgliederliste (§ 53 Abs. 1 GenG). Durchgeführt wird sie vom [[Prüfungsverband]].

## Prüfungsrhythmus

- Die Prüfung findet mindestens in jedem zweiten Geschäftsjahr statt.
- Bei Genossenschaften, deren Bilanzsumme 2 Millionen Euro übersteigt, findet sie in jedem Geschäftsjahr statt.

## Prüfung des Jahresabschlusses

Überschreitet die Genossenschaft bestimmte Größenmerkmale bei Bilanzsumme und Umsatzerlösen, ist im Rahmen der Pflichtprüfung auch der Jahresabschluss unter Einbeziehung der Buchführung und des Lageberichts zu prüfen (§ 53 Abs. 2 GenG).

## Vereinfachte Prüfung

Für Kleinstgenossenschaften sieht § 53a GenG unter bestimmten Voraussetzungen eine vereinfachte Prüfung vor, bei der sich der Verband bei jeder zweiten Prüfung auf die Durchsicht eingereichter Unterlagen beschränken kann.

## Prüfungsbericht

Der Verband berichtet schriftlich über das Ergebnis der Prüfung (§ 58 GenG). Der [[Vorstand]] muss den Prüfungsbericht bei der Einberufung der nächsten [[Generalversammlung]] als Gegenstand der Beschlussfassung ankündigen (§ 59 GenG).', (select id from public.categories where slug = 'pruefung'), 'published') on conflict (slug) do nothing;
