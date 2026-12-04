# Euro-Center Translation Audit (EN → DE / ES / FR)

**Review date:** November 19, 2026  
**Scope:** 4 pages × 3 languages = 12 source–translation pairs; `Internationalization.md` was also reviewed.  
**Priorities:** P0 — critical factual or subject-matter distortion; P1 — material meaning, terminology, or UX deviation; P2 — copyediting, localization, markup, or ambiguous terminology.  
**Status:** proposed corrections, **not** final text validated by a professional native speaker, lawyer, or medical editor.

## Summary

- **52 issues** identified: **9** P0, **26** P1, **17** P2. This is a count of **issues, not unique words**; the same defect in different files is counted separately.
- By language: German — **20**, Spanish — **17**, French — **15**. The issue count is not the proportion of poor sentences and is not a statistical assessment of language quality.
- Fix P0 and P1 issues in **Home**, **About**, and **Services** first, before publication.
- The use of any specific AI system cannot be inferred from the finished translations; the findings point to translation defects, a lack of an agreed glossary, and/or insufficient QA.

## How to read the references

The format `home.md:L150 → home_FR.md:L147` gives the line number in the English source file and the corresponding agency translation file. For long sentences, the quotation is a **representative exact excerpt**, not the entire sentence. “Translation Note” labels and editorial headings in the source Markdown should not automatically be treated as text visible on the website.

## Issue catalog (source → translation → correction)

### About Us

#### ABOUT-01 · DE · P0

**Source:** `about-us.md:L26` → `about-us_DE.md:L24`  
**Original (EN):** EC's case handling system  
**Current translation:** Fallbearbeitungssystems der EU-Kommission  
**Proposed correction:** Fallbearbeitungssystems von Euro-Center  
**Comment:** EC was incorrectly expanded as the European Commission, changing who owns the system.

#### ABOUT-02 · DE · P1

**Source:** `about-us.md:L23` → `about-us_DE.md:L21`  
**Original (EN):** AA quotations  
**Current translation:** Sanitätsflug-Referenzen  
**Proposed correction:** Kostenvoranschläge für Ambulanzflüge  
**Comment:** Quotations are price estimates, not references; AA means air ambulance (confirmed by the Home page).

#### ABOUT-03 · ES · P1

**Source:** `about-us.md:L23` → `about-us-en-es-KP-C.md:L21`  
**Original (EN):** AA quotations  
**Current translation:** Citas de AA  
**Proposed correction:** Presupuestos de ambulancia aérea  
**Comment:** Citas means appointments or quotations; the term has the wrong meaning here.

#### ABOUT-04 · FR · P1

**Source:** `about-us.md:L23` → `about-us_FR.md:L21`  
**Original (EN):** AA quotations  
**Current translation:** Citations AA  
**Proposed correction:** Devis d'ambulance aérienne  
**Comment:** Citations means citations, not commercial quotations.

#### ABOUT-05 · ES · P1

**Source:** `about-us.md:L26` → `about-us-en-es-KP-C.md:L24`  
**Original (EN):** EC's case handling system  
**Current translation:** sistema de gestión de casos de la CE  
**Proposed correction:** sistema de gestión de expedientes de Euro-Center  
**Comment:** CE can refer to the European Commission; the brand/system owner should not disappear.

#### ABOUT-06 · FR · P1

**Source:** `about-us.md:L26` → `about-us_FR.md:L24`  
**Original (EN):** EC's case handling system  
**Current translation:** système de gestion des dossiers de la CE  
**Proposed correction:** système de gestion des dossiers d’Euro-Center  
**Comment:** CE is ambiguous and could be read as Commission européenne.

#### ABOUT-07 · ES · P2

**Source:** `about-us.md:L48` → `about-us-en-es-KP-C.md:L43`  
**Original (EN):** Providing high-quality international medical and travel assistance  
**Current translation:** Brindamos asistencia médica y de viaje internacional de alta calidad  
**Proposed correction:** Prestar servicios internacionales de asistencia médica y asistencia en viaje de alta calidad  
**Comment:** The first list item uses a personal form, while the following items use an infinitive and a personal form; the grammar should be made consistent.

