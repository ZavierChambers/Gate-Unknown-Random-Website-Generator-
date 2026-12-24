/* Invents domain names. There is no list of websites in here: only word
   fragments, syllables and domain endings, recombined at random. */
(function (root) {
  const w = (s) => s.trim().split(/\s+/);

  const WORDS = {
    en: w(`red blue green black white silver gold north south east west river lake ocean mountain forest stone iron wood fire water wind sun moon star sky cloud storm rain snow bird fox wolf bear lion tiger horse fish cat dog tree leaf flower garden farm field house home room door window bridge road street city town village market shop store trade craft design studio media press print paper book story word letter page art music sound radio film photo light color game play sport bike car auto motor ship boat air travel tour guide map trip hotel food kitchen bread coffee tea wine beer cake salt sugar health care dental doctor life body mind yoga beauty hair skin style fashion shoe hat ring jewel gift toy kids baby family wedding party event club team group union council church school learn teach science lab tech data code web net digital smart fast easy simple happy lucky good best great first prime royal grand little big old new modern classic urban wild free open clear bright deep high true pure solid power energy solar electric metal steel glass plastic tool machine build roof floor paint clean fix repair law tax bank money cash fund capital invest estate land property job work office global world local central metro pacific atlantic alpine`),
    de: w(`haus garten wald berg see stadt dorf markt laden werk bau holz stein stahl glas licht wasser feuer luft sonne mond stern blume baum vogel hund katze pferd fisch brot kaffee bier wein kuchen essen reise urlaub hotel auto rad motor schule buch druck papier kunst musik foto film spiel sport verein praxis zahnarzt gesund leben kinder familie hochzeit mode schuh schmuck arbeit technik daten netz recht steuer bank geld neu alt gut schnell klein gross nord sued ost west`),
    fr: w(`maison jardin foret montagne lac ville village marche boutique atelier bois pierre verre lumiere eau feu soleil lune etoile fleur arbre oiseau chien chat cheval poisson pain cafe vin gateau cuisine voyage hotel auto velo moto ecole livre papier art musique photo cinema jeu sport club sante vie enfant famille mariage mode chaussure bijou travail technique droit banque argent nouveau petit grand bon beau vert rouge bleu blanc noir nord sud`),
    es: w(`casa jardin bosque monte lago ciudad pueblo mercado tienda taller madera piedra vidrio luz agua fuego sol luna estrella flor arbol pajaro perro gato caballo pez pan cafe vino cocina viaje hotel auto moto escuela libro papel arte musica foto cine juego deporte club salud vida familia boda moda zapato joya trabajo tecnica banco dinero nuevo grande bueno verde rojo azul blanco negro norte sur mundo campo playa mar`),
    pt: w(`casa jardim floresta serra lago cidade vila mercado loja oficina madeira pedra vidro luz agua fogo sol lua estrela flor arvore passaro gato cavalo peixe pao cafe vinho cozinha viagem hotel auto moto escola livro papel arte musica foto cinema jogo esporte clube saude vida familia moda sapato joia trabalho tecnica banco dinheiro novo grande bom verde azul branco norte sul mundo campo praia mar`),
    it: w(`casa giardino bosco monte lago citta paese mercato negozio bottega legno pietra vetro luce acqua fuoco sole luna stella fiore albero cane gatto cavallo pesce pane caffe vino cucina viaggio hotel auto moto scuola libro carta arte musica foto cinema gioco sport club salute vita famiglia moda scarpa gioiello lavoro tecnica banca nuovo grande buono verde rosso bianco nero nord sud mondo mare`),
    nl: w(`huis tuin bos berg meer stad dorp markt winkel werk bouw hout steen staal glas licht water vuur zon maan ster bloem boom vogel hond kat paard vis brood koffie bier wijn keuken reis hotel auto fiets school boek druk papier kunst muziek foto film spel sport club zorg leven kind familie mode schoen sieraad techniek data net recht bank geld nieuw oud goed snel klein groot noord zuid`),
    nordic: w(`hus hage skog berg fjord sjo by torg butik verk bygg tre sten stal glas lys vand ild sol mane stjerne blomst fugl hund kat hest fisk brod kaffe vin mat rejse hotel bil cykel skole bog tryk papir kunst musik foto film spil sport klub liv barn familie mode sko arbejde teknik data net ret bank ny gammel god lille stor nord syd ost vest`),
    pl: w(`dom ogrod las gora jezioro miasto rynek sklep warsztat drewno kamien stal szklo woda ogien slonce gwiazda kwiat drzewo ptak pies kot kon ryba chleb kawa piwo wino kuchnia hotel auto rower moto szkola druk papier sztuka muzyka foto film gra sport klub zdrowie dziecko rodzina moda but praca technika dane prawo bank nowy dobry szybki maly polska`),
    ru: w(`dom sad les gora ozero gorod rynok magazin master derevo kamen stal steklo svet voda ogon solnce luna zvezda ptica kot ryba hleb kofe pivo vino kuhnya tur hotel avto moto shkola kniga pechat bumaga muzyka foto kino igra sport klub zdorovie semya svadba moda rabota tehnika pravo bank novy dobry mir stroy remont mebel dveri okna`),
    jp: w(`yama kawa mori umi sora hana sakura tori neko inu uma sakana mizu hi tsuki hoshi yuki kaze ishi ki machi mura ie niwa mise ichiba kobo sushi ramen cha sake kome pan ryokan tabi kuruma gakko hon kami e oto shashin eiga asobi kenko inochi kodomo kazoku shigoto gijutsu ginko nihon tokyo osaka kyoto minami kita higashi nishi aoi akai shiro kuro`),
    id: w(`rumah taman hutan gunung danau kota desa pasar toko kerja kayu batu kaca cahaya air api bulan bintang bunga pohon burung kucing kuda ikan roti kopi teh dapur wisata hotel mobil motor sekolah buku kertas seni musik foto film main sehat hidup anak keluarga nikah baju sepatu usaha teknik data hukum bank baru besar bagus hijau merah biru putih jaya mandiri nusantara`),
    tr: w(`ev bahce orman dag deniz gol sehir koy pazar dukkan usta ahsap tas cam isik su ates gunes ay yildiz cicek agac kus kedi balik ekmek kahve cay mutfak gezi otel oto okul kitap kagit sanat muzik foto film oyun spor saglik hayat cocuk aile dugun moda teknik veri hukuk banka yeni buyuk guzel yesil mavi beyaz`),
    cs: w(`dum zahrada les hora jezero mesto trh obchod dilna drevo kamen ocel sklo svetlo voda ohen slunce hvezda kvet strom ptak pes kocka ryba chleb kava pivo vino kuchyne cesta hotel auto kolo skola kniha tisk papir hudba foto film hra sport klub zdravi zivot rodina svatba moda prace technika data pravo banka novy dobry maly zeleny modry`),
    hu: w(`haz kert erdo hegy varos piac bolt muhely fa acel uveg feny viz tuz nap hold csillag virag madar kutya macska hal kenyer kave bor konyha utazas hotel auto iskola konyv papir zene foto film jatek sport klub elet csalad divat munka adat jog bank uj nagy kis zold kek feher`),
    ro: w(`casa gradina padure munte lac oras sat piata magazin atelier lemn piatra sticla lumina apa foc soare luna stea floare copac pasare caine pisica peste paine cafea vin calatorie hotel auto scoala carte arta muzica foto film joc sport club sanatate viata familie nunta moda lucru tehnica drept banca nou mare bun verde alb`),
    fi: w(`talo koti piha metsa vuori jarvi kaupunki kyla tori kauppa paja puu kivi teras lasi valo vesi tuli aurinko kuu tahti kukka lintu koira kissa kala leipa kahvi keittio matka hotelli auto pyora koulu kirja paperi taide musiikki kuva peli urheilu seura terveys elama perhe muoti tyo tieto laki pankki uusi hyva pieni suuri sininen`),
    hr: w(`kuca vrt suma gora jezero grad selo trg radnja drvo kamen staklo svjetlo voda vatra sunce zvijezda cvijet ptica pas riba kruh kava pivo vino kuhinja put hotel auto skola knjiga papir glazba foto film igra sport klub zdravlje zivot obitelj moda posao tehnika pravo banka novi dobar mali zeleni plavi more otok`),
    el: w(`spiti kipos dasos vouno limni poli agora magazi xylo petra gyali fos nero fotia ilios asteri louloudi dentro psari psomi kafes krasi kouzina taxidi hotel auto sxoleio vivlio xarti techni mousiki foto paixnidi ygeia zoi paidi gamos moda ergasia nomos nea kalo mikro megalo thalassa nisi`),
    vi: w(`nha vuon rung nui ho pho lang cho hang go da thep kinh nuoc lua sao hoa cay chim meo banh tra ruou bep dulich hotel oto xe sach giay nhac phim game suckhoe gia cuoi thoitrang viec data luat bank moi lon tot xanh trang viet saigon hanoi danang`),
    hi: w(`ghar bagh jungle parvat nagar gaon bazaar dukan kala lakdi patthar prakash jal agni surya chand tara phool pakshi machli roti chai masala rasoi yatra hotel auto vidya kitab sangeet photo khel jeevan parivar shaadi seva kaam dhan naya bada shubh raj shree guru yoga bharat desi mumbai delhi`),
    ko: w(`jip san bada hosu dosi maeul sijang gage namu dol yuri bit mul bul haneul byeol kkot sae mulgogi ppang cha bap kimchi yeohaeng hotel cha hakgyo chaek jongi misul eumak sajin yeonghwa nolja geongang salang gajok il gisul eunhaeng hanguk seoul busan jeju hana mirae`),
    zh: w(`jia yuan lin shan hai hu cheng cun shi dian mu shi gang guang shui huo ri yue xing hua shu niao mao yu cha jiu chu lv che xue shu zhi yi yin ying you kang sheng fu hong lan bai jin long feng tian di zhong guo bei nan dong xi wang bao tong da xin mei hao`),
    ar: w(`bayt bustan jabal bahr madina souq dukan khashab hajar noor maa nar shams qamar najm ward shajar tayr samak khubz qahwa shai matbakh safar hotel madrasa kitab fann musiqa sura film riyada sihha hayat aila zawaj amal bank jadid kabir jamil akhdar dar nour salam oasis atlas sahara medina`),
    sw: w(`nyumba bustani msitu mlima bahari mji kijiji soko duka mbao jiwe nuru maji moto jua mwezi nyota ua mti ndege simba samaki mkate kahawa chai jiko safari hotel gari shule kitabu sanaa muziki picha mchezo afya maisha familia harusi kazi sheria benki mpya kubwa nzuri rafiki jambo umoja`)
  };

  // More vocabulary, merged into WORDS below.
  const MORE = {
    en: `able acorn active adventure agent amber anchor angel animal apple april arch archive arena armor arrow ash aspen atlas attic aurora autumn badge bamboo banner barn basket bay beacon beach bean beaver bee bell berry birch bishop blade blanket blaze block bloom board bolt bonus border bottle boulder bow box brave breeze brick brook brother brush bubble bucket buffalo bundle butter button cabin cable cactus camel camp candle candy canvas canyon captain caravan carbon cargo castle cedar chain chalk champion chapel charm chase cherry chess chief chimney circle circus citrus clever cliff clock clover coach coast cobalt coconut collective comet compass copper coral corner cosmic cotton country county cove crane crater creative creek crest cricket crown crystal cub curious curve daily daisy dance dawn deer delta desert diamond dolphin donkey dragon dream drift drum duck dust eagle early earth east echo eclipse edge elephant elm ember emerald empire engine epic equal evergreen everyday explorer fabric factory falcon family feather fern festival fiber fiddle finch flag flame fleet flint float flow fly focus folk forge fort fortune fountain fresh friend frog frost fusion future galaxy garage gate gem gentle giant ginger glacier globe goat grain granite grape gravity great grid grove guard guitar gull hammer hand handmade hanger harbor harmony harvest haven hawk hazel heart heritage hero hidden highland hill hive holiday honey hook horizon hunter icon idea impact indigo ink insight iris island ivory ivy jacket jade jasmine jazz jet journal journey jungle juniper keen kettle key kind kite knight koala label ladder lagoon lantern laser laurel lava lavender leader leather legacy legend lemon lens library lighthouse lily lime linen link little lobster lodge loft logic loop lotus lunar machine magic magnet magnolia mango maple marble marine mason matrix meadow mellow melody mercury merit method midnight mill mineral mint mirror mission mobile monkey monument moose morning mosaic motion muse nectar needle nest nimble noble nomad notebook nova oak oasis oat obsidian octopus olive onyx opal orange orbit orchard orchid origin otter outdoor owl oyster paddle palace palm panda panther parade park parrot pasture patch path patio peach peak pearl pebble pelican penguin pepper phoenix piano picnic pilot pine pioneer pixel planet plaza plum pocket poem polar pond poppy porch portal potter prairie prism project pulse pumpkin puzzle quail quality quartz quest quick quiet quilt rabbit radar rainbow ranch rapid raven rebel reef ribbon ridge ripple rivet robin robot rocket roots rose rover ruby rustic saddle safe saffron sage sail salmon salon sand sapphire savvy scarlet scout seal season secret seed serene shadow shark sheep shell shepherd shield shine sierra signal silent silk simple singer sister sketch sleep slate smile smoke snail social socks sonic south spark sparrow spice spider spiral spirit spring sprout square squirrel stable stage starfish station steam stellar stitch storm strong sugar summer summit sunrise sunset super surf swallow swan sweet swift syrup table talent tango tavern temple tempo tent theater thistle thread thunder tide timber tiny toast tomato torch tower trail train treasure tribe trout trumpet trust tulip tundra turtle twin umbrella union unity universe upper valley vanilla vault velvet venture vibe victory view village vintage violet violin vision vista vital vivid voice volcano voyage wagon walnut wander warm watch wave weather weaver whale wheel whisper widget willow window wing winter wise wonder woven yard yellow young zebra zen zenith zero zone`,
    de: `adler ahorn alpen anker apfel bach backstube baer band bauern besser beere biene birke blatt blitz boden boot bruecke brunnen burg dach donner ecke edel eiche eis engel erde esel eule fabrik falke farbe feder feld fels fenster ferien fest finden fluss frei freund frisch froh fuchs funk futter gasthof geschenk gold gruen handwerk herz himmel hirsch hof honig huette hut imker insel kaese kamin karte kerze kirsche klang klee koffer kraft krone kueche kugel lampe leder lichtung linde loewe luftig markise maus mitte moor morgen muehle nacht natur nebel nuss ofen pilz platz quelle rabe raum regen ring rose sand schatz schiff schloss schwan segel seife silber sommer spiegel stark strand strasse stube sturm tal tanz tasche taube teich tier tisch traum treppe turm ufer wagen wand weide wein welt werkstatt wiese winter wolke wunder zebra zeit zelt ziegel zimmer zucker`,
    fr: `abeille aigle ami ange anneau automne avenir balade ballon banane barque bateau belle berger biche blanc bonheur bougie bouquet branche brise bulle cabane cadeau canard carte cascade cerise champ chance chanson chapeau charme chateau chemin chene chocolat ciel citron clef cloche coeur colline confiance copain coquille corail couleur courant croissant cygne danse dauphin desert detente douceur eclair ecureuil ete etang evasion fabrique facile falaise ferme fete feuille ficelle fraise frere fromage galerie gourmand grange hibou hiver horizon idee ile jardinier jouet lampe lapin lavande liberte lien lin loup lumineux marin marron matin menthe merle miel moulin mouton nature neige nid noisette nuage nuit olive orage ours palmier panier parfum passion patio perle phare pigeon pin plage plume pluie poire pomme pont porte poule prairie printemps quartier racine raisin renard reve riviere rose route ruche sable sapin sel serein table tapis terre theatre toile toit tour tresor tulipe vague vallee vent verger vigne vitrail voile zeste`,
    es: `abeja abuela aceite aguila aire alegria alma amanecer amigo ancla andino angel anillo arena arroyo arroz aurora ballena barco barrio bello bodega bonito botella brisa buho burro caballo cabana cactus calle camino campana cancion candela carta castillo cereza cielo cigarra cima ciruela clavel cobre cocina coco colibri colina color concha conejo corazon cordero corona costa cristal cuento delfin desierto diamante dulce encanto espejo espiga esquina fabrica faro feliz feria fiesta fresa fruta fuente gallo gato girasol globo gota granja hielo hierro higo hoja hogar horno huerta huevo idea iglesia invierno isla jabon ladrillo lana lapiz lavanda leche leon libre limon linda lluvia lobo loma maiz manana mango manzana mariposa mesa miel mina molino naranja nido nieve noche nube nuez oliva ola oro oso oveja palma paloma papaya pera perla pimienta pino piedra pluma plaza puente puerta puerto queso raiz rama rana raton rayo reina reloj rincon rio roble roca romero ropa rosa rueda sabor salsa sandia selva semilla sendero silla sirena sombra sueno taza tejado tesoro tierra tigre tomate toro torre tortuga trigo trueno uva valle vela venado ventana verano viento volcan zorro`,
    pt: `abelha abacaxi aguia alegria alma amigo ancora anel areia arroz aurora azeite baia baleia banana barco bela boa bola borboleta brisa cabana caju caminho canto carta castelo cereja ceu chave chuva cobre coelho colina concha copa coral coracao coruja costa cravo cristal doce encanto espelho estacao estrada fabrica farol fazenda feira feliz festa figo folha fonte fruta fumo galo garrafa girassol golfinho horta ideia ilha inverno janela lagoa laranja leao leite lenha limao linda lobo lua mala manga manha mel mesa milho moinho montanha morango neve ninho noite nuvem oliva onda ouro ovelha palmeira panela papagaio pato pena pera perola pinheiro pimenta ponte porta porto praca prata primavera queijo raio raiz ramo raposa rede rei relva rio roda rocha rosa sabor sal salsa semente sereia serra sino sonho sorriso tartaruga telhado terra tesouro tigre tomate torre trigo trovao urso uva vale vela vento verao vila violao`,
    it: `abete acero agnello alba albergo allegro amico ancora anello angelo ape aquila arancia arco argento aria aurora autunno barca basilico bella biscotto borgo bottone brezza calma campana campo canto capra carta cascina castello cavallo cielo ciliegia cima collina colore conchiglia coniglio corallo corona cuore delfino diamante dolce dono estate fabbrica faro farfalla fata felice festa fico fieno filo fiume foglia fontana formica fortuna fragola freccia frutta fungo gallo gelato gemma ghiaccio ginestra giorno girasole grano grotta gufo inverno isola lampada lana latte lavanda leone libero limone luna lupo mandorla mattone mela melone miele montagna mulino musica nebbia neve nido noce notte nuvola oca oliva ombra onda oro orso orto papavero pasta pecora penna pera perla pesca pianta piazza piuma ponte porta porto prato primavera quercia radice ramo rana riso riva rocca rondine rosa ruota sabbia sale sapone sapore sasso seme sentiero seta sirena sogno sorgente stagno strada tartufo tavola tazza terra tetto tigre torre trattoria trifoglio tulipano tuono uva valle vela vento vetrina vigna villa viola volpe zaino zucca`,
    nl: `aarde adelaar anker appel avond bakfiets banaan beek beer berk bes bij blad blauw boerderij boot bord brug bruin citroen dak dal deur dier draak droom duif duin eend eik eiland engel ezel fabriek feest fruit gans geel geluk geit goud gras groen haas haven hart hek hemel herfst hert heuvel hoek hof honing hut ijs ijzer jas kaars kaas kamer kanaal kantoor kers kip klok klaver klei kleur koe koning korf kraan kroon kruid lamp lente leeuw lijn linde maaltijd melk merel molen morgen mos muis muur nacht nest noot oever oma ontwerp oven paard palm park pauw peer peper plein plank plant ploeg poort raaf raam regen reiger ring rivier roos rots schaap schat schelp schip slak sleutel sneeuw spiegel steiger stoel storm straat strand suiker tafel tak tas tent tijger toren touw trap tulp uil veer veld venster vlag vlinder vos vriend wagen wandeling warm weide wereld wiel wind winter wolk zand zee zeil zilver zomer zwaan`,
    nordic: `alf and ask bakke bal bark bi birk bjorn bla blad bok bolge bro bronse brun bue dag dal dans dor drage drom due eik elg elv eng eple fager farge fest fjell flamme flod fonn fos frisk frost frukt garn gave glede gran gras gren gront guld gull hav havn heim hest himmel hjerte hjort honning horn hval hytte is jord jul kaffe kaste kilde klang klippe klokke koie korn krone krydder kyst lam lampe land lin lov lund lykke lyng made maane malt melk mork mus myr natt nord ost panda perle pil plante port ravn regn rein rev ring rog rose rot saga salt sand seil sild silke sken skib skjold sko smed smor sne solv sommer spir spor sten sti strand strom svale svan tag tand tang tarn tid tinde tommer torden trost troll tun ulv ur var varme vei venn vidde viking vind vinge vinter`,
    pl: `aleja baba bajka balon baran barwa bazar bez biuro bocian brama brat brzeg brzoza buk burza cegla chata chmura cukier cytryna czas dab delfin deser deszcz dolina droga dywan dzik fabryka fala farba farma figa gaj garaz gniazdo grota grzyb gruszka gwiazdy hala herbata iskra jablko jagoda jas jaskolka jelen jesien kaktus kamyk karta kasza kawka klon klucz kobra kogut kolor korona koza krzew krolik ksiezyc kula lampa lato lawa lew lipa lis lisc malina marchew mazur meble mewa miod mlyn morze most motyl mysz niebo noc nos nuta obraz ocean okno orzech orzel osa owca owoc pan panda para park perla pilka piorko plaza plot pole polana potok pszczola rak ranek rosa rzeka sarna ser serce skarb skala slon smak smok snieg sosna sowa step stol sukces swit tecza teatr trawa truskawka ulica wagon wiatr wiosna wilk wioska wisnia wieza wulkan wyspa zagroda zamek zebra ziarno ziemia zima zloto zubr`,
    ru: `aist almaz amur aprel arbuz bal baltika baraban bazar bereza beton biblioteka bober bochka buket burya vagon vasilek vesna veter vilka vishnya volk volna vostok gnezdo golub grib grom grusha delfin desert doroga druzhba dub dynya dym evrazia ezh zabor zakat zamok zapad zarya zebra zemlya zerno zima zmey zoloto zont igrushka iskra iva kaktus kanat karta kedr kirpich kit klen klyuch kovcheg kovrik kolos koltso komfort konfeta korabl korona kosmos kraska krepost kristall krylo kub lampa lastochka lebed leto lev limon lipa lisa list lodka losos luch lug mak malina mayak med melnica metall more moroz most moloko nebo neva niva noch oblako oblast ogorod okean olen orel oreh osen ostrov pavlin park parus pero pesok plamya pole potok priroda pchela raduga reka roza roscha rosa rubin ruchey sakura samolet sapfir severny sirius skala skazka sneg sova sosna sputnik step strela talant taiga teplo teremok tigr topol trava tuman uyut ural fakel fialka fonar hlopok hram cvetok chayka chas sharik shokolad yabloko yagoda yakor yantar`,
    jp: `aki akari ame ami asa asahi asobu awa bento budo buta chika chikara chocho daichi daiku dango denki donguri ebi eki fuji fukuro fune furusato futaba genki gohan gin hachi haiku hako hanabi hanako haru hashi hato hibari hikari hikaru himawari hinode hiroba hitotsu honoo hotaru ichigo ichi ikari ikebana inaka iro irodori itadaki izumi kabuki kaeru kagayaki kai kaki kakera kame kamome kaori kasa katana kazaguruma kibo kiku kimono kinoko kiri kirin kitsune kobune kodama koi kokoro koma komorebi kosmos koto kotori kujira kuma kumo kurashi kuri kurumi maru matcha matsu matsuri megumi mikan mikazuki mimi minato minori mirai miso mizuumi mochi momiji momo mugi nagisa nami nana natsu nedoko niji nikko ninja nori nukumori ocha odori ohana okashi omoi omusubi onigiri origami oyatsu raku ran renge ringo sakaba sango sasa sato semi shiawase shika shima shinju shio shizuku soba sora suika suisen sumi suzu suzume taiyo taka takara take taiko tane tanpopo tatami tokei tomato tombo tomo tonbo tsubaki tsubasa tsubame tsuru tsuzumi uchi ume usagi utau uzura waka wakaba washi yado yasai yume yuri yuzu zen`,
    id: `alam alun ambar anggrek angin angsa apel awan ayam bakso bambu batik beras berkah biji bintara biru bola buah bukit cabai cakra canting cemara cendana cerah cinta citra delima dewa dunia elang emas embun gajah galeri garam garuda gula hati harum hujan indah indo intan jagung jahe jalan jati jeruk kapal kawan kebun kelapa kenanga kilat kota kupu lampu langit laut lebah lembah lentera lestari lontar lumba macan maju makmur mangga mawar melati mentari merak merpati merpati mitra mutiara nada nasi negeri nelayan nenas nirwana ombak padi pagi pala pandan pantai pasir pelangi perahu perak permata pesona petir pisang pohon prima pusaka putra rasa rempah rimba rusa sagu sakura salju samudra sari sawah sawit sejahtera selamat semangat semut senja senyum serasi setia sinar sirih subur sukses sungai surya tani teratai terang timur tirta topeng tugu udara ulin utama wangi warung wayang wijaya`,
    tr: `adim akasya aktif alem altin anka ari armut aslan asma atlas avlu ayna ayva badem bal balon bambu barak bereket beton bilgi bina bora boya bulut ceviz ceylan cennet cinar cizgi corba dal damla defne demir destan dost dunya dut duvar efe ekin elma emek ezgi fener ferah fidan findik firin gemi gol gonca gul gumus gunes hali hancer hazine huzur ihlamur incir inci ipek irmak iz kale kalem kapi kaplan kar kartal kavak kaya kaynak kervan kilim kiraz kopru kum kurt kule lale lamba leylek limon marti masa masal meltem menekse mercan merkez mese meydan misir mor nar nehir nil nokta ocak oda okyanus ova papatya park patika pinar portakal poyraz pusula ruzgar saat safran sahil salkim saray sari sedef sehir sema serin sevgi seker simit sofra sonbahar su sultan tahta tarcin tarla tavsan tepe terazi tilki toprak turna umut uzum vadi vaha yaprak yakut yalin yaz yelken yol zambak zeytin zirve`,
    cs: `anglie babicka balon banan barva beran bila blesk boruvka bouda brana briza brouk bubak buk cerven cesnek chalupa chata cihla citron cukr delfin dest dilo divoka drak dub duha dvur fialka granat had hnizdo holub hora houba hrad hrib hruska hvozd jablko jahoda jaro jasan javor jelen jezek jih kaktus kapka karta kaskada klic klobouk kolo kolac komin koruna kos koza kralik krasa krb kremen kridla kus laska lavice led lev leto lipa lisak liska list louka luk malina marina med medved mesic mlyn more most motyl mraz mrkev myska nebe noc obloha obraz ocean okno orech orel ostrov ovce palma park pero perla pivovar plamen pole potok pramen radost ranc reka ruze sklenice sever skala skrin slon slunecnice smrk snih sokol sova srdce srna stan strecha strom svet svice tygr udoli ulice vcela vlk vlna vez vitr vesnice vrana zahradnik zamek zebra zima zlato zvon`,
    hu: `akac alma arany arpa aszu balna banan barack barlang bagoly bokor bolha boroka buborek buza citrom cseresznye csepp cserep csiga csigahaz csoda csonak delfin dio domb dongo eper ezust fecske fenyo forras fodor futar fustos galamb gomb gomba gyongy gyumolcs haboru hajo harang harmat hattyu hinta hod homok ho ibolya irany jeg kagylo kakas kalap kapu kastely kavics kecske kemence kereszt kert kifli kocka korona korte krumpli kulcs kut lampa lanc lanya leany levendula level liget liliom lo malna malom meggy mez mezo moha mokus narancs nyar nyul oroszlan osz oz ozike palota park part patak pillango pipacs piros pont puszta retes ret reteg rigo roka rozsa sark sarga sas selyem siker so suti szarvas szel szikla sziget sziv szolo tavasz teli tenger teve tigris to tolgy torony udvar ut varazs vihar villam volgy zebra zene zsalya`,
    ro: `albina aripa arta aur aurora balena banana barca bel brad briza bucurie bujor bufnita cal camp caprioara caramida cascada castel cer cerb ciocolata cires coasta colina comoara copil coroana corn cort crin culoare dans deal delfin desert drag drum dulce fabrica fag fantana far fericire fluture foc frag frunza frumos furnica gheata ghiocel gradinar grau gura iarna iaz iepure inima insula izvor lalea lampa lan lavanda leu lebada lemn liber lup mac mare margele masa mesteacan miere miez moara munte nisip noapte nor nuc oaie ocean olar om padurar palat palma par parc pana pelin perla pestera piper plai ploaie plop pod poiana poveste prieten primavara prun rasarit rai rama ramura randunica rau roata roua roz sare sat scoica seara soim sol spic stejar strugure suflet taina tei tigru toamna turn urs val vale vant vara vatra veverita vis vita vulpe zana zapada zebra zi`,
    fi: `aalto aamu aarre aho aitta ankka appelsiini aura harmaa harju haukka helmi hiekka hopea huvila ilma ilo ilves jaa janis joki jousi juuri kaari kajo kallio kanto karhu karpalo kaste kello kenka keto kevat kide kieli kirsikka kivi koivu koski kotka kulta kunnas kuusi kynttila lahde lahti laiva lampo lakka lammas lehti lehto leijona leivos lintunen lumi luoto maa maisema mansikka manty marja mato meri mesi metso mokki multa mustikka mylly naava neula niemi niitty nuotio nuoli nurmi oksa omena onni orava orvokki paiva palmu parvi peura pihlaja pilvi poro puro pyry ranta rauha rauta reppu retki revontuli ruoho ruusu saari sade salama salmi satama satu savu seita sieni silta sointu suklaa sula suo suola susi sydan syksy taika taival taimi talvi tammi tarina tie tiira tiikeri torni touko tunturi tuoli tuomi tuuli ulappa unelma usva utu vaahtera valli varis varpu vene vihrea viima viljo virta voima vuokko`,
    hr: `bajka bambus barka bijela biser borba bor breza brod brusnica bura bukva cempres cvrcak dabar dan delfin divan drago dub duga dvor galeb gnijezdo gljiva golub grana grom grozd hrast iskra jabuka jagoda jaje javor jelen jesen jutro kaktus kamp kap karta kesten klas kljuc koliba kolo konoba koral kos krila kruna kruska krug kula kupina lan lavanda lav leptir list livada ljeto ljubav lopta luk luka lumin magla malina maslina med medvjed mjesec mlin most mrav mreza nebo noc obala oblak ocean oraz orah oro otoci ovca palma pahulja pero pijesak plamen plaza pogled polje potok proljece prozor ptice puz raj rakija rijeka rosa ruza sat selce sir sjena sjever skoljka slon smokva snijeg sokol sol sova srce srna stijena stol strijela sunca suncokret svila tigar toranj trava tvrdava ulje val vjetar vila vinograd visnja vrabac vrata vuk zebra zlato zmaj zora zvono`,
    el: `aetos agapi agrotis aigaio alati alepou ammos anemos anoixi anthi arkouda armonia asimi astro avgi avli delfini diamanti drakos dromos elia elpida estia exohi fengari fili flisvos fotia fraoula galaxias galini gefyra gefsi glaros glyko hara helidoni helios heri iris iremia kali kalokairi karavi kardia kastro kerasi kima kipouros kleidi kochyli korali koritsi kremidi krini krystallo kyklos kyma lefki lemoni leontari limani lithos lofos louki lykos mandarino margarita melissa meli mesogeios milo mousa myrto nerantzi nyxta nymfi oneiro orizontas ouranos palati paralia pagos parko pefko peristeri petalo pigi plateia platanos portokali potami psifida riga rodi roloi selini sofia spilia stafyli strofi syka synnefo taverna thavma theatro thymari triantafyllo tigri trapezi vasiliko vathi vounisio vroxi xenia ximeroma zaxari zestasi zoi zografos`,
    vi: `anh ao baobinh bien bo bong bup buoi cam canh cao cau cay chau chanh chieu chuoi co com cuc dao dat den dep dieu doi dong dua duong gao gam gia gio giong gom hai hanh hat hien hieu hoang hong hue huong huyen khanh khe khoi kim lam lan lang lanh linh loc long lotus lua luc luu mai man mang mat may mia minh mit mo moc mua my nam nang nau ngan ngoc ngon nguyen nhan nhat nhi nho oi phat phong phu phuc phuong quang que quoc quy quynh rong ruong sam sen sinh son song suong suoi tam tan tao thai than thanh thao thien thinh tho thong thu thuan thuy tien tin tinh toan tre tri trong truc truong trung tuan tung tuoi uyen van vang vinh vuong vu xuan yen`,
    hi: `aam aaina aakash aangan akshar amber amrit anand anar angoor anmol asha ashok baadal bagicha bandhan barish basant bel bhavan bindu chameli chandan chandni chashma chirag darpan deepak dharti dil dost ganga gaurav gulab gulmohar gyan haldi hans haveli heera himalaya imli indra jaadu jyoti kabir kalam kamal kesar kheti khushi kiran koyal lahar lotus madhu mahal mandir mangal manzil mayur megh meetha mitra moti mor nadi narangi neel neem nirmal pahad palash panchi patang pavan prem pyaar raag raja rang rangoli rani ratan ritu roshni saathi sagar sahara saral satya savera shakti shanti sitar sona sundar surbhi sutra swad swarna taal tarang titli tulsi udaan ujala umang usha utsav vaani vanam varsha veer vijay vishal yug zameen`,
    ko: `achim agi aram areum baduk baesaek balam banjjak baram barda bam bawi beoseot bom bommul borum byeolbit chamsae chingu cheongdam chodang chorok daebak dahong dalbit dallae damui dari deulpan dongbaek dongmul eoreum eunha gaeul gamja garam geurim gido giwa gomdori gongbang goyang gureum gyeoul gyul haebaragi haemil haengbok hanbok hanok haru hwangto ieum iseul jangmi jebi jindallae jogak kaeguri kong kum maeum makgeolli maru mandu mireu miso modu mogwa mokryeon mujigae munbang naebi nabi nakta namul narae nara neul nuri nunsong olive onggi oreum podo pado pulip pungseon saebyeok saja sanho sarang seolleim sodam sol somang sonyeon soop sori sotdae ssal sup taeyang talbit tokki ttalgi ulim umji uri yeondu yeoyu yeowoo yoon yuja yunseul`,
    zh: `an ao ba bai ban bao bing bo cai can cao cha chang chao chen cheng chi chuan chun ci dai dan dao deng ding dou du duo en fan fang fei fen feng fu gan gao ge gong gu guan gui guo han hang he hei heng hong hou huan huang hui ji jian jiang jiao jie jing ju kai kang ke kuai lan lang lao le lei li lian liang lin ling liu lu luo ma man mao mei meng mi miao min ming mo mu na nan ni nian ning nong pan pei peng pin ping pu qi qian qiang qiao qin qing qiu qu quan ran ren ri rong ru rui san sen sha shan shang shao she shen shou shuang shun si song su sui sun tai tan tang tao teng tian tie ting tong tu wan wei wen wo wu xi xia xian xiang xiao xie xing xiu xu xuan ya yan yang yao ye yi ying yong yu yuan yun ze zeng zhan zhang zhao zhen zheng zhi zhou zhu zhuang zi zong zuo`,
    ar: `abeer afaq ajwaa akhbar alam amani amira andalus aqsa arabi areen arz ashjar asil aseel aswaq atfal awtad ayn azhar badr balad baraka barq basma bayan bilad burj dalil dawa dhahab diwan dunya durra fahd fajr falak farah faris fikra firdaws furat ghazal ghaym ghurub habib hadiqa hadara hilal hikma hiwar hurr ibda ibtikar imtiyaz injaz iqra ishraq itqan jawhara jannah jawad jazeera jisr jood kanz karam karim khalij khayr khayma khuzama kunooz layl lulu majd malak manar manara maqha marhaba marjan markaz masar mawj maydan misk mizan muhit mumtaz nada nahr nakhla nakheel naseem nawras nihal nujum qalam qalb qasr qimma rabie raha rayan reem rimal risala riyada ruya sabah safa safwa sahil sama sanabil saqr shabab shams sharq shifa sidra siraj sultan taj tamr tariq tijara turath ufuq ward waha wasat yasmin zahra zaytoun zuhur`,
    sw: `amani anga asali asubuhi baba bahati baraka barabara baridi bibi bora buibui bunge chakula chama cheza chui chungwa daima dada daraja dawa dhahabu duma dunia embe fahari fedha fisi furaha ganda gazeti habari haki hazina hekima heri hewa imara jamii jani jina jogoo joto juu kaka kanga karanga karibu kasa kaskazini kasri kesho kichwa kidogo kifaru kikapu kikombe kilele kilimo kipepeo kisiwa kiti kitovu kondoo korosho kusini kuku kweli lango lulu maarifa magharibi mama mamba manjano mashariki matunda mavuno mbegu mbili mbuni mbuyu mbuzi mchanga mchele mfalme mkulima mlango moja moyo mpira mshale msafiri mto mtoto mvua mwanga mwalimu nanasi nane nanga nazi ndizi ndoto ngoma nguvu njia njema nyanya nyati nyuki nyumbani pamba pamoja pembe penda pwani rangi salama samaki saba shamba shaba sokwe sukari sungura swala tausi tembo tisa tumaini twiga ubao ubunifu ufunguo uhuru ukuta ulimwengu upendo upepo urafiki ushindi uzuri vazi wimbo zawadi ziwa`
  };
  // Languages the first version did not have.
  Object.assign(WORDS, {
    et: w(`maja aed mets magi jarv linn kula turg pood tootuba puit kivi teras klaas valgus vesi tuli paike kuu taht lill puu lind koer kass hobune kala leib kohv tee vein kook reis hotell auto ratas kool raamat paber kunst muusika foto film mang sport klubi tervis elu pere pulm mood too tehnika andmed oigus pank uus hea vaike suur roheline sinine meri saar tuul lumi talv suvi kevad sugis rand tamm kask mand karu hunt rebane janes kuld hobe torn sild varav laev allikas meri mesi moon roos sadam talu veski`),
    lv: w(`maja darzs mezs kalns ezers pilseta ciems tirgus veikals darbnica koks akmens terauds stikls gaisma udens uguns saule meness zvaigzne puke putns suns kakis zirgs zivs maize kafija teja vins virtuve celojums auto velo skola gramata papirs maksla muzika foto filma spele sports klubs veseliba dzive gimene kazas mode darbs tehnika dati banka jauns labs mazs liels zals zils jura sala vejs sniegs ziema vasara pavasaris rudens krasts ozols berzs priede lacis vilks lapsa zelts sudrabs tornis tilts kugis avots medus roze osta dzirnavas dzintars laime sapnis ritms`),
    lt: w(`namas sodas miskas kalnas ezeras miestas kaimas turgus dirbtuve medis akmuo plienas stiklas sviesa vanduo ugnis saule menulis zvaigzde gele paukstis suo kate arklys zuvis duona kava arbata vynas virtuve kelione auto dviratis mokykla knyga popierius menas muzika foto filmas zaidimas sportas klubas sveikata gyvenimas seima vestuves mada darbas technika teise bankas naujas geras mazas didelis zalias melynas jura sala vejas sniegas ziema vasara pavasaris ruduo krantas azuolas berzas pusis lokys vilkas lape auksas sidabras bokstas tiltas laivas saltinis medus roze uostas malunas gintaras laime svajone ritmas`),
    is: w(`hus gardur skogur fjall vatn borg baer markadur bud verk vidur steinn stal gler ljos eldur sol tungl stjarna blom tre fugl hundur kottur hestur fiskur braud kaffi te vin eldhus ferd hotel bill hjol skoli bok pappir list mynd leikur klubbur heilsa lif fjolskylda tiska vinna taekni gogn log banki nyr godur litill stor graenn blar haf eyja vindur snjor vetur sumar vor haust strond foss jokull hver hraun lundi hvalur refur gull silfur turn bru skip lind rosa hofn dalur nordur`),
    ca: w(`casa jardi bosc muntanya llac ciutat poble mercat botiga taller fusta pedra vidre llum aigua foc sol lluna estrella flor arbre ocell gos gat cavall peix pa cafe vi cuina viatge hotel cotxe bici escola llibre paper art musica foto cinema joc esport club salut vida familia moda sabata joia feina tecnica banc nou gran bo verd vermell blau blanc negre nord sud mar platja illa vent neu hivern estiu tardor roure pi ametlla oliva mel formiga guineu llop drac torre pont porta barca font rosa port masia raim castell somni cel nuvol serra vall riu`),
    eu: w(`etxe lorategi baso mendi aintzira hiri herri azoka denda lantegi egur harri beira argi ur su eguzki ilargi izar lore zuhaitz txori txakur katu zaldi arrain ogi kafe ardo sukalde bidaia hotel auto bizikleta eskola liburu paper arte musika argazki zinema joko kirol klub osasun bizi familia moda lan teknika banku berri handi ona berde gorri urdin zuri beltz ipar hego itsaso hondartza uharte haize elur negu uda udazken haritz pago sagar ezti erle otso azeri dragoi dorre zubi ate itsasontzi iturri arrosa portu baserri mahats gaztelu amets zeru hodei haran ibai`)
  });
  for (const k in MORE) WORDS[k] = [...new Set([...WORDS[k], ...w(MORE[k])])];

  // Everyday English dictionary. Add words here, separated by spaces.
  const DICTIONARY = w(`
    accept access account ace achieve action add address admire admit adopt advance advice affair afford
    afternoon again age agenda agree aid aim alarm album alert alien align alive alley allow ally almond alpha
    alter always amaze ambition ample amuse analyst ancient angle ankle announce annual answer antique antler
    anvil anyone apex apparel appeal apply appoint apricot apron aqua arcade archer area argue arise arm army
    aroma around arrange arrival artist ashore aside ask aspect asset assist athlete attach attempt attend
    attract audience audit aunt author avenue avocado avoid awake award aware awesome axis axle bachelor back
    bacon bag bake baker bakery balance balcony ballet balloon ballot banana bandit banjo bargain bark barrel
    base baseball basic basil basin bat batch battery battle bazaar bead beam beard beast beat become bed
    bedroom beef begin behave behind belief belong below belt bench benefit beside beta better beyond bible
    bicycle bid billion bingo biscuit bistro bite blackberry blackbird blacksmith blank blast blend bless
    blink bliss blonde blossom blueberry bluebird blueprint bluff boil bold bone bonfire bookcase bookshop
    boost boot booth born borrow boss botany bounce bouquet boutique bowl boxer bracelet brain brake branch
    brand brass bravo break breakfast breath breed brew brewery bride brief brigade bring broad broccoli
    broker bronze broom broth brown browse bubbly buck bud buddy budget buffet bug builder bulb bull bulldog
    bumble bump bunch bungalow bunny burger burn burst bus bush business busy butcher butler buttercup buy
    buyer buzz cabbage cabinet cadet cafe cage calendar calm camera campaign campfire campus canal cannon
    canoe canteen canter cap capable cape caper capsule caption capture caramel card cardinal career careful
    caribou carnival carol carousel carpenter carpet carriage carrot carry cart carton carve cascade cashew
    cashmere cast casual catalog catch catering cattle cauliflower cause cave ceiling celebrate celery cell
    cellar cello cement census center century ceramic cereal ceremony certain chair chalet challenge chamber
    chameleon champagne chance change channel chaos chapter character charcoal charge chariot charity chart
    charter chat cheap check cheddar cheer cheese cheetah chef chemist chest chestnut chew chic chicken child
    chili chill chime chimp china chip chisel chocolate choice choir choose chorus chrome chunky cider cigar
    cinder cinema cinnamon cipher circuit citizen civic claim clam clap clarity class classroom claw clay
    cleaner clerk click client climate climb clinic clip cloak close closet cloth clothes clown cluster coal
    coastal coat cobbler cobra cockpit cocktail cocoa codex coin cold collar collect college colony colt
    column combo come comedy comfort comic command common community commuter compact company compare compete
    compile complete compose computer concept concert concrete condor conduct cone confident connect conquer
    console constant construct consult contact contest continent contract control convert convoy cook cookie
    cool copy cord core cork corn corporate correct corridor cosy cottage cougar count counter couple courage
    course court courtyard cousin cover cow cowboy coyote crab cracker cradle craftsman cranberry crash crate
    crayon crazy cream create creature credit crew crisp critic crocodile crop cross crossroad crow crowd
    cruise crumb crunch crust cube cucumber cuddle culture cup cupboard cupcake curator cure curl currency
    current curry curtain cushion custard custom customer cut cute cycle cyclone cylinder dairy dale damp
    dancer danger dapper dare dark darling dart dash date daughter daylight dazzle deal dean dear debate debut
    decade decide deck decor decorate dedicate deed defend define degree delicate delicious delight deliver
    demand denim dentist depart depot depth derby describe deserve desire desk dessert destiny detail detect
    develop device dial dialogue diary dice diesel diet differ dig digger dill dime dine diner dinner dinosaur
    diploma direct dirt disco discover dish display distance distant ditch dive diver divide dock doll dollar
    domain dome domino donate donut doodle dose dot double dough dove down dozen draft drag drama draw drawer
    dress dressage drill drink drip drive driver droid drop drummer dry duchess duet duke dune duo duplex
    durable duty dwell dynamic dynamo eager earn earring easel eastern eat eclectic ecology economy eden
    editor educate egg eight elastic elbow elder elect electron elegant element elevate eleven elf elite elk
    embark embassy embrace emotion employ empty enable enchant encore end endless endure engage engrave enjoy
    enough enter entire entrance entry envelope environment envy episode equator equip era errand escape essay
    essence estuary eternal ethic even evening ever evident evolve exact example excel exchange excite
    exclusive executive exercise exhibit exile exist exit exotic expand expect expert explain explore export
    express extra eye fable face fact fade fair fairy faith fall fame famous fan fancy fantasy farmer
    farmhouse father favor fawn feast feature federal feed feel fellow fence ferry fetch fever few fiction
    fierce fiesta fifty fig fight figure file fill filter final find finder fine finger finish firefly
    fireplace firm fisher fisherman fist fit fitness five fixture fjord flair flamingo flannel flap flare
    flash flask flat flavor flax flea flight flip flock flood floral florist flour flute foam foil fold follow
    fond foot football footprint force forecast forever forget fork form formal format formula forward fossil
    foundation founder foundry four foxglove fragment frame frank freckle freedom freeze freight frequency
    frequent fresco friday fridge friendly fringe fritter front frontier frozen fruit fudge fuel full fun
    function funky funny fur furnace furniture fuse fuzzy gadget gala gallant gallery gallon gallop gamer
    gander gang garlic garment garnet gas gather gauge gazelle gazette gear gecko general generate generous
    genius genre geometry get ghost gifted giggle giraffe give glad glade glance glare glaze gleam glide
    glimpse glitter glory glove glow glue gnome go goal goblin goggle golf gondola gong goose gopher gorge
    gorilla gospel gourmet govern gown grab grace grade graduate graffiti gram grammar granary grandma grandpa
    granny grant graph graphic grass grateful grater gravel gravy gray graze greatest greek greenhouse greet
    griffin grill grin grind grip grit grocery groom groove ground grow growth guarantee guess guest guild
    guitarist gulf gumbo gust gym gypsum habit hackney half halo ham hamlet hammock hamster handbag handle
    handy hang happen harbour hard hardware hare harness harp harvester hasten hatch hatter haul haunted hay
    haystack head headland headline heal hear hearth heat heather heaven heavy hedge hedgehog height
    helicopter helium helmet help hen herald herb herd here hermit heron hexagon hide hike hiker hiking hinge
    hint hippo hire history hobby hockey hold hollow holly hollywood holy homestead honest hood hoof hoop hope
    hornet hospital host hot hotdog hound hour household hover huddle hug human humble hummingbird humor
    hundred hungry hurdle hurricane husky hut hybrid hydrant hydrogen ice iceberg icicle icing ideal identity
    idol igloo ignite iguana imagine immense import impress improve inbox inch include income increase index
    indoor industry infant infinite inform ingot inn inner innovate input inquire insect inside inspire
    instant institute instrument insure interest interior internet invent invite issue item itinerary jaguar
    jam jar jaw jeans jeep jelly jersey jester jigsaw jingle jockey jog join joke jolly jotter joy jubilee
    judge judo juggle juice juicy jukebox jumble jumbo jump jumper junction junior junk jupiter jury just
    justice kale kangaroo karate karma kayak keep keeper kennel kernel ketchup keyboard keystone kick kidney
    kiln kilt kimono kindle kindred kingdom kingfisher kiosk kiss kit kitten kiwi knee knit knob knock knot
    know knowledge kudos labor lace lad ladle lady ladybug lamb lamp lance landing landmark landscape lane
    language lap laptop larch large lark lasso last latch late lather latitude latte laugh launch laundry lawn
    lawyer layer lazy lead leaflet league lean leap learning leash lecture ledge leek left leg legal leisure
    lemonade lentil leopard lesson lettuce level lever liberty license lift lilac limb limestone limit line
    linear lineup lip liquid list listen literary live lively lizard llama load loaf loan lobby lock locker
    locket locomotive log lollipop lone long longhorn look lookout loose lord lost lounge love lovely lover
    low loyal lullaby lumber lunch lung lure lush luxury lynx lyric macaroni magazine magma magnify magpie
    mahogany maid mail mailbox main major maker mallard mallet mammoth manage mane manor mansion mantle manual
    many marathon march mare margin marigold mariner mark marker marmalade marsh marshmallow martial marvel
    mascot mask massage massive mast master match mate material math matter mature maverick maximum mayor maze
    meal mean measure meat mechanic medal mediate medicine medium meerkat meet member memo memory mention
    mentor menu merchant mermaid merry mesa mesh message messenger meteor meter metric microwave middle mighty
    migrate mild mile milestone milk milkshake miller million mimic mine miner mingle mini minimal minister
    mink minnow minor minute miracle mirage mist mistletoe mitten mix mixer moat mocha model modest module
    mole moment monarch monday monitor monsoon monster month mood moonlight moor mop moral more moss motel
    moth mother motive motto mound mount mountaineer mouse mouth move movie muffin mug mule multiple mural
    muscle museum mushroom musical mustang mustard mutual myriad mystery mystic myth nacho nail name napkin
    narrow nation native natural nature nautical navigate navy near neat neck necklace nectarine neighbor neon
    nephew neptune nerve network neutral never news newt next nice nickel night nightingale nine ninja nitro
    noise none noodle noon normal northern northstar nose note notice novel nugget number nurse nursery nut
    nutmeg nutrition nylon nymph oar oath oatmeal object observe obtain ocelot october odyssey offer officer
    often oil okay olympic omega onion online onward opera operate opinion option oracle oregano organ organic
    origami original ornament osprey ostrich other ounce outback outdoors outfit outlaw outlet outline outpost
    outside oval oven over overall own owner ox oxygen pack package pact pad paddock pageant pager pail
    painter pair pajama pal palette pan pancake panel panic pantry papaya paprika parachute paradise parcel
    parent parish parlor parsley part partner passage passenger passion passport past pasta paste pastel
    pastry patent patient patriot patrol pattern pause pave pavilion paw pay payment pea peace peacock peanut
    pear peasant pedal pencil pendant pendulum penny people peppermint perch perfect perform perfume period
    permit person pet petal petite petrol pewter phantom pharmacy phase pheasant phone phrase physics pianist
    pick pickle pickup pie piece pier pig pigeon piglet pike pile pilgrim pill pillar pillow pinch pineapple
    ping pink pint pinwheel pipe pipeline pirate pistachio pit pitch pizza place plain plan plane plank plant
    plate plateau platform platinum player playground pleasant please pleasure pledge plenty plot plough plow
    plug plumber plume plus podcast podium poet point poker pole police policy polish polite pollen polo pony
    pool pop popcorn poplar popular porcelain porcupine pork port porter portrait position positive possible
    post postcard poster pot potato potion pottery pound powder practice praise prank prawn prayer precious
    precise prefer premier premium prepare present preserve president pretty pretzel price pride primary
    primrose prince princess printer private prize probe process produce product professor profile profit
    program progress promise promo prompt proof proper prophet propose prospect protect protein proud prove
    provide province public pudding puddle puff puffin pull pulley pump punch pup pupil puppet puppy purchase
    purple purpose purse pursuit push pyramid python quad quaint quarry quart quarter queen query question
    queue quiche quicksilver quill quince quiver quiz quota quote raccoon race racer racket radiant radical
    radish radius raft rag rail railroad railway raindrop raise raisin rally ram ramp random range ranger rank
    rare raspberry rate ratio rattle ravioli ray razor reach react read reader ready real reason rebuild
    recall recipe record recover recycle redwood reed reel referee refill refine reflect refresh regal region
    register regular reindeer relate relax relay release relic relief remain remark remedy remember remind
    remix remote renew rent rental reply report reptile request rescue research reserve resident resolve
    resort resource respect rest restaurant restore result retail retire retreat return reunion reveal review
    revival revolve reward rhino rhubarb rhyme rhythm rice rich riddle ride rider right rigid rim rise risk
    ritual rival riverbank riverside roast robust rodeo role roll roller romance roost rooster root rope
    rosemary roster rotate rough round route routine row royalty rubber rudder rug rugby ruin rule ruler run
    runner runway rural rush rust rye sack sacred saga sailor saint salad sale saloon salsa salute sample
    sanctuary sandal sandbox sandstone sandwich satellite satin saturday saturn sauce saucer sauna sausage
    savanna save savings saxophone say scale scallop scan scarecrow scarf scene scenic scent schedule scholar
    scissors scone scoop scooter scope score scorpion scramble scrap screen screw script scroll scrub sculpt
    seafood seagull seahorse search seaside seat second section sector secure see seek seem select self sell
    send senior sense sentinel sequel sequoia series serious serve service sesame session set settle settler
    seven sewing shade shaggy shake shallow shape share sharp shave shawl shed sheet shelf shelter sheriff
    shift shimmer shipyard shirt shock shoot shoreline short shot shoulder shout show showcase shower shrimp
    shrub shuffle shutter shuttle shy side sidewalk sight sign signature silhouette silly similar simmer
    sincere sink sip siren sit site six size skate skeleton ski skill skip skipper skirt skull skunk skylark
    skyline slab slam sled sleek sleeve sleigh slice slide slim sling slipper slope sloth slow small smash
    smell smith smooth smoothie snack snake snap sneaker snowball snowflake snowman snug soap soar soccer
    society soda sofa soft softball software soil soldier sole solo solstice solution solve someone sonata
    song soprano sorbet sorrel sort soul soup sour source southern souvenir sow spa space spade spaghetti
    spare sparkle speak spear special speech speed spell spend sphere spike spin spinach splash splendid split
    sponge sponsor spoon spot spotlight spray spread sprinkle sprint spruce spy squad squash squid stack
    stadium staff stag stair stake stallion stamp stand standard staple starlight start state statement static
    statue status stay steady steak stem step stereo stew stick still stock stocking stool stop stopwatch
    storage stork stout stove straight strand strap strategy straw strawberry stream strike string stripe
    stroll structure student stuff stump sturdy submarine subway success such sudden suede suggest suit
    suitcase suite sultan sunday sundial sunflower sunglasses sunny sunshine supper supply support supreme
    surface surgeon surplus surprise survey survive sushi suspect sustain swamp swap swarm sweater sweep swim
    swimmer swing switch sword sycamore symbol symphony system tablet tackle taco tactic tadpole taffy tail
    tailor take tale talk tall tambourine tame tangerine tank tap tape tapestry target tart tartan task taste
    taxi teacher teacup teal teapot tear teddy teen telegram telescope tell ten tender tennis term terminal
    terrace terrain terrier test text texture thank thatch theme theory thick thimble thing think third
    thirsty thirty thorn thousand three thrift thrill thrive throne throw thumb thursday thyme ticket tickle
    tidy tie tight tile timeless timer tin tinker tip title toad today toe toffee together token tomorrow ton
    tone tongue tonic toolbox tooth top topaz topic topper tornado tortoise total totem toucan touch tough
    tourist tournament towel townhouse track tractor tradition traffic trailer trainer tram transfer transit
    translate transport trap traveler tray treat treaty trek trellis trend trial triangle trick tricycle
    trigger trim trinket trio triple tripod triumph trolley trombone troop trophy tropical truck truffle trunk
    truth try tub tube tuesday tug tumble tuna tune tunic tunnel turban turbine turbo turkey turn turnip
    turquoise tutor tuxedo tweed twelve twenty twig twilight twinkle twist two type typewriter typical
    ultimate ultra uncle under undergo unfold unicorn uniform unique unit unite universal university unlock
    unusual update upgrade uphill upland uplift upon upright upstairs uptown upward uranium urgent usage use
    useful user usher usual utility utmost utopia vacation vacuum vagabond valiant valid valor value valve van
    vanguard vapor variety various vase vast vegan vegetable vehicle veil vein vendor venue veranda verb
    verdict verify verse version vessel vest veteran viable vibrant victor video vigor villa vine vinegar
    vineyard vinyl viper virtual virtue visa visible visit visitor vitamin vivacious vocal volley volleyball
    volt volume volunteer vote voucher vowel voyager vulture waffle wage waist wait waiter wake walk walker
    wall wallaby wallet wallpaper walrus waltz wand want warbler wardrobe warehouse warrior wash washer wasp
    waterfall watermelon wax way wealth wear weasel wedge wednesday week weekend weight welcome weld well
    wellness western whisk whisker whistle whole wick wicker wide wife wig wildcat wilderness wildflower win
    winch windmill windsor windy winner wire wisdom wish wit witch wizard wolfpack woman wombat wonderful
    wooden woodland woodpecker woodwork wool worker workout workshop worldwide worm worth wrap wreath wren
    wrench wrestle wrist write writer yacht yak yarn year yeast yell yes yesterday yeti yield yogurt yolk
    youth yummy zeal zeppelin zest zigzag zinc zip zipper zodiac zoo zoom zucchini
  `);
  WORDS.en = [...new Set([...WORDS.en, ...DICTIONARY])];

  // First names | family names | towns | trades. Mixed to invent addresses like
  // people and local businesses really use.
  const LOCAL = {
    en: `james john robert david emma sarah anna kate tom jack lucy sam alex chris mark paul laura amy ben dan|smith jones brown taylor wilson clark walker hall young king wright scott green baker adams nelson hill cooper ward murphy|london leeds bristol york oxford bath austin dallas denver boston chicago miami seattle portland toronto sydney perth dublin cardiff auckland|plumbing roofing dental law cafe bakery cleaning photography fitness yoga landscaping electric painting movers catering florist taxi vets tattoo barbers`,
    de: `hans peter thomas michael anna julia laura lisa max felix jan lena paul maria stefan|mueller schmidt schneider fischer weber meyer wagner becker schulz hoffmann koch bauer richter klein wolf|berlin hamburg muenchen koeln frankfurt stuttgart leipzig dresden bremen hannover wien graz zuerich bern basel|physio zahnarzt dachdecker maler elektro kanzlei immobilien friseur tischlerei fahrschule umzug taxi reinigung optik blumen`,
    fr: `jean pierre marie claire julie sophie luc paul louis camille nicolas thomas emma hugo|martin bernard dubois petit durand leroy moreau simon laurent lefebvre michel garcia roux fournier|paris lyon marseille toulouse nice nantes lille bordeaux rennes strasbourg geneve bruxelles montreal quebec|plombier coiffure immobilier avocat dentiste boulangerie fleurs taxi menuiserie peinture traiteur osteo garage photo`,
    es: `juan jose carlos maria ana laura pablo luis miguel elena sofia diego marta javier|garcia lopez martinez sanchez perez gomez martin ruiz diaz moreno alvarez romero torres navarro|madrid barcelona valencia sevilla bilbao malaga granada mexico cancun bogota lima quito santiago cordoba|abogados dental reformas inmobiliaria floristeria peluqueria taxi fotografia clinica carpinteria pintura panaderia seguros`,
    pt: `joao jose maria ana pedro paulo carlos luis rita sofia marta tiago|silva santos ferreira pereira oliveira costa rodrigues martins sousa fernandes almeida ribeiro|lisboa porto braga coimbra faro aveiro evora funchal rio brasilia recife|advogados dental imobiliaria cabeleireiro taxi fotografia clinica pintura padaria seguros obras flores`,
    it: `marco luca andrea paolo giulia anna laura sara matteo francesco maria elena|rossi russo ferrari bianchi romano colombo ricci marino greco bruno gallo conti|roma milano napoli torino firenze bologna venezia verona genova bari palermo pisa|idraulico dentista immobiliare avvocato parrucchiere pizzeria fiori taxi fotografo edilizia arredamenti ottica`,
    nl: `jan piet kees anna emma sophie lisa tom daan bas eva mark|jansen bakker visser smit meijer mulder bos vos peters hendriks dekker brouwer|amsterdam rotterdam utrecht haarlem leiden delft breda tilburg gent antwerpen brugge groningen|loodgieter tandarts makelaar advocaat kapper bakkerij bloemen taxi schilder timmerman rijschool fysio`,
    nordic: `lars erik anders anna maria emma karin ole jens nils sofie ida|hansen johansen olsen larsen andersen nielsen jensen pedersen andersson johansson karlsson berg|oslo bergen stockholm malmo uppsala aarhus odense aalborg trondheim lund reykjavik|tandlaege frisor advokat maler taxi blomster elektro fysio bageri foto bygg rengoring`,
    pl: `jan anna piotr maria tomasz marek kasia ewa adam pawel|nowak kowalski wisniewski wojcik kaminski lewandowski zielinski szymanski wozniak mazur|warszawa krakow gdansk poznan wroclaw lodz lublin katowice sopot torun|hydraulik dentysta adwokat fryzjer kwiaty taxi meble remonty fizjo ubezpieczenia fotograf`,
    ru: `ivan anna sergey olga dmitry elena alex maria pavel irina|ivanov petrov smirnov popov volkov sokolov morozov novikov orlov belov|moskva spb kazan sochi samara omsk perm ufa tomsk tula|remont taxi okna mebel cvety yurist stomatolog santehnik foto avto stroy`,
    tr: `mehmet ahmet ali ayse fatma emre can elif zeynep murat|yilmaz kaya demir sahin celik yildiz aydin ozturk arslan dogan|istanbul ankara izmir antalya bursa adana konya bodrum|avukat emlak dis oto nakliyat cicek kuafor klinik mimarlik sigorta`,
    cs: `jan petr pavel anna eva jana tomas martin lucie|novak svoboda dvorak cerny prochazka kucera vesely horak nemec|praha brno ostrava plzen olomouc liberec bratislava kosice|instalater zubar advokat kadernictvi kvetiny taxi malir reality stavby fyzio`,
    jp: `kenji hiroshi yuki akira taro hana mika naoko|sato suzuki takahashi tanaka watanabe ito yamamoto nakamura kobayashi kato|tokyo osaka kyoto nagoya sapporo kobe fukuoka sendai nara|dental clinic cafe sushi ramen hotel sakaya koumuten`,
    hu: `peter anna laszlo eva zoltan gabor kata balazs reka zsofi|nagy kovacs toth szabo horvath varga kiss molnar nemeth farkas balogh|budapest debrecen szeged pecs gyor miskolc eger sopron|fogorvos ugyved fodrasz virag taxi festo ingatlan autoszerviz cukraszda foto`,
    ro: `ion maria andrei elena mihai ana cristian ioana radu diana|popescu ionescu popa radu dumitru stan stoica gheorghe matei ciobanu|bucuresti cluj timisoara iasi brasov constanta sibiu oradea|avocat dentist flori taxi mobila constructii imobiliare foto cofetarie service`,
    fi: `matti anna juha laura mikko sanna antti kaisa pekka heli|korhonen virtanen makinen nieminen laine heikkinen koskinen jarvinen lehtonen|helsinki tampere turku oulu espoo lahti kuopio rovaniemi|kampaamo hammas taksi kukka maalaus remontti lakiasiat valokuvaus leipomo huolto`,
    hr: `ivan ana marko petra luka maja nikola jelena milan iva|horvat kovacevic babic maric novak jovanovic petrovic nikolic zupan kranjc|zagreb split rijeka zadar dubrovnik beograd sarajevo ljubljana maribor|apartmani odvjetnik zubar frizer cvijece taxi namjestaj gradnja foto servis`,
    el: `giorgos maria nikos eleni kostas anna dimitris katerina yannis sofia|papadopoulos nikolaou georgiou pappas dimitriou ioannou makris|athina thessaloniki patra kriti rodos corfu santorini mykonos volos|dikigoros odontiatros taxi anthi foto taverna rooms studios klima epipla`,
    vi: `an binh hoa hung lan linh minh nam phuong tuan|nguyen tran le pham hoang phan vu dang bui do|hanoi saigon danang hue dalat nhatrang cantho vungtau|nhakhoa luatsu xaydung noithat hoatuoi taxi dulich spa inan maylanh`,
    hi: `amit rahul priya neha raj anita vijay sunita arjun kavita|sharma verma gupta singh patel kumar reddy mehta joshi shah|mumbai delhi pune jaipur goa agra chennai kolkata bangalore surat|dental clinic travels sweets jewellers builders tutors taxi interiors caterers`,
    ko: `minjun jihoon seoyeon jiwoo hana yuna sumin junho|kim lee park choi jung kang cho yoon jang lim|seoul busan incheon daegu jeju daejeon gwangju suwon|dental clinic cafe beauty hotel pension flower studio law tour`,
    zh: `wei ming li jing fang lei yang hui|wang li zhang liu chen yang huang zhao wu zhou lin|beijing shanghai shenzhen guangzhou chengdu hangzhou xian taipei hongkong|cha hotel tour law design tech food trade logistics dental`,
    ar: `ahmed mohamed omar fatima layla yusuf hassan nour karim salma|hassan ali haddad khalil mansour najjar nasser saleh rahman|dubai doha riyadh casablanca marrakech tunis rabat tehran cairo amman|clinic taxi travel realestate perfume dental lawyers catering decor cars`,
    sw: `juma amina baraka neema hamisi zawadi john grace|otieno mwangi kamau njoroge wanjiku ochieng mushi okello|nairobi mombasa kampala kigali kisumu arusha zanzibar lagos|safaris tours hotel taxi clinic school farm motors movers lawyers`,
    id: `budi siti agus dewi andi rina joko putri adi wati|santoso wijaya setiawan hidayat saputra nugroho kusuma tan lim|jakarta bandung surabaya bali medan jogja semarang malang penang|dokter klinik mebel katering travel rental konveksi advokat bengkel bunga`,
    et: `mart anna jaan liis toomas kati peeter mari|tamm saar sepp magi kask kukk rebane ilves|tallinn tartu parnu narva viljandi|takso hambaravi lilled ehitus foto juuksur remont kohvik`,
    lv: `janis anna peteris liga andris ilze marta|berzins kalnins ozols jansons ozolins liepa|riga liepaja jurmala daugavpils ventspils|taksometrs zobarsts ziedi foto frizieris remonts advokats`,
    lt: `jonas ona petras rasa tomas egle lukas|kazlauskas petrauskas jankauskas butkus urbonas|vilnius kaunas klaipeda siauliai palanga|taksi odontologas geles foto kirpykla remontas advokatas baldai`
  };
  for (const k in LOCAL) {
    const [first, last, towns, trades] = LOCAL[k].split("|").map(w);
    LOCAL[k] = { first, last, towns, trades };
  }

  // Grouped endings: "ending|place|rough weight|languages". Endings that answer
  // for every possible name (.ws, .ph and similar) are left out on purpose.
  const ANY = "en en en en en en en en en en en en en en es es fr de it pt";
  const general = (s) => w(s).map((t) => `${t}|Anywhere|1|en en en en en en en en es fr`);
  const REGIONS = {
    "Worldwide": [`com|Anywhere|40|${ANY}`, `net|Anywhere|9|${ANY}`, `org|Anywhere|9|${ANY}`, "info|Anywhere|3|en de it pl", "biz|Anywhere|2|en",
      ...general("shop online xyz app dev io me tv cc site store tech space live club pro blog cloud agency studio design world life today news digital group solutions services media art fun website link company center email network systems photography gallery works zone guide tips coffee pizza restaurant bike fitness health dental clinic energy garden house homes land estate finance consulting academy education school training travel tours holiday events wedding fashion shoes jewelry toys games software tools technology engineering construction builders")],
    "Europe": ["eu|European Union|4|de fr it nl es pl en", "de|Germany|12|de", "at|Austria|3|de", "ch|Switzerland|4|de fr it", "li|Liechtenstein|1|de", "uk|United Kingdom|8|en", "ie|Ireland|2|en",
      "nl|Netherlands|7|nl", "be|Belgium|3|nl fr", "lu|Luxembourg|1|fr de", "fr|France|6|fr", "mc|Monaco|1|fr", "es|Spain|4|es es es es ca eu", "ad|Andorra|1|es", "pt|Portugal|2|pt", "it|Italy|6|it", "sm|San Marino|1|it", "mt|Malta|1|en it",
      "pl|Poland|5|pl", "cz|Czechia|3|cs", "sk|Slovakia|2|cs", "hu|Hungary|2|hu", "ro|Romania|2|ro", "md|Moldova|1|ro", "bg|Bulgaria|1|ru en", "gr|Greece|2|el", "si|Slovenia|1|hr", "hr|Croatia|1|hr", "rs|Serbia|1|hr", "ba|Bosnia and Herzegovina|1|hr",
      "se|Sweden|4|nordic", "no|Norway|2|nordic", "dk|Denmark|4|nordic", "fi|Finland|2|fi", "is|Iceland|1|is is en", "fo|Faroe Islands|1|nordic", "gl|Greenland|1|nordic", "nu|Niue|1|nordic nl",
      "ee|Estonia|2|et et en", "lv|Latvia|2|lv lv en", "lt|Lithuania|2|lt lt en", "ru|Russia|6|ru", "su|Soviet Union|1|ru", "by|Belarus|1|ru", "gg|Guernsey|1|en", "je|Jersey|1|en", "im|Isle of Man|1|en", "ax|Aland Islands|1|nordic", "al|Albania|1|it en", "mk|North Macedonia|1|hr", "tm|Turkmenistan|1|ru", "gi|Gibraltar|1|en es"],
    "Americas": ["us|United States|3|en es", "ca|Canada|5|en en fr", "mx|Mexico|2|es", "ar|Argentina|1|es", "cl|Chile|3|es", "co|Colombia|3|es en", "pe|Peru|1|es", "ec|Ecuador|1|es", "bo|Bolivia|1|es", "uy|Uruguay|1|es", "cr|Costa Rica|1|es", "gt|Guatemala|1|es", "hn|Honduras|1|es", "do|Dominican Republic|1|es",
      "bz|Belize|1|en", "ag|Antigua and Barbuda|1|en de", "lc|Saint Lucia|1|en", "vc|Saint Vincent|1|en", "ai|Anguilla|2|en", "gd|Grenada|1|en", "dm|Dominica|1|en", "gy|Guyana|1|en", "ht|Haiti|1|fr", "sr|Suriname|1|nl", "sx|Sint Maarten|1|en nl", "aw|Aruba|1|nl en", "ky|Cayman Islands|1|en", "tc|Turks and Caicos|1|en", "ms|Montserrat|1|en", "gp|Guadeloupe|1|fr", "pr|Puerto Rico|1|es en", "pm|Saint Pierre and Miquelon|1|fr", "gs|South Georgia|1|en", "lat|Latin America|1|es pt"],
    "Asia and Pacific": ["jp|Japan|5|jp", "cn|China|4|zh", "tw|Taiwan|1|zh", "hk|Hong Kong|1|zh en", "kr|South Korea|2|ko", "in|India|4|hi en", "lk|Sri Lanka|1|en", "pk|Pakistan|1|hi en", "id|Indonesia|2|id", "my|Malaysia|1|id en", "sg|Singapore|1|en zh", "vn|Vietnam|2|vi", "la|Laos|1|en", "mn|Mongolia|1|en",
      "kz|Kazakhstan|1|ru", "ge|Georgia|1|en", "am|Armenia|1|en", "az|Azerbaijan|1|tr", "au|Australia|3|en", "nz|New Zealand|2|en", "to|Tonga|1|en", "fm|Micronesia|1|en", "asia|All of Asia|1|en zh", "uz|Uzbekistan|1|ru", "kg|Kyrgyzstan|1|ru", "tj|Tajikistan|1|ru", "af|Afghanistan|1|en", "tl|Timor-Leste|1|pt", "pw|Palau|1|en", "ki|Kiribati|1|en", "vu|Vanuatu|1|en", "nf|Norfolk Island|1|en", "cx|Christmas Island|1|en", "as|American Samoa|1|en", "nc|New Caledonia|1|fr", "pf|French Polynesia|1|fr", "wf|Wallis and Futuna|1|fr", "kiwi|New Zealand|1|en"],
    "Africa and Middle East": ["ke|Kenya|1|sw en", "ug|Uganda|1|sw en", "rw|Rwanda|1|sw en", "ng|Nigeria|1|en", "sn|Senegal|1|fr", "ci|Ivory Coast|1|fr", "ma|Morocco|1|fr ar", "tn|Tunisia|1|fr ar", "mu|Mauritius|1|en fr", "sc|Seychelles|1|en", "sh|Saint Helena|1|en", "africa|All of Africa|1|en sw",
      "tr|Türkiye|2|tr", "ae|United Arab Emirates|2|en ar", "sa|Saudi Arabia|1|ar", "qa|Qatar|1|ar en", "ir|Iran|2|ar", "dz|Algeria|1|fr ar", "ly|Libya|1|ar en", "so|Somalia|1|en", "dj|Djibouti|1|fr", "mg|Madagascar|1|fr", "re|Reunion|1|fr", "yt|Mayotte|1|fr", "cd|DR Congo|1|fr", "cg|Congo|1|fr", "bi|Burundi|1|fr sw", "bj|Benin|1|fr", "tg|Togo|1|fr", "ne|Niger|1|fr", "mr|Mauritania|1|fr", "sl|Sierra Leone|1|en", "st|Sao Tome and Principe|1|pt", "cv|Cape Verde|1|pt", "bw|Botswana|1|en", "na|Namibia|1|en de", "mw|Malawi|1|en", "ps|Palestine|1|ar", "iq|Iraq|1|ar", "jo|Jordan|1|ar", "om|Oman|1|ar", "ac|Ascension Island|1|en"],
    "Unusual endings": general("accountants actor apartments associates attorney auction audio band bar bargains beer best black blue boutique broker build business buzz cab cafe camera camp capital cards care careers casa cash catering chat cheap church city claims cleaning clothing codes community computer condos contractors cool country coupons credit cricket cruises dance deals degree delivery democrat dentist diamonds diet direct directory discount doctor dog domains download earth enterprises equipment exchange expert exposed express fail fan fans farm fish fishing fit flights florist football forsale forum foundation fund furniture fyi gift gifts gives glass global gold golf graphics gratis green gripe guitars guru haus hockey horse hospital host hosting how immo immobilien industries ink institute insure international investments irish kaufen kim kitchen lawyer lease legal lgbt lighting limited limo llc loans lol love ltd maison management market marketing mba memorial moda money mortgage movie navy ninja observer one organic page partners parts pet photo photos pics pictures pink place plumbing plus poker press productions promo properties property pub racing recipes red rehab reise reisen rent rentals repair report republican rest review reviews rip rocks rodeo run sale salon sarl schule science select show ski soccer social solar storage style supplies supply support surf surgery tattoo tax taxi team tennis theater tienda tires town trade tube university uno vacations ventures vet viajes video villas vision vodka vote voyage watch webcam wiki win wine work wtf yoga"),
    "Cities and regions": ["berlin|Berlin|1|de", "hamburg|Hamburg|1|de", "koeln|Cologne|1|de", "bayern|Bavaria|1|de", "wien|Vienna|1|de", "london|London|1|en", "scot|Scotland|1|en", "wales|Wales|1|en", "paris|Paris|1|fr", "bzh|Brittany|1|fr", "cat|Catalonia|2|ca", "eus|Basque Country|1|eu", "gal|Galicia|1|es", "amsterdam|Amsterdam|1|nl", "nyc|New York City|1|en", "tokyo|Tokyo|1|jp", "sydney|Sydney|1|en", "nrw|North Rhine-Westphalia|1|de", "ruhr|Ruhr|1|de", "saarland|Saarland|1|de", "cologne|Cologne|1|de", "tirol|Tyrol|1|de", "swiss|Switzerland|1|de fr", "cymru|Wales|1|en", "alsace|Alsace|1|fr de", "corsica|Corsica|1|fr it", "brussels|Brussels|1|fr nl", "gent|Ghent|1|nl", "vlaanderen|Flanders|1|nl", "frl|Friesland|1|nl", "madrid|Madrid|1|es", "barcelona|Barcelona|1|ca es", "stockholm|Stockholm|1|nordic", "istanbul|Istanbul|1|tr", "moscow|Moscow|1|ru", "osaka|Osaka|1|jp", "kyoto|Kyoto|1|jp", "nagoya|Nagoya|1|jp", "yokohama|Yokohama|1|jp", "okinawa|Okinawa|1|jp", "melbourne|Melbourne|1|en", "miami|Miami|1|en es", "boston|Boston|1|en", "vegas|Las Vegas|1|en", "quebec|Quebec|1|fr", "rio|Rio de Janeiro|1|pt", "capetown|Cape Town|1|en", "joburg|Johannesburg|1|en", "durban|Durban|1|en"]
  };
  const TLDS = Object.entries(REGIONS).flatMap(([region, list]) => list.map((line) => {
    const [tld, place, weight, langs] = line.split("|");
    // Unusual endings hold few sites each, so all of them together stay a side dish.
    return { tld, region, place, weight: +weight * (region === "Unusual endings" ? 1 : 5), langs: w(langs) };
  }));

  const MAX_LENGTH = 24;

  function rand(n) {
    // Rejection sampling keeps every value equally likely.
    const buf = new Uint32Array(1), limit = 4294967296 - (4294967296 % n);
    do crypto.getRandomValues(buf); while (buf[0] >= limit);
    return buf[0] % n;
  }
  const pick = (list) => list[rand(list.length)];
  const letters = (n) => Array.from({ length: n }, () => pick("abcdefghijklmnopqrstuvwxyz")).join("");
  const join = (a, b) => a + (rand(4) ? "" : "-") + b;

  /* Coins new words that sound like a language: from its vocabulary, learn which
     letter tends to follow each pair of letters, then walk those chances. */
  const chains = {};
  function coin(lang) {
    const chain = chains[lang] ??= WORDS[lang].reduce((c, word) => {
      const text = "^^" + word + "$";
      for (let i = 2; i < text.length; i++) (c[text.slice(i - 2, i)] ??= []).push(text[i]);
      return c;
    }, {});
    for (let tries = 0; tries < 40; tries++) {
      let s = "^^";
      while (s.length < 13) {
        const next = pick(chain[s.slice(-2)]);
        if (next === "$") break;
        s += next;
      }
      if (s.length >= 6 && s.length <= 12) return s.slice(2);
    }
    return pick(WORDS[lang]);
  }

  const BEFORE = w("the my our get go pro top best all one super mega e i net eco bio");
  const AFTER = w("online shop store hub lab labs group team world center service pro plus 24 365 club point zone tech web media");

  // [name, weight, maker(words, local names, language)]
  const STYLES = [
    ["word", 18, (v) => pick(v)],
    ["pair", 20, (v) => join(pick(v), pick(v))],
    ["person", 12, (v, l) => l && join(pick(l.first), pick(l.last))],
    ["initial", 3, (v, l) => l && letters(1) + (rand(3) ? "" : "-") + pick(l.last)],
    ["family", 6, (v, l) => l && (rand(2) ? pick(l.last) : join(pick(l.last), pick(l.trades)))],
    ["partners", 2, (v, l) => l && join(pick(l.last), pick(l.last))],
    ["local", 9, (v, l) => l && (rand(2) ? join(pick(l.trades), pick(l.towns)) : join(pick(l.towns), pick(l.trades)))],
    ["town", 4, (v, l) => l && join(pick(l.towns), pick(v))],
    ["trade", 4, (v, l) => l && (rand(2) ? join(pick(v), pick(l.trades)) : join(pick(l.trades), pick(v)))],
    ["affix", 7, (v) => (rand(2) ? pick(BEFORE) + pick(v) : join(pick(v), pick(AFTER)))],
    ["letters", 9, () => letters(rand(5) ? 3 : 4)],
    ["initials", 3, (v) => (rand(2) ? letters(2) + "-" + pick(v) : pick(v) + "-" + letters(2))],
    ["coined", 12, (v, l, lang) => coin(lang)],
    ["blend", 3, (v, l, lang) => join(coin(lang), pick(v))],
    ["mixed", 3, (v) => join(pick(v), pick(WORDS.en))],
    ["number", 3, (v) => pick(v) + (rand(3) ? 1 + rand(99) : 1950 + rand(77))]
  ];

  function weighted(list, weightOf) {
    let r = rand(list.reduce((n, x) => n + weightOf(x), 0));
    for (const item of list) if ((r -= weightOf(item)) < 0) return item;
  }

  // endings: which TLDS entries may be used; defaults to all of them.
  function make(endings = TLDS) {
    const t = weighted(endings, (x) => x.weight);
    for (;;) {
      const s = weighted(STYLES, (x) => x[1]), lang = pick(t.langs);
      const name = s[2](WORDS[lang], LOCAL[lang], lang);
      if (!name || name.length < 3) continue;
      const domain = name + "." + t.tld;
      if (domain.length <= MAX_LENGTH) return { domain, tld: t.tld, place: t.place, style: s[0] };
    }
  }

  const api = { make, letters, TLDS, MAX_LENGTH, WORDS, LOCAL, BEFORE, AFTER };
  if (typeof module !== "undefined") module.exports = api; else root.Domains = api;
})(this);
