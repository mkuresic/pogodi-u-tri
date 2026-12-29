/* All UI text. */
(function (root) {
  'use strict';
  const pl = (n, one, few, many) => {
    const d = n % 10, h = n % 100;
    return d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
  };
  const count = (n, one, few, many) => `${n} ${pl(n, one, few, many)}`;
  const points = (n) => count(n, 'bod', 'boda', 'bodova');
  const terms = (n) => count(n, 'pojam', 'pojma', 'pojmova');
  const seconds = (ms) => `${(Math.floor(ms / 100) / 10).toLocaleString('hr-HR', { maximumFractionDigits: 1 })} s`;

  const rounds = {
    1: {
      name: 'Opiši', short: 'Pričaj i pokazuj koliko želiš. Ne reci sam pojam.',
      rules: ['Govori slobodno, pokazuj i glumi.', 'Ne izgovaraj pojam, njegove dijelove ni slova.', 'Ekipa pogađa koliko god puta želi.', 'Nema preskakanja. Nedopušten trag završava potez.'],
    },
    2: {
      name: 'Jedna riječ', short: 'Jedna riječ, jedan pokušaj ekipe.',
      rules: ['Reci samo jednu riječ po kartici. Smiješ je ponavljati, ali ne mijenjati.', 'Pokreti i zvukovi su dopušteni.', 'Ekipa ima jedan pokušaj po kartici.', 'Smiješ preskočiti.'],
    },
    3: {
      name: 'Bez riječi', short: 'Samo pokreti i zvukovi, jedan pokušaj ekipe.',
      rules: ['Bez ijedne riječi. Samo pokreti i zvukovi.', 'Ekipa ima jedan pokušaj po kartici.', 'Smiješ preskočiti.'],
    },
  };

  root.P3 = root.P3 || {};
  root.P3.T = {
    count, points, terms, seconds, rounds,
    app: 'Pogodi u tri',
    colors: { rose: 'krug', blue: 'trokut', green: 'kvadrat', amber: 'romb', violet: 'zvijezda', slate: 'križ' },
    teamNames: ['Galebovi', 'Medvjedi', 'Risovi', 'Dupini', 'Vukovi', 'Sove'],
    player: (n) => `Igrač ${n}`,
    common: { back: 'Natrag', cancel: 'Odustani', close: 'Zatvori', next: 'Dalje', less: 'Manje', more: 'Više', table: 'Bodovi', team: 'Tim', total: 'Ukupno' },
    home: {
      lead: 'Isti pojmovi, tri kruga, sve manje riječi.',
      resume: 'Nastavi igru', result: 'Zadnji rezultat', fresh: 'Nova igra', rules: 'Pravila', packs: 'Paketi pojmova',
      resumeInfo: (r) => (r ? `${r}. krug je u tijeku` : 'Biranje pojmova je u tijeku'),
      corrupt: 'Spremljenu igru nije moguće pročitati, pa je uklonjena. Možeš započeti novu.',
      conflictTitle: 'Već imaš nedovršenu igru',
      conflict: 'Ako započneš novu, nedovršena će se izgubiti čim nova krene.', conflictGo: 'Pripremi novu igru',
    },
    settings: {
      title: 'Postavke igre', deck: 'Broj pojmova', time: 'Trajanje poteza', packs: 'Paketi pojmova', manage: 'Uredi pakete',
      difficulty: 'Težina', all: 'Svi pojmovi', easier: 'Bez najtežih', sound: 'Zvuk', vibration: 'Vibracija',
      estimate: (n) => `U svakom od tri kruga pogađa se istih ${terms(n)}.`,
      available: (n) => `Odabrano: ${count(n, 'jedinstven pojam', 'jedinstvena pojma', 'jedinstvenih pojmova')}`,
      noVibration: 'Ovaj uređaj ne podržava vibraciju u pregledniku.', next: 'Dalje na igrače',
    },
    players: {
      title: 'Igrači i timovi', teams: 'Broj timova', add: 'Dodaj igrača', shuffle: 'Rasporedi nasumično',
      starter: 'Tko počinje', random: 'Nasumično', start: 'Započni odabir pojmova', teamName: 'Naziv tima', playerName: 'Ime igrača',
      up: (n) => `Pomakni gore: ${n}`, down: (n) => `Pomakni dolje: ${n}`, move: (n) => `Premjesti u drugi tim: ${n}`, remove: (n) => `Ukloni: ${n}`,
      hint: 'Igrači u timu objašnjavaju redom kojim su navedeni.',
      uneven: 'Timovi nisu jednako veliki. Veći tim ima više pogađača, pa može biti u prednosti.',
      shrink: (n) => `Smanji na ${terms(n)}`, otherPacks: 'Promijeni pakete',
      errors: {
        DECK_SIZE: () => 'Broj pojmova mora biti između 20 i 80.', TURN_TIME: () => 'Potez može trajati od 15 do 90 sekundi.',
        TEAM_COUNT: () => 'Potrebno je 2 do 6 timova.',
        TOO_FEW_PLAYERS: (e) => `Za igru treba najmanje 4 igrača. Dodaj još ${e.missing}.`, TOO_MANY_PLAYERS: () => 'Može igrati najviše 12 igrača.',
        TEAM_TOO_SMALL: (e) => `${e.team}: tim treba najmanje 2 igrača.`,
        DUPLICATE_PLAYER: (e) => `Ime „${e.name}” upisano je dvaput. Dodaj nadimak ili prezime.`,
        DUPLICATE_TEAM: (e) => `Naziv tima „${e.name}” upisan je dvaput.`,
        NOT_ENOUGH_CARDS: (e) => `Nedostaje ${terms(e.missing)} za ovu postavku.`,
      },
    },
    selection: {
      progress: (i, n) => `Odabir pojmova, ${i}. od ${n} igrača`, pass: 'Predaj mobitel', ready: (n) => `Ja sam ${n}`,
      why: 'Vidjet ćeš svoje pojmove i odbaciti dva. Ne pokazuj ih drugima.',
      title: 'Odbaci dva pojma', help: 'Dodirni dva pojma koja ne želiš u igri. Ostali idu u zajednički špil.',
      confirm: 'Potvrdi odabir', counter: (n) => `Odbačeno: ${n}/2`, limit: 'Već su odabrana dva. Prvo poništi jedan.', discarded: 'odbačeno',
    },
    handoff: {
      round: (n) => `${n}. krug`, pass: 'Mobitel uzima', starts: (t) => `Počinje tim ${t}`, carry: 'Nastavak s preostalim vremenom',
      start: 'Pokreni', summary: 'Sažetak igre', quit: 'Prekini igru', left: (n) => `U špilu: ${terms(n)}`,
      stallTitle: 'Cijeli krug timova bez boda', stall: 'Preostali pojmovi ostaju isti. Možete nastaviti ili zajedno odlučiti prekinuti igru.', stallGo: 'Nastavi',
    },
    turn: {
      correct: 'Pogođeno', pass: 'Preskoči', wrong: 'Pogrešan odgovor', illegal: 'Nedopušten trag', also: 'Priznaje se i:',
      progress: (h, l) => `<span>${count(h, 'pogođen', 'pogođena', 'pogođenih')}</span> <span>${count(l, 'preostao', 'preostala', 'preostalih')}</span>`,
      seconds: 'sekundi preostalo',
      pause: 'Pauza',
    },
    paused: {
      title: 'Pauza', text: 'Vrijeme stoji, a kartica je skrivena. Kad ste spremni, nastavlja se s istim pojmom.', holder: 'Mobitel drži', resume: 'Nastavi potez',
    },
    review: {
      title: { timeout: 'Vrijeme je isteklo', illegal: 'Nedopušten trag', exhausted: 'Nema više novih pojmova', cleared: 'Svi pojmovi su pogođeni!', interrupted: 'Potez je prekinut', over: 'Potez je gotov' },
      note: { exhausted: 'Odgođeni pojmovi vraćaju se u špil za sljedeći tim.', interrupted: 'Aplikacija je bila zatvorena tijekom poteza. Dotadašnji pogoci su sačuvani.', illegal: 'U prvom krugu nedopušten trag završava potez. Dotadašnji pogoci vrijede.' },
      hits: 'Pogođeno u ovom potezu', none: 'Ovaj put bez pogodaka.', revoke: 'Poništi bod', revokeFor: (t) => `Poništi bod: ${t}`,
      revokeTitle: (t) => `Poništiti bod za „${t}”?`, revokeText: 'Pojam se vraća u špil. Do potvrde poteza možeš ga ponovno priznati kroz „Ispravi potez”.', confirm: 'Potvrdi potez',
      pauses: (n) => `Pauza u ovom potezu: ${n}`,
      grantLast: 'Priznaj zadnji pojam', grantLastHelp: 'Ako je ekipa pogodila na vrijeme, a dodir je zakasnio.',
      reopen: (t) => `Vrati se u potez (${t})`, reopenHelp: 'Ako je „Nedopušten trag” dodirnut slučajno.',
      fix: 'Ispravi potez', fixHelp: 'Ako je pojam krivo označen, npr. slučajno preskočen.',
      fixWarnTitle: 'Samo za objašnjavatelja', fixWarn: 'Popis otkriva i nepogođene pojmove koji su još u igri. Ne pokazuj ga ostalima.', fixOpen: 'Prikaži popis',
      fixIntro: 'Promjena se odmah sprema.', yes: 'Pogođeno', no: 'Nije', done: 'Gotovo', undo: 'Ispravi prethodni potez',
      outcomes: { correct: 'pogođeno', passed: 'preskočeno', wrong: 'pogrešan odgovor', illegal: 'nedopušten trag', timeout: 'vrijeme je isteklo', revoked: 'bod poništen' },
    },
    round: {
      title: (n) => `${n}. krug je gotov`, carryTitle: (n, t) => `${n} ima još ${t}`,
      carryText: (r) => `Tim bira: odmah krenuti u ${r}. krug s preostalim vremenom ili prepustiti početak sljedećem timu.`,
      go: (t) => `Nastavi s ${t}`, yield: (t) => `Prepusti timu ${t}`, next: (r) => `Kreni u ${r}. krug`, nextTeam: (t) => `Počinje tim ${t} s punim vremenom.`,
      all: 'Svi pojmovi', allHelp: 'Ponovite ih zajedno. Isti pojmovi vraćaju se u sljedeća dva kruga.', nobody: 'Bez pogodaka.',
    },
    result: { one: 'Pobjeđuje', many: 'Dijele pobjedu', again: 'Nova igra s istim timovima', home: 'Početni zaslon' },
    quit: { title: 'Prekinuti igru?', text: 'Igra će ostati nedovršena, bez pobjednika, i neće se moći nastaviti.', yes: 'Prekini igru', no: 'Nastavi igrati' },
    save: { title: 'Spremanje nije uspjelo', text: 'Zadnja radnja nije spremljena. Možda je ponestalo prostora ili je pohrana isključena.', retry: 'Pokušaj ponovno', skip: 'Nastavi bez spremanja', packs: 'Promjena nije spremljena. Pohrana preglednika je puna ili isključena.' },
    otherTab: 'Igra je u međuvremenu promijenjena u drugoj kartici preglednika.',
    packs: {
      title: 'Paketi pojmova', names: { 'hr-mixed-v1': 'Mješoviti', 'hr-family-v1': 'Obiteljski', 'hr-famous-v1': 'Poznati i slavni' },
      about: { 'hr-mixed-v1': 'Za odrasle i starije klince. Običaji, zemljopis, poznate osobe, svakodnevica.', 'hr-family-v1': 'Jednostavni pojmovi koje poznaju i mlađa djeca.', 'hr-famous-v1': 'Slavne osobe, likovi, filmovi, serije, pjesme, knjige i umjetnička djela, domaći i strani. Uz prijevod stranog naslova priznaje se i izvorni.' },
      kinds: { osobe: 'Osoba', likovi: 'Lik', filmovi: 'Film', serije: 'Serija ili emisija', pjesme: 'Pjesma', knjige: 'Knjiga', umjetnost: 'Umjetničko djelo' },
      own: 'Vlastiti paketi', none: 'Još nema vlastitih paketa. Upiši svoje pojmove ili uvezi datoteku.', create: 'Novi paket', edit: 'Uredi',
      newTitle: 'Novi paket', editTitle: 'Uredi paket', name: 'Naziv paketa', namePh: 'npr. Naša ekipa', list: 'Pojmovi, svaki u svom retku',
      listPh: 'Teta Ružica\nLjetovanje na Krku', format: 'Sinonime i opis možeš dodati ovako: Pojam | sinonim, sinonim | kratki opis',
      importBtn: 'Uvezi .txt ili .json', save: (n) => `Spremi ${terms(n)}`, remove: 'Izbriši paket', removeTitle: (n) => `Izbrisati paket „${n}”?`, removeText: 'Ovo se ne može vratiti.', removeYes: 'Izbriši',
      valid: (n) => `Valjano: ${count(n, 'jedinstven pojam', 'jedinstvena pojma', 'jedinstvenih pojmova')}`,
      duplicates: 'Duplikati, neće se spremiti', similar: 'Vrlo slični, provjeri jesu li različiti', invalid: 'Nevaljani retci, neće se spremiti',
      line: (l, t, o) => `${l}. redak: ${t}${o ? ` (kao „${o}”)` : ''}`, reasons: { empty: 'nema pojma', long: 'dulje od 60 znakova', symbols: 'nema slova ni brojki' }, moreRows: (n) => `i još ${n}`,
      needName: 'Upiši naziv paketa.', needCards: 'Upiši barem jedan pojam.', imported: (n) => `Uvezeno u popis: ${count(n, 'redak', 'retka', 'redaka')}. Provjeri i spremi.`,
      errors: { ENCODING: 'Datoteka nije spremljena kao UTF-8.', JSON: 'JSON datoteka nije ispravna.', SHAPE: 'U JSON datoteci nema popisa pojmova.', SIZE: 'Datoteka je veća od 1 MB.', READ: 'Datoteku nije moguće pročitati.' },
      leaveTitle: 'Odbaciti promjene?', leaveText: 'Promjene u paketu nisu spremljene.', leaveYes: 'Odbaci',
      filter: 'Filtriraj po temi', allThemes: 'Sve teme', hidden: 'Pojmovi se ne prikazuju da ne pokvare igru.',
    },
    rules: {
      title: 'Pravila',
      intro: ['Timovi u tri kruga pogađaju isti skup pojmova. U svakom krugu objašnjavatelj smije sve manje.', 'Prije igre svatko dobije nekoliko pojmova i potajno odbaci dva. Ostali čine zajednički špil.'],
      turnTitle: 'Potez', turn: ['Mobitel drži samo onaj tko objašnjava. Kartica se otvara kad pokreneš vrijeme.', 'Za svaki pogodak dodirni „Pogođeno”. U 2. i 3. krugu preskočeni i promašeni pojmovi vraćaju se tek nakon poteza.', 'Za hitne slučajeve postoji pauza: vrijeme stane, a kartica se sakrije. Isto se događa kad izađeš iz aplikacije.', 'Nakon poteza možete priznati zadnji pojam ili ispraviti krivi dodir. Prethodni potez može se ispraviti dok sljedeći ne počne.', 'Krug traje dok se ne pogode svi pojmovi. Tim koji ga završi prije isteka smije preostalo vrijeme prenijeti u sljedeći krug.'],
      scoreTitle: 'Bodovanje', score: ['Svaki pogodak vrijedi jedan bod, u svakom krugu. Kazneni bodovi ne postoje.', 'Priznaje se puni naziv, uobičajeni padež ili naveden sinonim.', 'Kod izjednačenja timovi dijele pobjedu.'],
      privacyTitle: 'Privatnost', privacy: ['Imena, pojmovi i rezultati ostaju na ovom uređaju. Igra radi bez interneta.', 'Ako koristiš čitač zaslona, stavi slušalice: naglas pročitana kartica otkriva pojam.'],
    },
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