#### ABOUT-08 · FR · P2

**Source:** `about-us.md:L69` → `about-us_FR.md:L61`  
**Original (EN):** Extensive. Reliable. Connected. Updated.  
**Current translation:** Etendu. Fiable. Connecté. A jour.  
**Proposed correction:** Étendu. Fiable. Connecté. À jour.  
**Comment:** Two diacritics are missing; the issue recurs in other sections/slides.

#### ABOUT-09 · DE · P2

**Source:** `about-us.md:L111` → `about-us_DE.md:L97`  
**Original (EN):** Euro-Center Professional in Office  
**Current translation:** Euro-Center Professionell im Büro  
**Proposed correction:** Euro-Center-Mitarbeiter im Büro  
**Comment:** The German construction in the alt text is incorrect: professionell is an adverb/adjective, not a noun.

#### ABOUT-10 · ES · P2

**Source:** `about-us.md:L111` → `about-us-en-es-KP-C.md:L97`  
**Original (EN):** Euro-Center Professional in Office  
**Current translation:** Euro-Center Profesional en Oficina  
**Proposed correction:** Profesional de Euro-Center en una oficina  
**Comment:** This is a calque from English; alt text should sound natural for accessibility.

### Home

#### HOME-01 · DE · P1

**Source:** `home.md:L106` → `home_DE.md:L104`  
**Original (EN):** Air ambulance quotations  
**Current translation:** Referenzen für Sanitätsflugdienste  
**Proposed correction:** Kostenvoranschläge für Ambulanzflüge  
**Comment:** The same terminology error as on the About page.

#### HOME-02 · DE · P1

**Source:** `home.md:L112` → `home_DE.md:L110`  
**Original (EN):** Corporate companies  
**Current translation:** Konzernunternehmen  
**Proposed correction:** Unternehmen / Firmenkunden  
**Comment:** Konzernunternehmen restricts the audience to subsidiaries of corporate groups, which the source does not.

#### HOME-03 · DE · P1

**Source:** `home.md:L114` → `home_DE.md:L111`  
**Original (EN):** are provided **full 24/7 medical assistance  
**Current translation:** erhalten** Umfassende medizinische Notfallhilfe  
**Proposed correction:** erhalten **umfassende medizinische Notfallhilfe  
**Comment:** The space before ** is missing, breaking the formatting; the capital letter inside the phrase is unnecessary.

#### HOME-04 · ES · P1

**Source:** `home.md:L114` → `home-en-es-KP-C.md:L111`  
**Original (EN):** are provided **full 24/7 medical assistance  
**Current translation:** reciben** Asistencia médica completa  
**Proposed correction:** reciben **asistencia médica integral  
**Comment:** The Markdown formatting is broken and the capitalization is unnatural.

#### HOME-05 · FR · P1

**Source:** `home.md:L114` → `home_FR.md:L111`  
**Original (EN):** are provided **full 24/7 medical assistance  
**Current translation:** bénéficient d'une aide.** Assistance médicale complète  
**Proposed correction:** bénéficient d’une **assistance médicale complète  
**Comment:** In addition to broken formatting, an extra sentence has been inserted, splitting the original thought.

#### HOME-06 · ES · P1

**Source:** `home.md:L133` → `home-en-es-KP-C.md:L130`  
**Original (EN):** Select an office pin  
**Current translation:** Seleccione el código de la oficina  
**Proposed correction:** Seleccione un marcador de oficina en el mapa  
**Comment:** A map pin has been mistranslated as an “office code,” making the interface instruction incorrect.

#### HOME-07 · FR · P1

**Source:** `home.md:L135` → `home_FR.md:L132`  
**Original (EN):** Clear office selection  
**Current translation:** Sélection claire de bureaux  
**Proposed correction:** Effacer la sélection du bureau  
**Comment:** This is a literal calque of clear meaning “obvious” instead of the action “clear”; the aria-label is wrong.

#### HOME-08 · FR · P0

