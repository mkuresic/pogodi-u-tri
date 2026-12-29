/* Built-in packs. Line format: Term | difficulty (1-3, default 1) | synonyms | short description
 * IDs are derived from the position in the pack: add new terms at the END of the last category or in a
 * new category at the end, and replace removed ones with a "-" line so IDs do not shift. Bump version on change.
 */
(function (root) {
  'use strict';

  const MIXED = {
    aktivnosti: `
Kuhanje sarme||kuhati sarmu
Popravak bicikla||popravljanje bicikla
Pranje prozora||prati prozore
Branje maslina||brati masline
Parkiranje unatrag|2
Pečenje palačinki||peći palačinke
Vješanje rublja||sušenje rublja
Selidba||preseljenje, seljenje
Slaganje namještaja||sastavljanje namještaja
Čekanje u redu
Kampiranje
Ronjenje na dah|2
Šišanje živice|2|rezanje živice
Zamatanje poklona||pakiranje poklona
Traženje gljiva||branje gljiva
Krečenje stana||ličenje stana, bojenje zidova
Uspavljivanje bebe
Cijepanje drva||sječa drva
Glačanje košulje||peglanje košulje
Penjanje po stijeni||sportsko penjanje
Pecanje||ribolov
Čišćenje snijega
Guranje auta
Karaoke
Prepričavanje snova|3
Učenje vožnje
Pretraživanje džepova|3
Šivanje gumba`,
    zanimanja: `
Konobar||konobarica
Vatrogasac||vatrogaskinja
Zubar||stomatolog, zubarica
Poštar||poštarica
Pčelar||pčelarica
Dirigent|2|dirigentica
Mesar||mesarica
Svjetioničar|2||Čuvar koji brine o svjetioniku.
Krojačica||krojač
Pilot||pilotkinja
Veterinar||veterinarka
Frizerka||frizer
Vodoinstalater||vodoinstalaterka
Kaskader|2|kaskaderka|Izvodi opasne prizore umjesto glumca.
Sudac||sutkinja
Dimnjačar||dimnjačarka
Arheolog|2|arheologinja
Taksist||taksistica, taksist
Carinik|2|carinica
Klaun
Zidar||zidarica
Rudar||rudarka
Prevoditelj|2|prevoditeljica
Knjižničarka||knjižničar
Kipar|2|kiparica
Urar|2|urarica|Popravlja i prodaje satove.
Spasilac na plaži||spasilac
Skretničar|3||Željezničar koji postavlja skretnice.`,
    predmeti: `
Kišobran
Daljinski upravljač||daljinski
Vadičep|2
Usisavač
Ljestve
Naočale
Budilica
Toplomjer||termometar
Dalekozor||dvogled
Zubna četkica||četkica za zube
Vreća za spavanje
Mišolovka
Škare
Fotelja
Perilica posuđa||suđerica
Heftalica|2|klamerica
Libela|3||Alat kojim se provjerava je li nešto vodoravno.
Kolica za kupovinu
Gumene čizme
Ključ u bravi|2
Svijećnjak|2
Ležaljka za plažu||ležaljka
Produžni kabel||produžetak, produžni
Ventilator
Padobran
Pješčani sat
Krunica|2
Kompas
Povećalo||lupa
Bušilica`,
    hrana: `
Čvarci
Burek
Fritule
Crni rižot
Kremšnita||samoborska kremšnita
Štrukli||zagorski štrukli
Pašticada|2||Dalmatinsko jelo od marinirane junetine u umaku.
Ajvar
Kulen||kulin
Bakalar na bijelo|2||Bakalar s krumpirom, češnjakom i maslinovim uljem.
Punjena paprika||punjene paprike
Med
Čokolada
Ćevapi||ćevapčići
Gulaš
Limunada
Lubenica
Kiseli krastavci||kiseli krastavac
Orahnjača
Rožata|2||Dubrovački desert od jaja i karamela.
Soparnik|3||Tanka pita s blitvom iz Poljica.
Kuhano vino
Maslinovo ulje
Sladoled na štapiću
Juha s rezancima
Pršut
Tartufi|2|tartuf
Paški sir
Grah s kobasicom
Žganci`,
    zivotinje: `
Ris|2
Dupin
Jež
Bjeloglavi sup|2||Velika ptica strvinarka koja se gnijezdi na Cresu.
Krtica
Hobotnica
Dalmatinski pas||dalmatiner
Čovječja ribica|2||Slijepi vodozemac iz krških špilja.
Smeđi medvjed||medvjed
Puž
Roda
Magarac
Morski konjic
Šišmiš
Leptir
Paun
Kornjača
Vjeverica
Komarac
Kameleon|2
Ljenjivac
Poskok|2||Otrovna zmija s roščićem na vrhu glave.
Puh|3||Noćni glodavac dugog repa.
Pelikan
Krijesnica|2
Tuljan
Deva
Cvrčak`,
    sport: `
Plivanje
Vaterpolo
Jedanaesterac||penal
Skok s motkom|2
Boćanje||balote
Veslanje
Skijaški skok|2|skijaški skokovi
Streličarstvo|2
Hrvanje
Zlatna medalja
Rukomet
Žuti karton
Maraton
Umjetničko klizanje
Gimnastička greda|2|greda
Kuglanje
Stolni tenis||ping-pong
Biciklistička utrka
Jedrenje
Navijači
Produžeci|2
Bacanje kugle|2
Trčanje s preponama|2
Slobodno bacanje|2
Karate
Curling|3
Nogometni sudac
Sklekovi||sklek`,
    obicaji: `
Licitarsko srce
Sinjska alka|2|alka
Zvončari|2||Pokladna povorka iz okolice Rijeke, sa zvonima i maskama.
Klapa
Bojanje pisanica||šaranje pisanica
Tamburica||tambura
Svatovi
Picigin|2||Igra loptom u plićaku.
Adventski vijenac
Badnjak|2|Badnja večer
Maškare||fašnik, karneval
Moreška|3||Korčulanski viteški ples s mačevima.
Paška čipka|2
Šestinski kišobran|3||Crveni kišobran sa šarenim prugama iz okolice Zagreba.
Nikolinje||Sveti Nikola
Berba grožđa||jematva
Kravata
Kolinje|2|svinjokolja
Bećarac|3||Šaljivi slavonski pjevani dvostih.
Glagoljica|2
Peka||jelo ispod peke
Krampus
Kolo||narodno kolo
Ojkanje|3||Starinsko pjevanje s potresanjem glasa.
Božićni bor||božićno drvce
Lijepa naša||Lijepa naša domovino, himna`,
    zemljopis: `
Plitvička jezera||Plitvice
Dubrovačke zidine|2
Velebit
Dioklecijanova palača|2
Pulska Arena||Arena u Puli
Zlatni rat|2
Medvednica||Sljeme
Vukovarski vodotoranj|2
Drava
Hvar
Jadransko more||Jadran
Gorski kotar|2
Kopački rit|2
Himalaja
Sahara
Island|2
Venecija
Amazona
Antarktika||Antarktik
Kineski zid
Eiffelov toranj
Niagarini slapovi|2|slapovi Niagare
Krk||otok Krk
Zagrebačka katedrala
Kornati||Kornatsko otočje
Egipatske piramide||piramide u Gizi
Velika Britanija|2
Japan
Mjesec`,
    osobe: `
Nikola Tesla
Marija Jurić Zagorka|2||Prva hrvatska profesionalna novinarka i autorica Gričke vještice.
Ruđer Bošković|3||Dubrovački znanstvenik iz 18. stoljeća.
Ban Josip Jelačić||Josip Jelačić
Kralj Tomislav||Tomislav
Ivana Brlić-Mažuranić|2
Kleopatra
Napoleon Bonaparte||Napoleon
Leonardo da Vinci
Albert Einstein
Marie Curie|2|Marija Curie
Kristofor Kolumbo
Julije Cezar
Wolfgang Amadeus Mozart||Mozart
Ivan Meštrović|2
Slavoljub Penkala|2||Izumitelj mehaničke olovke.
Marko Polo
William Shakespeare
Frida Kahlo|2
Charlie Chaplin
Dražen Petrović
Neil Armstrong|2
Ivana Orleanska|2
Vincent van Gogh|2
Marko Marulić|2||Splitski pjesnik, autor Judite.
Džingis-kan|2
Marilyn Monroe
Galileo Galilei|2`,
    priroda: `
Bura||bura na moru
Duga
Potres
Poplava
Pomrčina Sunca|2
Vulkan
Snježna lavina|2|lavina
Zvijezda padalica||meteor
Maslačak
Lavanda
Špilja||pećina
Plima i oseka|2
Živi pijesak|2
Hrast
Kaktus
Munja||grom
Magla
Oaza|2
Ledenjak|2|glečer
Pješčana dina|2|dina
Suncokret
Paučina||paukova mreža
Tuča||grad
Jeka|2|odjek`,
    situacije: `
Prvi spoj
Zaglavljen u dizalu||zaglaviti u liftu
Prazna baterija
Izgubljeni ključevi||izgubiti ključeve
Štucavica||štucanje
Prometna gužva||zastoj u prometu
Pregled kod zubara|2
Probušena guma
Zaboravljena lozinka
Kašnjenje na vlak|2|zakasniti na vlak
Opekline od sunca|2
Roditeljski sastanak
Bračna prosidba|2|prosidba, zaručivanje
Neugodna tišina|3
Trema||trema pred nastup
Nestanak struje
Mamurluk|2
Ponedjeljak ujutro|2
Lažni alarm|2
Trudnički trbuh|2|trudnica
Kihanje
Hodanje u snu||mjesečarenje
Iznenađenje za rođendan||rođendansko iznenađenje
Morska bolest|2
Selfie
Loš signal|2|nema signala`,
    kultura: `
Harmonika
Bubnjevi||bubanj
Violina
Balet
Opera
Horor film||film strave
Lutkarska predstava|2|lutkarsko kazalište
Križaljka
Muzej
Crveni tepih
Strip
Cirkus
Mađioničarski trik||trik
Tango
Orkestar
Grafit|2|grafiti
Vic
Bajka
Klavir||glasovir
Rock-koncert||koncert
Titlovi|2|titl
Šah
Zbor
Dnevnik||osobni dnevnik
Autogram
Gusarski brod||piratski brod`,
    mjesta: `
Tržnica||plac
Aerodrom||zračna luka
Svjetionik
Teretana
Benzinska postaja||benzinska pumpa, benzinska
Vinski podrum|2
Zubarska ordinacija|2
Tunel
Kazalište
Vrtuljak||ringišpil
Trajekt
Planinarski dom|2
Podmornica
Dječji vrtić||vrtić
Sudnica|2
Žičara
Autobusni kolodvor||autobusna stanica
Pustolovni park|3|adrenalinski park
Dvorac
Tramvaj
Noćni klub||disko
Hitna pomoć||hitna
Kružni tok
Robna kuća|2`,
  };

  const FAMILY = {
    igre: `
Skrivača||igra skrivača
Ljuljačka
Tobogan
Preskakanje užeta||vijača
Puhanje balončića||mjehurići od sapunice
Gradnja kule od kocki||kula od kocki
Puštanje zmaja
Trčanje u vreći
Potezanje užeta||povlačenje užeta
Sanjkanje
Grudanje||borba grudama
Slagalica||puzzle
Čovječe, ne ljuti se
Plišani medvjedić||plišani medo
Lutka
Jo-jo
Romobil
Trampolin
Bacanje kocke
Vožnja autićima na sudar|2|autići na sudar`,
    zivotinje: `
Slon
Žirafa
Majmun
Pingvin
Klokan
Lav
Zmija
Pas
Mačka
Konj
Krava
Pijetao||pijevac
Patka
Žaba
Zec
Pčela
Pauk
Krokodil
Morski pas
Papiga
Lisica
Vuk
Miš
Nosorog
Rak
Bubamara
Gusjenica
Sova
Zebra
Dinosaur||dinosaurus`,
    hrana: `
Pizza
Špageti
Banana
Kokice
Jabuka
Sladoled
Torta
Jaje na oko
Mrkva
Kruh i pekmez||kruh s pekmezom
Sendvič
Jagoda
Lizalica
Šećerna vuna
Pomfrit||prženi krumpirići
Naranča
Pahuljice s mlijekom||žitarice s mlijekom
Krafna
Luk
Čaj`,
    kuca: `
Krevet
Kada
Hladnjak||frižider
Ključ
Sapun
Ogledalo
Metla
Vrata
Jastuk
Televizor
Žlica
Sat
Zvono
Stolica
Svijeća
Češalj
Ručnik
Lampa
Čarape
Šešir`,
    svijet: `
Vlak
Avion
Bicikl
Traktor
Vatrogasno vozilo||vatrogasni kamion
Raketa
Helikopter
Čamac
Policajac||policajka
Učiteljica||učitelj
Kuhar||kuharica
Liječnica||liječnik, doktor
Astronaut||astronautkinja
Pekar||pekarica
Ribar
Nogometaš||nogometašica
Školsko zvono
Semafor
Most
Plaža`,
    maste: `
Vještica
Zmaj
Princeza
Gusar||pirat
Robot
Duh
Čarobnjak
Vila
Superjunak||superheroj
Crvenkapica
Pinokio
Trnoružica
Snjegović
Djed Božićnjak||Djed Mraz
Vitez
Sirena
Div
Vanzemaljac
Čarobni štapić
Kraljevska kruna||kruna`,
    radnje: `
Pranje zubi||prati zube
Spavanje
Plakanje
Smijanje
Vezanje cipela||vezanje vezica
Oblačenje jakne
Skakanje na jednoj nozi
Crtanje
Pjevanje
Ples
Češkanje po leđima||češkanje
Puhanje svjećica||gašenje svjećica
Hranjenje golubova
Zalijevanje cvijeća
Škakljanje
Zijevanje
Mahanje za pozdrav||mahanje
Slikanje fotoaparatom||fotografiranje
Listanje knjige||čitanje knjige
Pranje ruku||prati ruke`,
    priroda: `
Sunce
Oblak
Kiša
Snijeg
Zvijezde||zvijezda
Drvo
Cvijet
Rijeka
Planina
Lokva
Vjetar
List||lišće
Školjka
Kamen
Gljiva`,
  };

  /* Foreign titles use the official local title, with the original as a synonym. Synonyms are
   * separated by semicolons when they contain commas themselves. */
  const FAMOUS = {
    osobe: `
Nikola Tesla|||Izumitelj, rođen u Smiljanu.
Dražen Petrović|||Košarkaš, „košarkaški Mozart”.
Luka Modrić|||Nogometaš, osvajač Zlatne lopte 2018.
Davor Šuker|||Nogometaš, najbolji strijelac SP-a 1998.
Zvonimir Boban|||Nogometaš, kapetan Vatrenih 1998.
Miroslav Blažević||Ćiro Blažević, Ćiro|Nogometni trener, „trener svih trenera”.
Zlatko Dalić|||Izbornik nogometne reprezentacije.
Janica Kostelić|||Skijašica, četiri olimpijska zlata.
Ivica Kostelić|||Skijaš, Janičin brat.
Blanka Vlašić|||Atletičarka, skok uvis.
Sandra Perković||Sandra Elkasević|Atletičarka, bacanje diska.
Goran Ivanišević|||Tenisač, pobjednik Wimbledona 2001.
Marin Čilić|||Tenisač, pobjednik US Opena 2014.
Toni Kukoč|||Košarkaš, igrao za Chicago Bullse.
Krešimir Ćosić|2||Košarkaš, član Kuće slavnih.
Ivano Balić|2||Rukometaš, dvaput najbolji na svijetu.
Mirko Filipović||Mirko Cro Cop, Cro Cop|Borac slobodnom borbom.
Mate Parlov|2||Boksač, olimpijski i svjetski prvak.
Mate Rimac|||Poduzetnik, proizvođač električnih automobila.
Oliver Dragojević||Oliver|Pjevač iz Vele Luke.
Mišo Kovač|||Pjevač iz Šibenika, poznat po brkovima.
Gibonni||Zlatan Stipišić Gibonni|Splitski kantautor.
Severina||Severina Vučković|Pjevačica iz Splita.
Doris Dragović|||Pjevačica, dvaput na Eurosongu.
Josipa Lisac|||Pjevačica prepoznatljivih kostima.
Tereza Kesovija|||Pjevačica iz Dubrovnika.
Gabi Novak|2||Pjevačica, supruga Arsena Dedića.
Arsen Dedić|2||Kantautor i pjesnik iz Šibenika.
Ivo Robić|2||Pjevač, „Mister Morgen”.
Vice Vukov|3||Pjevač iz Šibenika, poslije saborski zastupnik.
Tony Cetinski|||Pjevač iz Rovinja.
Nina Badrić|||Pjevačica zabavne glazbe.
Jelena Rozga|||Pjevačica, bivša članica Magazina.
Lidija Bačić||Lille|Pjevačica iz Splita.
Marko Perković Thompson||Thompson|Pjevač iz Čavoglava.
Baby Lasagna||Marko Purišić|Drugi na Eurosongu 2024.
Branimir Štulić||Johnny Štulić, Džoni Štulić|Frontmen grupe Azra.
Jura Stublić|2||Pjevač grupe Film.
Darko Rundek|2||Kantautor, bivši pjevač Haustora.
Goran Bregović|||Glazbenik, osnivač Bijelog dugmeta.
Željko Bebek|||Pjevač, prvi glas Bijelog dugmeta.
Zdravko Čolić||Čola|Pjevač iz Sarajeva.
Đorđe Balašević|||Kantautor iz Novog Sada.
Lepa Brena||Fahreta Živojinović|Pjevačica, zvijezda osamdesetih.
Stjepan Hauser||Hauser|Čelist, bivši član dua 2Cellos.
Luka Šulić|2||Čelist, bivši član dua 2Cellos.
Maksim Mrvica|||Pijanist iz Šibenika.
Goran Višnjić|||Glumac, Luka Kovač iz „Hitne službe”.
Rade Šerbedžija|||Glumac, igrao u „Snatchu” i „Harryju Potteru”.
Boris Dvornik|||Glumac, Roko Prč iz „Našeg malog mista”.
Ivo Gregurević|2||Glumac brojnih hrvatskih filmova.
Mustafa Nadarević|||Glumac, Izet iz „Lud, zbunjen, normalan”.
Relja Bašić|2||Glumac, gospon Fulir.
Ena Begović|2||Glumica, igrala u „Glembajevima”.
Mia Begović|2||Glumica, Enina sestra.
Goran Navojec|2||Glumac, član glumačke obitelji Navojec.
Rene Bitorajac|2||Glumac, igrao u „Bitangama i princezama”.
Zrinka Cvitešić|2||Glumica, dobitnica nagrade Laurence Olivier.
Vinko Brešan|3||Redatelj „Maršala” i „Svećenikove djece”.
Emir Kusturica|||Redatelj, dvaput osvojio Zlatnu palmu.
Dušan Vukotić|3||Autor „Surogata”, oskarovac.
Oliver Mlakar|||Televizijski voditelj, vodio „Kolo sreće”.
Željka Ogresta|2||Televizijska voditeljica i novinarka.
Tarik Filipović|||Glumac i voditelj kviza „Tko želi biti milijunaš?”.
Zlatan Zuhrić||Zuhra|Humorist i glumac.
Željko Pervan|||Humorist iz „Večernje škole”.
Ivan Meštrović|2||Kipar, autor Grgura Ninskog.
Miroslav Krleža|2||Književnik, autor „Glembajevih”.
August Šenoa|||Književnik, autor „Zlatareva zlata”.
Ivana Brlić-Mažuranić|2||Autorica „Šegrta Hlapića”.
Marija Jurić Zagorka|2||Autorica „Gričke vještice”.
Marin Držić|2||Dubrovački komediograf, autor „Dunda Maroja”.
Tin Ujević|2||Pjesnik iz Vrgorca.
Antun Gustav Matoš|2||Pjesnik i pisac, sjedi na klupi u Zagrebu.
Ivan Gundulić|2||Pjesnik, autor „Osmana”.
Josip Broz Tito||Tito, Josip Broz|Predsjednik Jugoslavije.
Franjo Tuđman|||Prvi hrvatski predsjednik.
Stjepan Radić|2||Političar, osnivač Hrvatske seljačke stranke.
Kolinda Grabar-Kitarović|||Bivša hrvatska predsjednica.
Zoran Milanović|||Hrvatski predsjednik, bivši premijer.
Milan Bandić|||Dugogodišnji zagrebački gradonačelnik.
Ban Josip Jelačić||Josip Jelačić|Ban na konju na glavnom zagrebačkom trgu.
Slavoljub Penkala|2||Izumitelj mehaničke olovke.
Ruđer Bošković|3||Dubrovački znanstvenik iz 18. stoljeća.
Charlie Chaplin|||Glumac nijemog filma, Skitnica.
Marilyn Monroe|||Američka glumica, zvijezda pedesetih.
Audrey Hepburn|||Glumica iz „Doručka kod Tiffanyja”.
Alfred Hitchcock|||Redatelj, majstor napetosti.
Clint Eastwood|||Glumac i redatelj, zvijezda vesterna.
Arnold Schwarzenegger|||Glumac, Terminator i bivši guverner.
Sylvester Stallone|||Glumac, Rocky i Rambo.
Bruce Lee|||Glumac i majstor borilačkih vještina.
Jackie Chan|||Glumac, sam izvodi opasne prizore.
Chuck Norris|||Glumac, junak bezbrojnih viceva.
Bud Spencer|||Talijanski glumac, partner Terencea Hilla.
Tom Cruise|||Glumac iz „Nemoguće misije”.
Brad Pitt|||Glumac iz „Kluba boraca”.
Angelina Jolie|||Glumica, Lara Croft.
Leonardo DiCaprio|||Glumac iz „Titanica”.
Johnny Depp|||Glumac, Jack Sparrow.
Tom Hanks|||Glumac iz „Forresta Gumpa”.
Julia Roberts|||Glumica iz „Zgodne žene”.
Meryl Streep|||Glumica s najviše nominacija za Oscara.
Morgan Freeman|||Glumac dubokog, prepoznatljivog glasa.
Will Smith|||Glumac i reper, Princ s Bel-Aira.
Jim Carrey|||Komičar iz „Maske”.
Robert De Niro|||Glumac iz „Taksista”.
Al Pacino|||Glumac, Michael Corleone.
Jack Nicholson|||Glumac iz „Isijavanja”.
Steven Spielberg|||Redatelj „Jurskog parka”.
Quentin Tarantino|||Redatelj „Paklenog šunda”.
Walt Disney|||Tvorac Mickeyja Mousea.
Elvis Presley||Elvis|Kralj rock 'n' rolla.
Michael Jackson|||Kralj popa.
Freddie Mercury|||Pjevač grupe Queen.
John Lennon|||Član Beatlesa.
Madonna|||Kraljica popa.
David Bowie|2||Britanski glazbenik, Ziggy Stardust.
Bob Marley|||Legenda reggaea.
Tina Turner|||Pjevačica pjesme „The Best”.
Whitney Houston|||Pjevačica, glumila u „Tjelohranitelju”.
Celine Dion||Céline Dion|Kanadska pjevačica teme iz „Titanica”.
Luciano Pavarotti||Pavarotti|Talijanski tenor.
Lady Gaga|||Pjevačica, nosila haljinu od mesa.
Beyoncé|||Pjevačica, bivša članica Destiny's Childa.
Taylor Swift|||Američka kantautorica.
Britney Spears|||Pjevačica pjesme „Toxic”.
Shakira|||Kolumbijska pjevačica.
Eminem||Slim Shady|Američki reper.
Ed Sheeran|||Riđokosi britanski kantautor.
Edith Piaf||Édith Piaf|Francuska pjevačica, „Vrapčić”.
Albert Einstein|||Fizičar, teorija relativnosti.
Leonardo da Vinci|||Slikar „Mona Lise”.
Pablo Picasso||Picasso|Slikar, začetnik kubizma.
Salvador Dalí||Dalí|Nadrealist zašiljenih brkova.
Frida Kahlo|2||Meksička slikarica spojenih obrva.
William Shakespeare|||Autor „Romea i Julije”.
Agatha Christie|||Kraljica krimića.
Napoleon Bonaparte||Napoleon|Francuski car.
Kleopatra|||Egipatska kraljica.
Kraljica Elizabeta II.||Elizabeta II., kraljica Elizabeta|Britanska kraljica 70 godina.
Princeza Diana||Lady Di, Lady Diana|Prva supruga kralja Charlesa.
Donald Trump|||Američki predsjednik i poduzetnik.
Barack Obama|||44. američki predsjednik.
Papa Ivan Pavao II.||Karol Wojtyła, Ivan Pavao II.|Papa iz Poljske.
Majka Terezija|||Redovnica iz Kalkute.
Muhammad Ali||Cassius Clay|Boksač, „Najveći”.
Michael Jordan|||Košarkaš Chicago Bullsa.
Diego Maradona||Maradona|Argentinski nogometaš, „Božja ruka”.
Lionel Messi||Messi|Argentinski nogometaš.
Cristiano Ronaldo||CR7|Portugalski nogometaš.
Usain Bolt|||Jamajčanski sprinter.
Novak Đoković|||Srpski tenisač.
Steve Jobs|||Suosnivač Applea.
Elon Musk|||Poduzetnik, Tesla i SpaceX.`,
    likovi: `
Šegrt Hlapić||Hlapić|Mali postolar iz romana Ivane Brlić-Mažuranić.
Profesor Baltazar||Baltazar|Izumitelj iz hrvatskog crtića.
Regoč|2||Div iz „Priča iz davnine”.
Stribor|3||Gospodar šume iz „Priča iz davnine”.
Družba Pere Kvržice||Pero Kvržica|Djeca koja obnavljaju mlin, roman Mate Lovraka.
Baba Roga|||Strašilo iz narodnih priča.
Dudek|2||Glavni lik „Gruntovčana”.
Gospon Fulir||Fulir|Zavodnik iz „Tko pjeva zlo ne misli”.
Izet Fazlinović||Izet|Djed iz „Lud, zbunjen, normalan”.
Alan Ford|||Agent grupe TNT.
Bob Rock|2||Mali agent velikog nosa iz „Alana Forda”.
Superhik|2||Krade siromašnima da bi dao bogatima.
James Bond||007, agent 007|Britanski tajni agent.
Sherlock Holmes|||Detektiv iz Ulice Baker.
Hercule Poirot|2|Poirot|Belgijski detektiv s brkovima.
Indiana Jones|||Arheolog s bičem i šeširom.
Darth Vader|||Zlikovac iz „Ratova zvijezda”.
Yoda|||Mali zeleni majstor Jedi.
Gandalf|||Čarobnjak iz „Gospodara prstenova”.
Golum||Gollum|„Moje zlato!”
Frodo Baggins||Frodo|Hobit koji nosi prsten.
Lord Voldemort||Voldemort|Onaj čije se ime ne smije izgovoriti.
Hermiona Granger||Hermiona, Hermione Granger|Harryjeva pametna prijateljica.
Jack Sparrow|||Kapetan Crnog bisera.
Batman|||Čovjek šišmiš iz Gothama.
Superman||Clark Kent|Junak s Kriptona.
Hulk|||Zeleni je i ne želiš ga naljutiti.
Zorro|||Maskirani mačevalac.
Tarzan|||Čovjek iz džungle.
Robin Hood|||Krade bogatima i daje siromašnima.
Drakula||grof Drakula, Dracula|Vampir iz Transilvanije.
Frankenstein||Frankensteinovo čudovište|Znanstvenik i njegovo čudovište.
Hannibal Lecter||Hannibal|Ljudožder iz „Kad jaganjci utihnu”.
Vito Corleone||Don Corleone|Glava obitelji u „Kumu”.
Homer Simpson||Homer|Otac obitelji Simpson.
Bart Simpson||Bart|Nestašni sin na skejtu.
Mickey Mouse||Miki Maus|Najpoznatiji Disneyjev miš.
Paško Patak||Donald Duck, Patak Paja, Pajo Patak|Disneyjev patak u mornarskoj odjeći.
Zekoslav Mrkva||Bugs Bunny, Duško Dugouško|Zec koji gricka mrkvu.
Pink Panther||Ružičasta pantera, Pink Pantera|Crtani lik uz glazbu Henryja Mancinija.
Popaj||Popeye|Mornar koji jede špinat.
Scooby-Doo||Scooby Doo|Plašljivi pas koji rješava misterije.
Winnie Pooh||Medo Winnie, Winnie the Pooh, Medvjedić Winnie|Medvjed koji obožava med.
Asteriks||Asterix|Mali Gal s čarobnim napitkom.
Obeliks||Obelix|Pao u kotao s napitkom kad je bio mali.
Lucky Luke||Talični Tom|Kauboj brži od svoje sjene.
Pipi Duga Čarapa||Pippi Långstrump, Pipi|Najjača djevojčica na svijetu.
Mali Princ||Le Petit Prince|Lik s asteroida B-612.
Petar Pan||Peter Pan|Dječak koji ne želi odrasti.
Don Quijote||Don Kihot|Bori se s vjetrenjačama.
Romeo i Julija||Romeo and Juliet|Ljubavnici iz Verone.
Mary Poppins|||Dadilja s kišobranom.
Lara Croft|||Pljačkašica grobnica.
Super Mario||Mario|Vodoinstalater iz videoigre.
Pikachu|||Žuti električni Pokémon.`,
    filmovi: `
Tko pjeva zlo ne misli|||Kultna zagrebačka komedija Kreše Golika.
H-8|2||Film o autobusnoj nesreći na staroj cesti.
Vlak u snijegu|||Film prema romanu Mate Lovraka.
Koko i duhovi|||Film prema romanu Ivana Kušana.
Kako je počeo rat na mom otoku|||Komedija Vinka Brešana.
Maršal|||Titov duh na dalmatinskom otoku.
Svećenikova djeca|||Svećenik buši kondome.
Što je muškarac bez brkova|||Film prema romanu Ante Tomića.
Sonja i bik|2||Komedija o bikovima i aktivistici.
Glembajevi|2||Film prema drami Miroslava Krleže.
Breza|2||Film prema noveli Slavka Kolara.
Karaula|2||Vojnici na jugoslavensko-albanskoj granici.
Metastaze|2||Film prema romanu Alena Bovića.
Zvizdan|3||Tri ljubavne priče u tri desetljeća.
Lajanje na zvijezde|2||Komedija o profesorima i učenicima.
Valter brani Sarajevo|||Partizanski film, hit u Kini.
Bitka na Neretvi|||Partizanski spektakl Veljka Bulajića.
Maratonci trče počasni krug|||Komedija o obitelji pogrebnika Topalović.
Ko to tamo peva||Tko to tamo pjeva|Putovanje autobusom u Beograd 1941.
Balkanski špijun|||Ilija Čvorović sumnja u podstanara.
Sjećaš li se Dolly Bell?|2||Prvi Kusturičin kinofilm.
Otac na službenom putu|2||Kusturičina prva Zlatna palma.
Dom za vješanje|||Kusturičin film s pjesmom „Ederlezi”.
Crna mačka, beli mačor|||Kusturičina komedija na Dunavu.
Ničija zemlja|2|No Man's Land|Oskarovac Danisa Tanovića.
Kum||The Godfather|Mafijaška saga, Marlon Brando.
Iskupljenje u Shawshanku||The Shawshank Redemption|Bijeg iz zatvora, Tim Robbins.
Pakleni šund||Pulp Fiction|Tarantinov hit iz 1994.
Forrest Gump|||„Život je kao bombonijera.”
Titanic|||Jack i Rose na brodu.
Ralje||Jaws|Morski pas ubojica.
Sam u kući||Home Alone|Kevin protiv provalnika.
Umri muški||Die Hard|Bruce Willis u neboderu.
Jurski park||Jurassic Park|Dinosauri iz DNK.
Matrix||The Matrix|Neo bira plavu ili crvenu pilulu.
Gladijator||Gladiator|Russell Crowe u areni.
Hrabro srce||Braveheart|Mel Gibson kao William Wallace.
Povratak u budućnost||Back to the Future|Marty McFly i DeLorean.
Kad jaganjci utihnu||The Silence of the Lambs|Clarice i Hannibal Lecter.
Schindlerova lista||Schindler's List|Spielbergov film o holokaustu.
Spašavanje vojnika Ryana||Saving Private Ryan|Iskrcavanje u Normandiji.
Pirati s Kariba||Pirates of the Caribbean|Johnny Depp kao Jack Sparrow.
Brzi i žestoki||The Fast and the Furious, Fast & Furious|Ulične utrke, Vin Diesel.
Nemoguća misija||Mission: Impossible|Tom Cruise kao Ethan Hunt.
Top Gun|||Tom Cruise kao pilot Maverick.
Zgodna žena||Pretty Woman|Julia Roberts i Richard Gere.
Prljavi ples||Dirty Dancing|Patrick Swayze i slavno podizanje.
Duh||Ghost|Patrick Swayze, Demi Moore i lončarsko kolo.
Briljantin||Grease|Mjuzikl s Johnom Travoltom.
Moje pjesme, moji snovi||The Sound of Music|Mjuzikl o obitelji von Trapp.
Zameo ih vjetar||Gone with the Wind|Scarlett O'Hara i Rhett Butler.
Casablanca|||Humphrey Bogart i Ingrid Bergman.
Psiho||Psycho|Hitchcock i scena pod tušem.
Ptice|2|The Birds|Hitchcockov film o napadu ptica.
Prozor u dvorište|2|Rear Window|Hitchcockov film o znatiželjnom fotografu.
Neki to vole vruće||Some Like It Hot|Marilyn Monroe i dva glazbenika u haljinama.
Dobar, loš, zao||The Good, the Bad and the Ugly; Il buono, il brutto, il cattivo|Vestern s Clintom Eastwoodom.
Bilo jednom na Divljem zapadu|2|Once Upon a Time in the West; C'era una volta il West|Vestern s čovjekom koji svira usnu harmoniku.
Let iznad kukavičjeg gnijezda||One Flew Over the Cuckoo's Nest|Jack Nicholson u psihijatrijskoj bolnici.
Taksist||Taxi Driver|Robert De Niro pred ogledalom.
Isijavanje||The Shining|Jack Nicholson u hotelu Overlook.
Paklena naranča|2|A Clockwork Orange|Kubrickov film o nasilnom Alexu.
2001: Odiseja u svemiru|2|2001: A Space Odyssey, Odiseja u svemiru|Kubrickov film s računalom HAL.
Apokalipsa danas|2|Apocalypse Now|Coppolin film o Vijetnamu.
Osmi putnik||Alien|Sigourney Weaver protiv svemirskog čudovišta.
Terminator||The Terminator|„I'll be back.”
Predator|||Schwarzenegger u džungli protiv vanzemaljca.
Rocky|||Boksač koji trči uz stube.
Rambo||First Blood|Stallone kao vijetnamski veteran.
E.T.||E.T. the Extra-Terrestrial|Vanzemaljac želi nazvati kući.
Istjerivači duhova||Ghostbusters|Love duhove po New Yorku.
Ratovi zvijezda||Star Wars, Zvjezdani ratovi|„Neka sila bude s tobom.”
Gospodar prstenova||The Lord of the Rings|Trilogija Petera Jacksona.
Hobit||The Hobbit|Bilbo Baggins kreće na put.
Harry Potter|||Dječak čarobnjak iz Hogwartsa.
Kronike iz Narnije||The Chronicles of Narnia, Narnija|Ormar vodi u drugi svijet.
Igre gladi||The Hunger Games|Katniss Everdeen.
Sumrak||Twilight|Bella i vampir Edward.
Avatar|||Plavi stanovnici Pandore.
Početak|2|Inception|DiCaprio krade ideje iz snova.
Interstellar|||Putovanje kroz crvotočinu.
Vitez tame||The Dark Knight|Batman protiv Jokera.
Joker|||Joaquin Phoenix kao Arthur Fleck.
Klub boraca||Fight Club|O njemu se ne smije govoriti.
Sedam||Seven, Se7en|Ubojica i sedam smrtnih grijeha.
Privedite osumnjičene|2|The Usual Suspects|Tko je Keyser Söze?
Psi iz rezervoara|2|Reservoir Dogs|Tarantinov prvi film.
Odbjegli Django|2|Django Unchained|Tarantinov vestern.
Nemilosrdni gadovi|2|Inglourious Basterds|Tarantinov film o lovcima na naciste.
Vuk s Wall Streeta||The Wolf of Wall Street|DiCaprio kao burzovni mešetar.
Dobri momci|2|Goodfellas|Scorseseov film o mafiji.
Lice s ožiljkom||Scarface|Al Pacino kao Tony Montana.
Zelena milja||The Green Mile|Tom Hanks kao zatvorski čuvar.
Kišni čovjek||Rain Man|Dustin Hoffman i Tom Cruise kao braća.
Genijalni um|2|A Beautiful Mind|Russell Crowe kao John Nash.
Šesto čulo||The Sixth Sense|„Vidim mrtve ljude.”
Istjerivač đavla||The Exorcist, Istjerivač đavola, Egzorcist|Horor o opsjednutoj djevojčici.
Sirove strasti||Basic Instinct|Sharon Stone prekriži noge.
Ples s vukovima||Dances with Wolves|Kevin Costner među Siouxima.
Ljudi u crnom||Men in Black|Agenti J i K.
Dan nezavisnosti||Independence Day|Vanzemaljci napadaju, Will Smith uzvraća.
Maska||The Mask|Jim Carrey sa zelenim licem.
Glup i gluplji||Dumb and Dumber|Jim Carrey i Jeff Daniels.
Mamurluk||The Hangover|Momačka večer u Las Vegasu.
Dnevnik Bridget Jones||Bridget Jones's Diary|Renée Zellweger broji kalorije.
Zapravo ljubav||Love Actually|Božićne ljubavne priče u Londonu.
Ja u ljubav vjerujem|2|Notting Hill|Knjižar i slavna glumica, Hugh Grant.
Četiri vjenčanja i sprovod||Four Weddings and a Funeral|Romantična komedija, Hugh Grant.
Vrag nosi Pradu||The Devil Wears Prada|Meryl Streep kao urednica Miranda.
Mamma Mia!|||Mjuzikl s pjesmama ABBA-e.
La La Land|||Mjuzikl, Ryan Gosling i Emma Stone.
Bohemian Rhapsody|||Film o Freddieju Mercuryju.
Oppenheimer|||Otac atomske bombe.
Barbie|||Margot Robbie kao lutka.
Tatica u suknji||Mrs. Doubtfire, Gospođa Doubtfire|Robin Williams kao dadilja.
Društvo mrtvih pjesnika||Dead Poets Society|„O kapetane, moj kapetane!”
Dobri Will Hunting|2|Good Will Hunting|Matt Damon kao matematički genij.
Brodolom života||Cast Away|Tom Hanks i lopta Wilson.
Uhvati me ako možeš||Catch Me If You Can|DiCaprio kao prevarant.
Trumanov show||The Truman Show|Cijeli život pred kamerama.
Beskrajni dan||Groundhog Day|Bill Murray stalno proživljava isti dan.
Brianov život|2|Life of Brian, Život Briana|Monty Python u doba Isusa.
Život je lijep||La vita è bella, Life Is Beautiful|Roberto Benigni i sin u logoru.
Amelie||Amélie|Sramežljiva konobarica s Montmartrea.
Nedodirljivi||Intouchables, The Intouchables|Bogataš u kolicima i njegov njegovatelj.
Parazit|2|Parasite|Južnokorejski oskarovac.
Edward Škaroruki||Edward Scissorhands|Johnny Depp sa škarama umjesto ruku.
Charlie i tvornica čokolade||Charlie and the Chocolate Factory|Willy Wonka i zlatne ulaznice.
Noć u muzeju||Night at the Museum|Izlošci ožive, Ben Stiller.
Hachiko: Priča o psu||Hachi: A Dog's Tale, Hachiko|Pas čeka gospodara na kolodvoru.
Povratnik|2|The Revenant|DiCaprio i medvjed.
Pijanist|2|The Pianist|Adrien Brody u Varšavskom getu.
Troja||Troy|Brad Pitt kao Ahilej.
300||300 - Bitka kod Termopila|Leonida i Spartanci.
Da Vincijev kod||The Da Vinci Code|Tom Hanks kao Robert Langdon.
Zvijezda je rođena||A Star Is Born|Lady Gaga i Bradley Cooper.
Crni labud||Black Swan|Natalie Portman kao balerina.
Bilježnica||The Notebook|Ryan Gosling i Rachel McAdams.
Pedeset nijansi sive||Fifty Shades of Grey|Anastasia i Christian Grey.
Slagalica strave||Saw|Jigsaw i njegove igre.
Vrisak||Scream|Ubojica s bijelom maskom duha.
Strava u Ulici brijestova||A Nightmare on Elm Street|Freddy Krueger.
Ono||It|Klaun Pennywise.
Dina||Dune|Pješčani planet Arrakis.
Pobješnjeli Max||Mad Max|Mel Gibson na postapokaliptičnim cestama.
RoboCop|||Policajac kiborg.
Smrtonosno oružje||Lethal Weapon|Mel Gibson i Danny Glover.
Policajac s Beverly Hillsa||Beverly Hills Cop|Eddie Murphy kao Axel Foley.
Policijska akademija||Police Academy|Nespretni kadeti.
Goli pištolj||The Naked Gun|Leslie Nielsen kao Frank Drebin.
Brzina||Speed|Autobus ne smije usporiti.
Armagedon||Armageddon|Bruce Willis protiv asteroida.
Spider-Man||Spiderman|Peter Parker.
Tjelohranitelj||The Bodyguard|Kevin Costner i Whitney Houston.
Doktor Živago|3|Doctor Zhivago|Ljubav u doba ruske revolucije.
Ben Hur|2|Ben-Hur|Utrka kočija.
Praznik u Rimu|2|Roman Holiday|Audrey Hepburn na Vespi.
Doručak kod Tiffanyja||Breakfast at Tiffany's|Audrey Hepburn pred izlogom.
Pjevajmo na kiši||Singin' in the Rain|Gene Kelly s kišobranom.
12 gnjevnih ljudi|2|12 Angry Men|Porota vijeća.
King Kong|||Divovski gorila na neboderu.
Prljavi Harry|2|Dirty Harry|Clint Eastwood kao policajac.
Vrtlog života|3|American Beauty|Kevin Spacey i latice ruža.
Pokojni|3|The Departed|Scorseseov film o krticama.
Oceanovih jedanaest|2|Ocean's Eleven|Clooney pljačka kasina.
Američka pita||American Pie|Tinejdžeri i jedna pita.
Redovnice nastupaju||Sister Act|Whoopi Goldberg u samostanu.
Moj prijatelj Willy|2|Free Willy|Dječak i orka.
Space Jam|||Michael Jordan i Bugs Bunny.
Plavuša s Harvarda||Legally Blonde|Reese Witherspoon studira pravo.
Cura na zadatku|2|Miss Congeniality|Sandra Bullock kao tajna agentica na izboru ljepote.
Svi su ludi za Mary||There's Something About Mary|Cameron Diaz i gel za kosu.
Dozvola za brak|2|Meet the Parents|Ben Stiller upoznaje tasta.
Milijunaš s ulice||Slumdog Millionaire|Mladić iz Mumbaija na kvizu.
Kraljev govor|2|The King's Speech|Kralj koji muca.
Djevojka od milijun dolara|2|Million Dollar Baby|Hilary Swank kao boksačica.
Ima li pilota u avionu?||Airplane!, Flying High!|Parodija filmova katastrofe.
Veliki bijeg|2|The Great Escape|Steve McQueen na motociklu.
Draga, smanjio sam djecu||Honey, I Shrunk the Kids|Djeca u travi veličine mrava.
Romansa u Seattleu|2|Sleepless in Seattle|Tom Hanks i Meg Ryan.
Imaš poštu|2|You've Got Mail|Tom Hanks i Meg Ryan se dopisuju.
Odbjegla nevjesta|2|Runaway Bride|Julia Roberts bježi s vjenčanja.
Karate Kid||The Karate Kid|Gospodin Miyagi i Daniel.
Gremlini||Gremlins|Ne hrani ih poslije ponoći.
Bubimir|2|Beetlejuice|Tim Burton, ime koje se izgovara triput.
Obitelj Addams||The Addams Family|Morticia, Gomez i Wednesday.
Braća Blues|2|The Blues Brothers|Crna odijela i sunčane naočale.
Veliki Lebowski||The Big Lebowski|Dude, kuglanje i tepih.
Kralj lavova||The Lion King|Simba, Timon i Pumbaa.
Potraga za Nemom||Finding Nemo|Otac traži ribicu.
Snježno kraljevstvo||Frozen|Elsa, Ana i Olaf.
Shrek|||Zeleni čudak iz močvare.
Ledeno doba||Ice Age|Mamut Manny, Sid i Diego.
Priča o igračkama||Toy Story|Woody i Buzz.
Nebesa|2|Up|Kuća na balonima.
Izvrnuto obrnuto|2|Inside Out|Osjećaji u glavi djevojčice.
Juhu-hu||Ratatouille|Štakor kuhar.
Kako je Gru ukrao Mjesec|2|Despicable Me|Gru i Malci.
Malci||Minions|Mali žuti pomoćnici.
Izbavitelji||The Incredibles|Obitelj superjunaka.
Čudovišta iz ormara||Monsters, Inc.;|Sulley i Mike.
Auti||Cars|Munjeviti Jurić.
Snjeguljica i sedam patuljaka||Snow White and the Seven Dwarfs, Snjeguljica|Disneyjev prvi dugometražni crtić.
101 dalmatinac||101 Dalmatians|Cruella i štenci.
Knjiga o džungli||The Jungle Book|Mowgli i Baloo.
Ljepotica i zvijer||Beauty and the Beast|Belle u začaranom dvorcu.
Mala sirena||The Little Mermaid|Ariel.
Madagaskar||Madagascar|Životinje pobjegle iz zoološkog.
Kung Fu Panda|||Po, debeljuškasti borac.
Kako izdresirati zmaja||How to Train Your Dragon|Viking i njegov zmaj.
Dama i skitnica||Lady and the Tramp|Psi i špageti.
Mačke iz visokog društva|2|The Aristocats|Disneyjev crtić o pariškim mačkama.
Pobuna u kokošinjcu|2|Chicken Run|Kokoši od plastelina bježe s farme.
Pepeljuga||Cinderella|Izgubljena cipelica.
Alisa u zemlji čudesa||Alice in Wonderland|Bijeli Zec i Ludi Klobučar.`,
    serije: `
Naše malo misto|||Dalmatinska serija Miljenka Smoje.
Velo misto|||Smojina serija o Splitu.
Gruntovčani|||Dudek, Regica i Cinober.
Smogovci|||Serija prema romanima Hrvoja Hitreca.
Bitange i princeze|||Humoristična serija o društvu iz Zagreba.
Naša mala klinika|||Humoristična serija o bolnici.
Odmori se, zaslužio si|2||Humoristična serija HRT-a.
Zabranjena ljubav|||Hrvatska sapunica.
Lud, zbunjen, normalan|||Obitelj Fazlinović u Sarajevu.
Top lista nadrealista||Nadrealisti|Sarajevski skečevi.
Prosjaci i sinovi|2||Serija prema Ivanu Raosu.
Crno-bijeli svijet|2||Serija o Zagrebu osamdesetih.
Novine|2||Serija o riječkom dnevnom listu.
Počivali u miru|2||Novinarka istražuje smrti zatvorenika.
Kviskoteka|2||Kultni kviz s Oliverom Mlakarom.
Kolo sreće||Wheel of Fortune|Kviz s vrtnjom i slovima.
Potjera||The Chase|Kviz s lovcima.
Tko želi biti milijunaš?||Who Wants to Be a Millionaire?|Kviz s jokerom „Zovi”.
Ljubav je na selu|||Farmeri traže ljubav.
Ples sa zvijezdama||Dancing with the Stars|Poznati plešu s profesionalcima.
Život na vagi||The Biggest Loser|Natjecatelji mršave.
Dora|2||Izbor hrvatske pjesme za Eurosong.
Eurosong||Eurovizija, Pjesma Eurovizije|Europsko natjecanje pjesama.
Prijatelji||Friends|Ross, Rachel, Joey i društvo.
Igra prijestolja||Game of Thrones|Snimana i u Dubrovniku.
Na putu prema dolje|2|Breaking Bad|Profesor kemije kuha drogu.
Simpsoni||The Simpsons|Žuta obitelj iz Springfielda.
Mućke||Only Fools and Horses|Del Boy i Rodney.
Alo, alo!||'Allo 'Allo!|Kavana u okupiranoj Francuskoj.
Teorija velikog praska||The Big Bang Theory|Sheldon i Leonard.
Kako sam upoznao vašu majku||How I Met Your Mother|Ted priča djeci.
Kuća od papira||La casa de papel, Money Heist|Pljačkaši s Dalíjevim maskama.
Seks i grad||Sex and the City|Carrie i prijateljice.
Kućanice||Desperate Housewives|Susjede iz Wisteria Lanea.
Zakon braće||Prison Break|Bijeg uz tetovirani nacrt.
Dosjei X||The X-Files|Mulder i Scully.
Uvod u anatomiju||Grey's Anatomy|Kirurzi u Seattleu.
Spasilačka služba||Baywatch|David Hasselhoff i crveni kupaći kostimi.
Dinastija||Dynasty|Carringtoni i Alexis.
Bračne vode||Married... with Children|Al i Peggy Bundy.
Izgubljeni||Lost|Preživjeli na otoku.
Igra lignje||Squid Game|Smrtonosne dječje igre.
Dr. House||House|Mrzovoljni liječnik sa štapom.
Živi mrtvaci||The Walking Dead|Preživjeli protiv zombija.
Stranger Things||Čudnije stvari|Klinci iz Hawkinsa i Eleven.
Peaky Blinders|2||Obitelj Shelby iz Birminghama.
Mr. Bean|||Rowan Atkinson i medvjedić.
Spužva Bob Skockani||SpongeBob SquarePants, Spužva Bob|Živi u ananasu na dnu mora.
Tom i Jerry||Tom and Jerry|Mačak i miš.
Obitelj Kremenko||The Flintstones, Kremenko|Fred i Vilma iz kamenog doba.`,
    pjesme: `
Lijepa naša domovino||Lijepa naša|Hrvatska himna.
Vilo moja||Vilo moja, vilo|Oliver Dragojević.
Cesarica|||Oliver Dragojević.
Galeb i ja|||Oliver Dragojević.
Skalinada|||Oliver Dragojević.
Oprosti mi, pape|||Oliver Dragojević.
Nadalina|||Oliver Dragojević.
Drugi joj raspliću kosu|||Mišo Kovač.
Marjane, Marjane|||Splitska narodna pjesma.
Tata, kupi mi auto||Mala djevojčica|Zdenka Vučković i Ivo Robić.
Samo jednom se ljubi|2||Ivo Robić.
Mojoj majci||Ruža hrvatska|Prljavo kazalište.
Marina|2||Prljavo kazalište.
Sve je lako kad si mlad|2||Prljavo kazalište.
Balkan|2||Azra.
A šta da radim|2||Azra.
Jesen u meni|2||Parni valjak.
Sve još miriše na nju|||Parni valjak.
Uhvati ritam|||Parni valjak.
Šejn|3||Haustor.
Moja prva ljubav|2||Haustor.
Đurđevdan|||Bijelo dugme.
Lipe cvatu|||Bijelo dugme.
Hajdemo u planine|||Bijelo dugme.
Zenica Blues|2||Zabranjeno pušenje.
Bacila je sve niz rijeku|||Indexi.
Suada|2||Plavi orkestar.
Bolje biti pijan nego star|||Plavi orkestar.
Dirlija|3||Crvena jabuka.
Ti si mi u krvi|||Zdravko Čolić.
Ja sam za ples|||Novi fosili.
Za dobra stara vremena|||Novi fosili.
Rock Me|2||Riva, pobjednica Eurosonga 1989.
Neka mi ne svane|||Danijela Martinović.
Marija Magdalena|||Doris Dragović.
Željo moja|2||Doris Dragović.
Moja štikla|||Severina.
Ne dirajte mi ravnicu|||Miroslav Škoro.
Moja domovina|||Hrvatski Band Aid, 1991.
Srce vatreno|||Navijačka pjesma, Nered.
Smak svita|2||TBF.
Nostalgična|2||TBF.
Mama ŠČ!|||Let 3 na Eurosongu 2023.
Rim Tim Tagi Dim|||Baby Lasagna.
Kad ja pođoh na Bembašu|2||Sarajevska sevdalinka.
Yesterday|||The Beatles.
Hey Jude|||The Beatles.
Let It Be|||The Beatles.
Imagine|||John Lennon.
Billie Jean|||Michael Jackson.
Thriller|||Michael Jackson, spot sa zombijima.
Smells Like Teen Spirit|||Nirvana.
Hotel California|||Eagles.
Stairway to Heaven|||Led Zeppelin.
Smoke on the Water|||Deep Purple.
We Will Rock You|||Queen.
We Are the Champions|||Queen.
Another Brick in the Wall|||Pink Floyd.
Satisfaction||I Can't Get No Satisfaction|The Rolling Stones.
I Will Always Love You|||Whitney Houston, izvorno Dolly Parton.
My Heart Will Go On|||Celine Dion, tema iz „Titanica”.
Dancing Queen|||ABBA.
Waterloo|||ABBA, pobjednica Eurosonga 1974.
Macarena|||Los del Río, ples iz devedesetih.
Gangnam Style|||Psy.
Despacito|||Luis Fonsi i Daddy Yankee.
Last Christmas|||Wham!
All I Want for Christmas Is You|||Mariah Carey.
Tiha noć||Stille Nacht, Silent Night|Božićna pjesma iz Austrije.
Highway to Hell|||AC/DC.
Nothing Else Matters|||Metallica.
Wonderwall|2||Oasis.
Losing My Religion|2||R.E.M.
Sweet Child o' Mine|||Guns N' Roses.
The Final Countdown|||Europe.
YMCA||Y.M.C.A.|Village People.
Stayin' Alive|||Bee Gees.
Like a Virgin|||Madonna.
I Will Survive|||Gloria Gaynor.
What a Wonderful World|||Louis Armstrong.
Poker Face|||Lady Gaga.
Umbrella|||Rihanna.
Wannabe|||Spice Girls.
Barbie Girl|||Aqua.
No Woman, No Cry|||Bob Marley.
Livin' on a Prayer|2||Bon Jovi.
Rolling in the Deep|2||Adele.
Volare||Nel blu dipinto di blu|Domenico Modugno.
Bella ciao|||Talijanska partizanska pjesma, poznata i iz serije „Kuća od papira”.
O sole mio||'O sole mio|Napuljska pjesma.
Lambada|||Kaoma.`,
    knjige: `
Zločin i kazna|||Roman Dostojevskog o Raskoljnikovu.
Rat i mir|||Tolstojev golemi roman.
Ana Karenjina||Anna Karenina|Tolstojeva junakinja i vlak.
Braća Karamazovi|2||Zadnji roman Dostojevskog.
Majstor i Margarita|2||Bulgakovljev roman, vrag u Moskvi.
Jevgenij Onjegin|3|Evgenij Onjegin|Puškinov roman u stihovima.
Proces|2|Der Prozess|Kafkin roman o Josefu K.
Preobrazba||Die Verwandlung, Preobražaj|Kafka: Gregor Samsa postaje kukac.
Stranac|2|L'Étranger|Camusov roman o Meursaultu.
Kuga|2|La Peste|Camusov roman o epidemiji u Oranu.
1984.||Nineteen Eighty-Four, 1984, Tisuću devetsto osamdeset četvrta|Orwell i Veliki Brat.
Životinjska farma||Animal Farm|Orwell: svinje preuzmu vlast.
Vrli novi svijet|2|Brave New World|Huxleyjeva antiutopija.
Lovac u žitu||The Catcher in the Rye|Salingerov Holden Caulfield.
Starac i more||The Old Man and the Sea|Hemingwayev ribar i velika riba.
Kome zvono zvoni|2|For Whom the Bell Tolls|Hemingwayev roman o Španjolskom građanskom ratu.
Veliki Gatsby||The Great Gatsby|Fitzgeraldov bogataš i njegove zabave.
Ubiti pticu rugalicu||To Kill a Mockingbird|Roman Harper Lee.
Ponos i predrasude||Pride and Prejudice|Jane Austen: Elizabeth i gospodin Darcy.
Orkanski visovi||Wuthering Heights|Emily Brontë: Cathy i Heathcliff.
Oliver Twist|||Dickensov siročić.
Robinson Crusoe||Robinzon Kruso|Brodolomac na pustom otoku.
Gulliverova putovanja||Gulliver's Travels|Putnik među Liliputancima.
Otok s blagom||Treasure Island|Stevensonov roman o gusarima.
Moby Dick||Moby-Dick|Kapetan Ahab lovi bijelog kita.
Pustolovine Toma Sawyera||The Adventures of Tom Sawyer, Tom Sawyer|Twainov dječak koji boji ogradu.
Jadnici||Les Misérables|Hugoov Jean Valjean.
Zvonar crkve Notre-Dame||Notre-Dame de Paris, Zvonar Notre-Damea|Quasimodo i Esmeralda.
Tri mušketira||Les Trois Mousquetaires|Svi za jednog, jedan za sve.
Grof Monte Cristo||Le Comte de Monte-Cristo|Dumasov roman o osveti.
Madame Bovary||Gospođa Bovary|Flaubertov roman o Emmi.
Crveno i crno|2|Le Rouge et le Noir|Stendhalov Julien Sorel.
Put oko svijeta u 80 dana||Le Tour du monde en quatre-vingts jours|Verneov Phileas Fogg.
20.000 milja pod morem||Vingt mille lieues sous les mers|Kapetan Nemo i Nautilus.
Slika Doriana Graya||The Picture of Dorian Gray|Wildeov mladić čiji portret stari.
Hamlet|||Biti ili ne biti.
Macbeth|2||Shakespeareova tragedija, tri vještice.
San ljetne noći|2|A Midsummer Night's Dream|Shakespeareova komedija u šumi.
Božanstvena komedija||La Divina Commedia|Dante prolazi pakao, čistilište i raj.
Dekameron|2|Decameron|Boccacciovih sto novela.
Ilijada|||Homerov ep o Troji.
Odiseja|||Homerov ep o povratku na Itaku.
Kralj Edip||Edip|Sofoklova tragedija.
Antigona|2||Sofoklova junakinja pokapa brata.
Faust|2||Goetheov učenjak prodaje dušu vragu.
Patnje mladog Werthera||Die Leiden des jungen Werthers|Goetheov nesretno zaljubljeni mladić.
Sto godina samoće||Cien años de soledad|Márquezov roman o obitelji Buendía.
Ljubav u doba kolere|2|El amor en los tiempos del cólera|Márquezov ljubavni roman.
Alkemičar||O Alquimista|Coelhov pastir Santiago.
Ime ruže||Il nome della rosa|Ecov krimić u samostanu.
Limeni bubanj|3|Die Blechtrommel|Grassov dječak koji ne želi rasti.
Ubojstvo u Orient Expressu||Murder on the Orient Express|Poirot u vlaku.
Deset malih crnaca||And Then There Were None|Agatha Christie: gosti na otoku nestaju jedan po jedan.
Baskervilski pas|2|The Hound of the Baskervilles|Slučaj Sherlocka Holmesa.
Muškarci koji mrze žene|2|Män som hatar kvinnor|Larssonov krimić, Lisbeth Salander.
Gonič zmajeva|2|The Kite Runner|Hosseinijev roman o Afganistanu.
Gospodar muha||Lord of the Flies|Dječaci sami na otoku.
Vodič kroz galaksiju za autostopere||The Hitchhiker's Guide to the Galaxy|Odgovor je 42.
U očekivanju Godota|2|En attendant Godot|Beckettova drama o čekanju.
Heidi|||Djevojčica u švicarskim Alpama.
Junaci Pavlove ulice||A Pál utcai fiúk|Molnárov roman, mali Nemecsek.
Gregov dnevnik||Diary of a Wimpy Kid|Kinneyjev školarac Greg.
Tisuću i jedna noć||1001 noć|Šeherezadine priče.
Dnevnik Anne Frank||Dnevnik Ane Frank, Het Achterhuis|Djevojčica skrivena u Amsterdamu.
Biblija||Sveto pismo|Najprodavanija knjiga na svijetu.
Emil i detektivi||Emil und die Detektive|Kästnerov dječak u Berlinu.
Sadako hoće živjeti|2|Sadako will leben|Djevojčica iz Hirošime i ždralovi.
Na Drini ćuprija|||Andrićev roman o mostu u Višegradu.
Derviš i smrt|2||Roman Meše Selimovića.
Ježeva kućica|||Priča u stihovima Branka Ćopića.
Orlovi rano lete|2||Ćopićev roman o družini i školi.
Zlatarovo zlato|||Šenoin povijesni roman, Dora Krupićeva.
Seljačka buna|||Šenoa i Matija Gubec.
Prosjak Luka|3||Šenoin roman o prosjaku.
Grička vještica|||Zagorkin roman o kontesi Neri.
Priče iz davnine|||Bajke Ivane Brlić-Mažuranić.
U registraturi|2||Kovačićev Ivica Kičmanović.
Povratak Filipa Latinovicza|2||Krležin roman o slikaru.
Balade Petrice Kerempuha|3||Krležine kajkavske pjesme.
Kiklop|2||Marinkovićev roman, Melkior Tresić.
Dundo Maroje|||Držićeva komedija u Rimu.
Judita|2||Marulićev ep.
Osman|3||Gundulićev ep.
Smrt Smail-age Čengića|2||Ep Ivana Mažuranića.
Proljeća Ivana Galeba|3||Roman Vladana Desnice.
Mirisi, zlato i tamjan|3||Roman Slobodana Novaka.
Koko u Parizu|||Kušanov roman o ukradenoj Mona Lisi.
Waitapu|3||Roman Jože Horvata.
Divlji konj|3||Roman Božidara Prosenjaka.
Bijeli jelen|3||Priča Vladimira Nazora.
Alkar|2||Pripovijetka Dinka Šimunovića.
Čudo u Poskokovoj Dragi|2||Roman Ante Tomića.
Črna mati zemla|3||Roman Kristiana Novaka.`,
    umjetnost: `
Mona Lisa||Gioconda, La Gioconda|Leonardov portret, smiješak.
Posljednja večera||L'Ultima Cena|Leonardova freska u Milanu.
Stvaranje Adama||Creazione di Adamo|Michelangelov strop, dva prsta.
David|||Michelangelov kip u Firenci.
Pietà|2|Pieta|Michelangelo: Marija drži Isusa.
Rođenje Venere|2|Nascita di Venere|Botticelli, Venera na školjci.
Zvjezdana noć||De sterrennacht|Van Goghovo uskovitlano nebo.
Suncokreti|||Van Goghova vaza s cvijećem.
Krik||Skrik|Munchova figura na mostu.
Guernica|2||Picassova slika o bombardiranju.
Postojanost pamćenja|2|La persistencia de la memoria, Postojanost sjećanja|Dalíjevi rastopljeni satovi.
Poljubac|2|Der Kuss|Klimtov zlatni par.
Djevojka s bisernom naušnicom||Meisje met de parel|Vermeerova djevojka s turbanom.
Noćna straža|3|De Nachtwacht|Rembrandtova velika slika.
Američka gotika|3|American Gothic|Farmer s vilama i žena pred kućom.
Mislilac||Le Penseur|Rodinov zamišljeni kip.
Milska Venera|2|Miloska Venera, Vénus de Milo|Antički kip bez ruku.
Kip slobode||Statue of Liberty|Bakljonoša u New Yorku.
Grgur Ninski|||Meštrovićev kip u Splitu, dira mu se palac.
Zdenac života|3||Meštrovićeva fontana ispred HNK-a.
Apoksiomen|2|Hrvatski Apoksiomen|Brončani kip atleta izvađen kod Lošinja.
Vučedolska golubica||Golubica s Vučedola|Prapovijesna posuda, na staroj novčanici.`,
  };

  function parse(packId, prefix, groups) {
    const cards = [];
    let n = 0;
    for (const [category, block] of Object.entries(groups)) {
      for (const line of block.trim().split('\n')) {
        n += 1;
        if (line === '-') continue;
        const [text, diff, aliases, explanation] = line.split('|');
        const own = text.toLocaleLowerCase('hr');
        cards.push({
          id: `${prefix}-${String(n).padStart(4, '0')}`,
          text, category, difficulty: Number(diff) || 1, locale: 'hr-HR',
          aliases: (aliases || '').split((aliases || '').includes(';') ? ';' : ',').map((a) => a.trim()).filter((a) => a && a.toLocaleLowerCase('hr') !== own),
          explanation: explanation || '', active: true, packId,
        });
      }
    }
    return cards;
  }

  root.P3 = root.P3 || {};
  root.P3.builtinPacks = [
    { id: 'hr-mixed-v1', version: 1, cards: parse('hr-mixed-v1', 'hr-mix', MIXED) },
    { id: 'hr-family-v1', version: 1, cards: parse('hr-family-v1', 'hr-fam', FAMILY) },
    { id: 'hr-famous-v1', version: 1, cards: parse('hr-famous-v1', 'hr-poz', FAMOUS) },
  ];
})(typeof globalThis !== 'undefined' ? globalThis : self);