**Source:** `home.md:L150` → `home_FR.md:L147`  
**Original (EN):** Holding / Medical Assistance Center  
**Current translation:** Centre d'assistance médicale / de détention  
**Proposed correction:** Société holding / Centre d’assistance médicale  
**Comment:** Holding has been translated as “detention”; this critically misstates the type of organization.

#### HOME-09 · ES · P0

**Source:** `home.md:L150` → `home-en-es-KP-C.md:L147`  
**Original (EN):** Holding / Medical Assistance Center  
**Current translation:** Centro de acogida / Asistencia médica  
**Proposed correction:** Sociedad holding / Centro de asistencia médica  
**Comment:** Holding has been misinterpreted as a reception or social services center.

#### HOME-10 · ES · P0

**Source:** `home.md:L152` → `home-en-es-KP-C.md:L149`  
**Original (EN):** Local Euro-Center  
**Current translation:** Centro europeo local  
**Proposed correction:** Euro-Center local  
**Comment:** The proper name/brand Euro-Center has been translated as a common noun.

#### HOME-11 · DE · P0

**Source:** `home.md:L207` → `home_DE.md:L204`  
**Original (EN):** did not have a landing strip, so the policyholder could not be transported via air ambulance, the distance was too far for a helicopter transfer  
**Current translation:** keine Landebahn besaß, konnte der Versicherungsnehmer nicht mit einem Rettungshubschrauber transportiert werden; die Entfernung war dafür zu groß  
**Proposed correction:** Da die Insel keine Landebahn hatte, war ein Transport per Ambulanzflugzeug nicht möglich; für einen Hubschraubertransport war die Entfernung zu groß.  
**Comment:** The evacuation logistics are changed: the absence of a runway applies to the plane, while the distance applies to the helicopter.

#### HOME-12 · DE · P1

**Source:** `home.md:L216` → `home_DE.md:L213`  
**Original (EN):** Outside EC network discounts  
**Current translation:** Rabatte außerhalb des EG-Netzwerks  
**Proposed correction:** Rabatte außerhalb des Euro-Center-Netzwerks  
**Comment:** EC has been changed to EG, the wrong company abbreviation.

#### HOME-13 · ES · P1

**Source:** `home.md:L216` → `home-en-es-KP-C.md:L213`  
**Original (EN):** Outside EC network discounts  
**Current translation:** Descuentos fuera de la red de la CE  
**Proposed correction:** Descuentos fuera de la red de Euro-Center  
**Comment:** CE is ambiguous; the company should be named explicitly.

#### HOME-14 · ES · P0

**Source:** `home.md:L217` → `home-en-es-KP-C.md:L214`  
**Original (EN):** the policyholder was taken  
**Current translation:** el asegurado fue trasladado  
**Proposed correction:** la asegurada fue trasladada  
**Comment:** The patient's gender is changed in this case study.

#### HOME-15 · ES · P1

**Source:** `home.md:L218` → `home-en-es-KP-C.md:L215`  
**Original (EN):** The policyholder required highly complex surgery  
**Current translation:** El asegurado requirió una cirugía  
**Proposed correction:** La asegurada necesitó una intervención quirúrgica de gran complejidad  
**Comment:** The gender error continues in the second part of the case; update all corresponding pronouns.

#### HOME-16 · DE · P1

**Source:** `home.md:L198` → `home_DE.md:L195`  
**Original (EN):** obtaining a medical visa and navigation to Brisbane  
**Current translation:** ein medizinisches Visum besorgte und ihn nach Brisbane statt nach Neuseeland begleitete  
**Proposed correction:** ein medizinisches Visum beschaffte und die Weiterreise nach Brisbane statt nach Neuseeland organisierte  
**Comment:** Organizing the route (navigation) has been mistranslated as personally accompanying someone.

#### HOME-17 · ES · P1

**Source:** `home.md:L208` → `home-en-es-KP-C.md:L205`  
**Original (EN):** taken to a preferred medical center within Euro-Center’s network  
**Current translation:** trasladado a un centro médico de su preferencia dentro de la red  
**Proposed correction:** trasladado a un centro médico preferente de la red de Euro-Center  
**Comment:** Preferred refers to Euro-Center’s network, not the patient's personal preference.

#### HOME-18 · DE · P1

**Source:** `home.md:L218` → `home_DE.md:L215`  
**Original (EN):** Medical audits were undertaken throughout the case  
**Current translation:** medizinische Untersuchungen durchgeführt  
**Proposed correction:** Während des gesamten Falls wurden medizinische Audits durchgeführt  
**Comment:** Medical audits (reviewing the appropriateness of treatment/costs) have been turned into patient examinations.

#### HOME-19 · DE · P1

**Source:** `home.md:L192` → `home_DE.md:L189`  
**Original (EN):** assistance cases for emergency accommodation  
**Current translation:** Unterbringung in Notunterkünften  
**Proposed correction:** Organisation kurzfristiger Notunterkünfte / Ersatzunterkünfte  
**Comment:** Notunterkünften can mean shelters; the source refers to urgent hotel accommodation. It would be better to remove the ambiguity.

#### HOME-20 · ES · P2

**Source:** `home.md:L32` → `home-en-es-KP-C.md:L32`  
**Original (EN):** Worldwide.  
**Current translation:** Mundial.  
**Proposed correction:** En todo el mundo.  
**Comment:** Mundial on its own, without a noun/context, sounds unnatural; the issue recurs in slides, the H1, and SEO.

#### HOME-21 · FR · P2

**Source:** `home.md:L34` → `home_FR.md:L34`  
**Original (EN):** Extensive.  
**Current translation:** Etendu.  
**Proposed correction:** Étendu.  
**Comment:** Spelling: the accent is required; this also occurs on slides 2 and 3.

#### HOME-22 · FR · P2

**Source:** `home.md:L213` → `home_FR.md:L210`  
**Original (EN):** Blacklisted  
**Current translation:** « liste noire »  
**Proposed correction:** « inscrit sur liste noire »  
**Comment:** Blacklisted is a provider status, not simply the noun “blacklist.”

#### HOME-23 · ES · P2

**Source:** `home.md:L238` → `home-en-es-KP-C.md:L234`  
**Original (EN):** CAREER  
**Current translation:** CARERA PROFESIONAL  
**Proposed correction:** CARRERA PROFESIONAL / EMPLEO  
**Comment:** CARERA is misspelled (it should be CARRERA); EMPLEO or TRABAJA CON NOSOTROS would be more appropriate for a footer.

#### HOME-24 · FR · P2

**Source:** `home.md:L240` → `home_FR.md:L236`  
**Original (EN):** IMPRINT  
**Current translation:** IMPRINT  
**Proposed correction:** MENTIONS LÉGALES  
**Comment:** The legal link in the footer has been left in English.

#### HOME-25 · ES · P2

**Source:** `home.md:L234` → `home-en-es-KP-C.md:L230`  
**Original (EN):** ISO 9001 Certificate (PDF, opens in a new tab)  
**Current translation:** Certificado ISO 9001 (PDF, se abre en una pestaña nueva)  
**Proposed correction:** Certificado ISO 9001 (PDF, se abre en una pestaña nueva)  
**Comment:** The closing parenthesis is missing from the original Spanish aria-label (it should be added for clean source documents).

#### HOME-26 · FR · P2

**Source:** `home.md:L234` → `home_FR.md:L230`  
**Original (EN):** ISO 9001 Certificate (PDF, opens in a new tab)  
**Current translation:** Certificat ISO 9001 (PDF, ouvre dans un nouvel onglet  
**Proposed correction:** Certificat ISO 9001 (PDF, s’ouvre dans un nouvel onglet)  
**Comment:** The closing parenthesis is missing from the aria-label; there is also a secondary stylistic correction.

### Our Services

#### SERVICES-01 · DE · P0

**Source:** `our-services.md:L46` → `our-services_DE.md:L41`  
**Original (EN):** Repatriation of remains  
**Current translation:** Leichenüberführung aus Drittländern  
**Proposed correction:** Überführung Verstorbener / Rückführung sterblicher Überreste  
**Comment:** “From third countries” has been added without justification, narrowing the geographic scope of the service.

#### SERVICES-02 · DE · P0

**Source:** `our-services.md:L102` → `our-services_DE.md:L90`  
**Original (EN):** turn-around times of within five days  
**Current translation:** Bearbeitungszeiten von unter fünf Tagen gewährleisten  
**Proposed correction:** eine Bearbeitung innerhalb von fünf Tagen gewährleisten  
**Comment:** Within five days means no later than five days, not strictly less than five days.

#### SERVICES-03 · FR · P1

**Source:** `our-services.md:L102` → `our-services_FR.md:L90`  
**Original (EN):** within five days  
**Current translation:** délais de traitement de cinq jours  
**Proposed correction:** délais de traitement de cinq jours maximum / sous cinq jours  
**Comment:** The translation implicitly loses the upper time limit; it is better to state “no more than” explicitly.

#### SERVICES-04 · DE · P1

**Source:** `our-services.md:L50` → `our-services_DE.md:L45`  
**Original (EN):** Corporate assistance services  
**Current translation:** Betriebliche Notfall-, Reise- und Rechtsschutz-Services für Unternehmen  
**Proposed correction:** Assistance-Dienstleistungen für Unternehmen  
**Comment:** Legal protection and specific service types absent from the source have been added without justification.

#### SERVICES-05 · DE · P1

**Source:** `our-services.md:L132` → `our-services_DE.md:L115`  
**Original (EN):** medical, recoveries, travel, complaints  
**Current translation:** medizinische Kosten, Entschädigungen, Reisekosten, Beschwerden  
**Proposed correction:** medizinische Fälle, Rückforderungen/Regresse, Reiseversicherungsfälle, Beschwerden  
**Comment:** In insurance, recoveries means collection/recovery or recourse, not “compensation.” Medical and travel cases have also been narrowed to expenses.

#### SERVICES-06 · DE · P1

**Source:** `our-services.md:L186` → `our-services_DE.md:L163`  
**Original (EN):** K&R  
**Current translation:** Lösegeldversicherungen  
**Proposed correction:** Entführungs- und Lösegeldfälle (K&R)  
**Comment:** In a crisis-management section, Kidnap & Ransom has been incorrectly narrowed to the insurance product “ransom insurance.”

#### SERVICES-07 · FR · P0

**Source:** `our-services.md:L186` → `our-services_FR.md:L163`  
**Original (EN):** K&R  
**Current translation:** récupération de connaissances et de ressources  
**Proposed correction:** gestion des enlèvements et demandes de rançon (K&R)  
**Comment:** K&R has been expanded nonsensically in this context instead of as Kidnap & Ransom.

#### SERVICES-08 · DE · P1

**Source:** `our-services.md:L161` → `our-services_DE.md:L140`  
**Original (EN):** non-covered clients  
**Current translation:** nicht versicherte Kunden  
**Proposed correction:** Kunden ohne Deckung für die betreffende Leistung  
**Comment:** Non-covered may refer to a specific uninsured case, not a complete lack of insurance.

#### SERVICES-09 · DE · P2

**Source:** `our-services.md:L88` → `our-services_DE.md:L77`  
**Original (EN):** closest, cashless and Euro-Center vetted medical provider  
**Current translation:** nächstgelegenen, bargeldlosen und von Euro-Center geprüften medizinischen Anbieter  
**Proposed correction:** nächstgelegenen, von Euro-Center geprüften Anbieter mit Direktabrechnung  
**Comment:** Grammatically, bargeldlos describes the provider (“bargeldlosen Anbieter”), not the payment arrangement.

#### SERVICES-10 · ES · P2

**Source:** `our-services.md:L229` → `our-services-en-es-KP-C.md:L203`  
**Original (EN):** Issuing of e-cards (health cards) and hard copy cards  
**Current translation:** tarjetas electrónicas (tarjetas sanitarias) y tarjetas en papel  
**Proposed correction:** tarjetas electrónicas (tarjetas sanitarias) y tarjetas físicas  
**Comment:** Hard copy cards are physical cards; “paper” is not necessarily accurate.  
**Confidence:** Medium (business meaning needs clarification/editorial approval).

#### SERVICES-11 · DE · P2

**Source:** `our-services.md:L229` → `our-services_DE.md:L203`  
**Original (EN):** hard copy cards  
**Current translation:** Papierkarten  
**Proposed correction:** physische Gesundheitskarten  
**Comment:** Hard copy refers to a physical medium, not necessarily paper.  
**Confidence:** Medium (business meaning needs clarification/editorial approval).

#### SERVICES-12 · FR · P2

**Source:** `our-services.md:L229` → `our-services_FR.md:L203`  
**Original (EN):** hard copy cards  
**Current translation:** cartes papier  
**Proposed correction:** cartes physiques  
**Comment:** Hard copy does not necessarily mean a paper card specifically.  
**Confidence:** Medium (business meaning needs clarification/editorial approval).

#### SERVICES-13 · ES · P2

**Source:** `our-services.md:L160` → `our-services-en-es-KP-C.md:L139`  
**Original (EN):** Multiple quotes obtained and full transparency  
**Current translation:** Se obtuvieron múltiples presupuestos y se garantizó total transparencia  
**Proposed correction:** Se solicitan varios presupuestos y se garantiza plena transparencia  
**Comment:** The source's telegraphic wording describes standard practice; the translation reads like a one-off completed action.  
**Confidence:** Medium (business meaning needs clarification/editorial approval).

### Imprint

#### IMPRINT-01 · FR · P1

**Source:** `imprint.md:L16` → `imprint_FR.md:L16`  
**Original (EN):** Imprint  
**Current translation:** Imprint  
**Proposed correction:** Mentions légales  
**Comment:** The key H1 on the French page has been left in English despite suitable French terminology being used in the text.

#### IMPRINT-02 · FR · P1

**Source:** `imprint.md:L9` → `imprint_FR.md:L9`  
**Original (EN):** Imprint  
**Current translation:** Imprint  
**Proposed correction:** Mentions légales  
**Comment:** The SEO page title has not been localized; it appears in search results and the browser tab.

#### IMPRINT-03 · DE · P2

**Source:** `imprint.md:L34` → `imprint_DE.md:L29`  
**Original (EN):** VAT ID: CZ24853861  
**Current translation:** UST-IDNR.: CZ24853861  
**Proposed correction:** USt-IdNr.: CZ24853861  
**Comment:** Recommended standard German abbreviation for VAT; capitalization in the abbreviation should be corrected.

## Systemic issues requiring global fixes

1. **Brand and abbreviation glossary.** `Euro-Center`, `EC`, `AA = air ambulance`, `K&R = Kidnap & Ransom`, and `Holding` need approved equivalents or a **do not translate** policy. The subject-matter context in the services section supports the intended meaning of K&R; the wording appropriate for legal and corporate use should be approved before publication.
2. **Cashless assistance.** Literal expressions `bargeldlos`, `sin efectivo`, and `sans espèces`, which can be understood as “without cash,” are used repeatedly in all three languages. In this context, `guarantees of payments` and `clients need not worry about payments` (`our-services.md:L98`) indicate **care without upfront payment by the client/direct billing**, not a ban on cash. Recommended options for the _core service_:
   - **DE:** `medizinische Versorgung ohne Vorauszahlung` / `Direktabrechnung`;
   - **ES:** `atención sin pago por adelantado` / `asistencia con pago directo al proveedor`;
   - **FR:** `prise en charge sans avance de frais` / `règlement direct auprès du prestataire`.

   Choose the wording based on the actual service and context: `cashless services`, `cashless network`, and `cashless provider` may require different constructions. Apply terminology consistently in About, Home, Services, and the case studies.

3. **Inconsistent translation of the same term.** `AA quotations` is mistranslated in About (DE/ES/FR), but `Air ambulance quotations` is correctly rendered on Home in ES (`Cotizaciones de ambulancias aéreas`) and FR (`Devis d'ambulance aérienne`); German is wrong there too (`Referenzen`). Fix the term in web glossaries and CAT tools.
4. **Technical QA.** On Home, the DE/ES/FR `Corporate companies / Description` line contains markup such as `erhalten**`, `reciben**`, and `... aide.**`; check the source Markdown rendering and final HTML. The French translation also splits one sentence into two. The available files contain incorrect or awkward `aria-label` values and missing closing parentheses.
5. **Style and consistency.** ES mixes `costes/costos`, formal and informal address (`usted/tú`), calques such as `Mundial.`, and inconsistent terminology; FR has `Etendu`/`A jour` without diacritics; DE is inconsistent in its use of `Assistance`, `Unterstützung`, and `Hilfszentrum`. These are editing/glossary issues, not automatic proof of LLM use.

## Check in the English source — do **not** report these as translation errors

| Source text                                                                                                                   | Location                                                | Why it needs separate approval                                                                                                                                           | Action                                                       |
| ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| `We have been in business for 50 years ... emergency assistance to offer our staff a safe and inspirational work environment` | `about-us.md:L85`                                       | Client services and employee working conditions are unexpectedly joined in one sentence; translations inherit the illogical phrasing.                                    | Rewrite the EN source, then synchronize all locales.         |
| `50 years` / `55 years of experience`                                                                                         | `about-us.md:L85` and `home.md:L61–62`                  | The periods are inconsistent across the source files, although the 50+ years line on Home does not conflict with 55.                                                     | Approve one current formulation.                             |
| `12 Euro-Centers` / `3 assistance hubs, 11 branch offices` / `12 assistance centers worldwide`                                | `home.md:L63–68`, `home.md:L100`, `our-services.md:L22` | These may refer to different, compatible organizational categories, but that is not clear from the text.                                                                 | Verify the business figures before changing translations.    |
| `Many companies in the Munich Re group multiple third party insurance companies`                                              | `home.md:L86`                                           | The English does not clearly explain the relationship between the group and third-party insurers (a conjunction may be missing). Translators are forced to interpret it. | Clarify the EN source and request a coordinated translation. |
| `Claims costs and developing costs`                                                                                           | `our-services.md:L100`                                  | The English `developing costs` is ambiguous; translators render it literally as “development costs,” but that may not be the intended meaning.                           | Confirm the insurance terminology with the content owner.    |
| `International Labour Organisation Declaration 4/13`                                                                          | `about-us.md:L149`                                      | The source cites a specific declaration; the name should be checked legally/compliance-wise.                                                                             | Do not correct it automatically by guessing.                 |
| Legal disclaimers, Czech law references                                                                                       | `imprint.md:L50–69`                                     | Semantic equivalence does not confirm legal correctness for DE/ES/FR.                                                                                                    | Have local experts perform a legal review.                   |

## Recommended implementation order

1. Approve the meanings and wording of **P0** items with the product owner (especially medical evacuation, Holding, K&R, time limits, and the patient's gender).
2. Add **P1** terms to the primary dictionaries in `src/i18n/`, not only to the agency Markdown files; check their use in templates, variables, and formatting.
3. Review **P2** items with native speakers; agree on a terminology glossary, forms of address, articles/capitalization, units of measurement, and legal names.
4. Check the pages in a browser: long German/French text, footer, map, sliders, alt/aria text, narrow screens, and SEO title/description.
5. After correcting defects in the **English** source materials, update all four page versions in sync and repeat linguistic QA.

## Limitations and acceptance criteria

- This report is based **only on the 16 Markdown files provided** and the previous `Internationalization.md`; the live website, rendered HTML, and original translation systems were not checked. The recommendations are working editorial suggestions, not text certified by a localizer/lawyer.
- The list includes observed errors and material risks. It should not be treated as an exhaustive certificate that no other defects exist. An independent bilingual review of all segments would be useful for formal acceptance.
- **AI attribution:** The error patterns are compatible with MT/LLM translation without sufficient post-editing, but the text's origin cannot be proven from errors alone.
