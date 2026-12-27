// Data from Ruvilion_vertical, sheet 1. Figures are absolute headcounts.
// Each row: id, name, title, label position, colour, arms, capital, capital position,
// area (km²), population, army, army quality, resources, stability, government,
// annual budget, technology, faith, peoples, infrastructure, introduction.
const records=[
 ['lamilis','Lamilis','The woodland crown',257,146,'#22523f','pine','Viridia',284,193,
  9404500,12658900,650000,75,'Timber, furs and game',73,'Feudal monarchy',37000000,70,'Forest spirits','Elves and humans',60,
  'The old forest of Lamilis stretches from the western cliffs to Viridia. Its foresters leave a strip of woodland between every pair of farms, so a fox can cross the kingdom without leaving the shade.'],
 ['gir-armstorm','Gir Armstorm','The northern passes',560,157,'#445774','peaks','Arkon',633,68,
  5963000,10823476,1000000,67,'War trophies, ore and hides',54,'Clan kingdom',34000000,62,'Warrior ancestors','Humans',55,
  'The clans keep the high passes open in turns. On the last day of winter they carry a flame down from Arkon, lighting every watchtower on the road to the valley.'],
 ['kitabba','Kitabba','The hidden basin',722,199,'#664669','star','Archilon',628,281,
  4890000,6644380,300000,58,'Artifacts, books and potions',91,'Chancellery',61000000,92,'Atheism','Humans',83,
  'A ring of ridges shelters the libraries of Kitabba. A traveller can pay for a night at a college inn with a page of observations about the road just travelled.'],
 ['baltimor','Baltimor','The iron coast',888,278,'#7f3e36','sun','Ornhold',866,242,
  7352000,13909000,700000,86,'Ore, weapons and herbs',82,'Feudal monarchy',86000000,75,'Christianity','Dwarves and humans',72,
  'High above the eastern sea, the forges of Baltimor share their warm stone walls with winter gardens. Healers come from across the strait for the first green leaves of spring.'],
 ['obelisk','Obelisk','The river markets',542,316,'#82602b','gem','Esperia',509,356,
  6450700,11610000,450000,60,'Trade and tolls',86,'Chancellery',75000000,72,'Christianity','Humans',89,
  'A carved pillar stands at every river crossing in Obelisk. Each bears the same promise in a dozen hands. A traveller may cross on credit if they carry a letter for the far bank.'],
 ['fertilium','Fertilium','The fields of gold',307,318,'#826129','wheat','Mirtan',361,374,
  6285000,8763460,550000,52,'Grain, farm produce and wine',89,'Feudal monarchy',53000000,64,'Christianity','Humans',77,
  'In the fertile western valleys, mill wheels turn even at night. By dawn the quays of Mirtan are lined with carts of flour and casks of sweet white wine.'],
 ['valdoria','Valdoria','The southern pastures',646,538,'#435c37','leaf','Valdenburg',478,539,
  12248000,17147000,750000,66,'Livestock, hides and salt',77,'Feudal monarchy',62000000,68,'Christianity','Humans',58,
  'Long cattle trails wind across Valdoria. Each spring the herders bring salt from the southern shore and news from all the little valleys behind the hills.'],
 ['oxland','Oxland','The salt isles',201,577,'#245266','wave','Helgard',269,618,
  5145000,5438600,350000,74,'Seafood and spoils from raids',68,'Clan kingdom',31000000,69,'Warrior ancestors','Humans',65,
  'The islanders of Oxland know every shoal by name. Their charts have wide margins for the stories of sailors who found a new way home.']
];
const realms=records.map(([id,name,title,x,y,color,crest,capital,cx,cy,area,population,army,quality,resources,stability,government,budget,technology,faith,peoples,infrastructure,text])=>
  ({id,name,title,x,y,color,crest,capitalName:capital,cx,cy,area,population,army,quality,resources,stability,government,budget,technology,faith,peoples,infrastructure,text,type:'Realm',places:[]}));
// Measured coordinates in the 1094 × 824 colour reference. The pins are fixed.
const towns=[
 ['Hartwood Fenwick Leafturn Oakwatch Mossford Wrenwick Pinegate Westmere',[[211,111],[323,131],[411,143],[232,252],[304,251],[378,232],[139,261],[140,352]]],
 ['Highfell Northmeet',[[523,95],[571,221]]],
 ['Tarnhall Quillmere Asterfell Inkford Vesper',[[677,137],[758,137],[712,220],[763,239],[720,311]]],
 ['Emberden Redwatch Thornmill Bellwater Ironholt Dunmere Seawick',[[811,193],[953,220],[902,308],[819,332],[768,387],[867,379],[897,430]]],
 ['Goldford Waystone Reedhaven Avenport Fairharbor Southgate Lockmere Eastbridge',[[520,302],[462,322],[570,362],[624,390],[536,417],[690,418],[576,280],[693,339]]],
 ['Barleyhill Lowbridge Westfield Roseford Vineyard Eastmill',[[219,305],[322,320],[392,308],[230,369],[269,406],[424,364]]],
 ['Greyfell Stonecross Brackenford Saltwick Willowbend Southwind Whitebay Meadowhall Kingsfold Ridgeway Cloudrest',[[427,485],[561,494],[585,559],[462,609],[675,596],[604,660],[767,658],[807,551],[835,471],[715,517],[682,456]]],
 ['Gullwatch Tidemark Windholm Capehaven',[[202,507],[178,613],[302,483],[289,726]]]
];
const hamlets=[
 [[430,67],[284,106],[241,126],[366,125],[195,175],[264,175],[343,186],[303,214],[244,226],[339,244],[268,248],[389,257],[412,228],[176,236],[105,273],[165,279],[122,320],[89,347]],
 [[499,86],[533,67],[568,74],[594,58],[602,78],[546,100],[514,116],[578,114],[605,131],[638,135],[545,136],[614,156],[639,163],[570,156],[512,156],[491,183],[513,209],[548,197],[593,176],[620,193],[646,196],[589,203],[620,222],[588,236],[556,244],[517,234],[491,225],[459,241],[449,276],[625,95]],
 [[723,128],[698,164],[694,198],[762,213],[724,237],[641,250],[677,281],[772,266],[644,308],[734,285],[753,314]],
 [[834,170],[906,223],[969,237],[903,274],[946,298],[872,315],[801,297],[937,340],[985,379],[797,346],[852,403],[780,416],[760,342],[908,452],[927,412]],
 [[490,294],[547,271],[592,332],[533,341],[473,362],[614,353],[710,360],[670,351],[502,396],[572,403],[614,409],[710,396],[542,431],[655,421]],
 [[210,282],[244,303],[282,294],[318,288],[354,292],[405,292],[406,316],[342,324],[293,321],[196,345],[245,354],[268,358],[315,346],[381,342],[416,342],[443,368],[408,380],[388,408],[352,404],[295,414],[252,390],[374,312]],
 [[436,504],[478,509],[534,508],[588,496],[650,451],[723,438],[809,464],[853,490],[716,492],[684,518],[449,549],[507,554],[558,553],[614,548],[775,558],[826,541],[440,586],[595,592],[699,578],[492,617],[566,646],[628,638],[673,624],[728,661],[784,632]],
 [[166,510],[227,530],[284,585],[181,578],[194,645],[272,656],[293,503],[357,652],[342,682],[136,405]]
];
const capitalNotes=[
 'Viridia sits just beyond the forest canopy. The timber exchange opens when the sun first touches the copper leaves on its roof.',
 'From the terraces of Arkon, riders watch for the first break in the snow. A line of beacons carries the news south.',
 'Archilon keeps a copy of every map brought through the western gate. Its oldest atlas still has blank pages for the islands beyond Oxland.',
 'The great bell of Ornhold is made of metal from seven mines. Its low note travels far down the herb terraces.',
 'The river post began in the council hall of Esperia. The first fare, a single copper penny, is set into the door.',
 'Seven waterwheels power the paper mills of Mirtan. A little sprig of barley marks every sheet made for the river post.',
 'Valdenburg grew around a sheltered spring on the cattle road. On market days the hills are bright with the striped awnings of the salt traders.',
 'The red flags of Helgard tell incoming ships which channel to take. A little white flag below them means a letter is waiting.'
];
const details=[
 [['The Elderwood','Forest',312,92,'An unbroken canopy of oak and pine shelters the oldest paths in Lamilis.'],['Lake Linnet','Lake',142,287,'On calm days the lake reflects the entire western ridge.']],
 [['The Frostcrown','Mountain range',480,57,'Snow lingers on the northern crest long after the valley orchards flower.'],['Starling Pass','Pass',479,148,'Carved milestones guide the winter caravans through a break in the rock.']],
 [['The Quiet Ring','Mountain range',688,315,'High ridges shelter the scholars’ basin from the southern winds.'],['River Quill','River',708,256,'The paper makers divert a little of this clear stream through their mills.']],
 [['The Greywake','Mountain range',981,351,'Early sailors took these pale eastern crags for a line of breaking waves.'],['The Mirror Tarn','Lake',979,310,'A deep lake occupies the bowl of an ancient mountain.']],
 [['River Aven','River',603,355,'This broad river carries the first post boats to the Salt Strait.'],['The Salt Strait','Strait',601,444,'Ferries carry grain south and return with salt and wool.']],
 [['River Wren','River',303,335,'The Wren and its smaller streams water the fields of Fertilium.'],['Orchard Wood','Forest',324,378,'Old pear trees, heavy with blossom each spring, grow among the oaks.']],
 [['The Long Downs','Mountain range',592,483,'The drovers use these low ridges to navigate in the autumn fog.'],['Saltwater Run','River',526,566,'The cattle trails follow this winding stream north to the strait.']],
 [['Gull Ridge','Mountain range',149,555,'Thousands of gulls nest in the lee of the island’s western ridge.'],['Lantern Sound','Strait',314,553,'Each evening the pilots light floating lamps to guide boats between the isles.']]
];
const roots='Alder Ash Barrow Bay Birch Brook Cairn Clover Crow Dale Dawn Deer Elder Elm Fair Fern Flint Frost Glen Gold Grey Hazel Hearth Heather Hill Hollow Ivy Juniper Kings Lark Laurel Linden Long Maple Marsh Mist Moor Moss North Oak Old Pear Pine Rain Raven Red Reed River Rose Rowan Sand Sea Silver Snow Spring Star Stone Sun Thorn Vale West White Wild Willow Wind Wood Wren'.split(' ');
const ends=['field','wick','bank','stead','combe','gate','hurst','well','brook','hall','ton','ford','vale','wood','hill','den','mere','ham','haven','bridge','heath','dale','burn','crest'];
const cityLife=['A covered market draws traders from the surrounding villages.','The post riders change horses in the courtyard of an old stone inn.','On fair days, every street leading to the square fills with handcarts.','Carters meet at the well to exchange news of the roads ahead.','A lantern burns above the gate for travellers arriving after dark.','The local guild keeps a public scale beside the market fountain.','A weekly caravan carries letters and goods to the capital.','A bridge of pale stone marks the start of the old trade road.'];
const villageLife=['Shepherds here mark their flocks with ribbons of woven grass.','The village kiln makes the blue cups sold at the spring fair.','Travellers stop at a roadside orchard to fill their saddlebags.','A small waterwheel turns the millstones through the harvest.','The first house on the lane doubles as the local post office.','Every autumn the whole village gathers to mend the cart road.','Beekeepers set their hives beside long hedges of wild roses.','At dawn, the baker rings a little bell for the first loaves.'];
const slug=s=>s.toLowerCase().replace(/[^a-z]+/g,'-').replace(/-$/,'');
const used=new Set([...realms.map(r=>r.id),...towns.flatMap(t=>t[0].toLowerCase().split(' '))]);
let serial=0;
realms.forEach((r,i)=>{
  function add(name,type,x,y,text){
    const p={id:slug(name),name,type,x,y,text,realm:r};
    r.places.push(p);used.add(p.id);return p;
  }
  r.capital=add(r.capitalName,'Capital',r.cx,r.cy,capitalNotes[i]);
  const names=towns[i][0].split(' ');
  const cities=towns[i][1].map(([x,y],j)=>add(names[j],'City',x,y,cityLife[(j+i)%cityLife.length]));
  hamlets[i].forEach(([x,y],j)=>{
    let name;
    if(i===6&&j===24)name="Sedgewick";else do{
      const n=serial++;
      name=roots[n*23%roots.length]+ends[(13*n+Math.floor(n/roots.length))%ends.length];
    }while(used.has(slug(name)));
    const nearest=cities.reduce((a,b)=>Math.hypot(a.x-x,a.y-y)<Math.hypot(b.x-x,b.y-y)?a:b);
    add(name,'Village',x,y,villageLife[(j+i)%villageLife.length]+' The nearest city is '+nearest.name+'.');
  });
  for(const d of details[i])add(...d);
});
const seas=[
 {id:'dawn',name:'Sea of Dawn',x:906,y:94,text:'The east wind brings merchant ships and the first swallows of spring.'},
 {id:'gilded',name:'The Gilded Sea',x:884,y:681,text:'At sunset the water beyond the coast of Valdoria turns the colour of a gold coin.'},
 {id:'reach',name:'Western Reach',x:88,y:459,text:'Coastal pilots guide the ships of Oxland past the western shoals.'}
].map(s=>({...s,type:'Sea'}));
// New sites carry their own translations. Adding a site never shifts older names.
const sights=[
  ['gir-armstorm',490,116,'leaf','Valley of Death','Долина смерти','Ажал аңғары',
    'Tales of the invasion of Lamilis name this pass for its blood-red plants. A patch of them grows on the outskirts of Highfell.',
    'Предания о вторжении в Ламилис связывают этот перевал с кровавыми растениями. Их можно увидеть и на окраине Хайфелла.',
    'Ламилиске жорық туралы аңыздар осы асуды қанды өсімдіктермен байланыстырады. Оларды Хайфелл шетінен де көруге болады.'],
  ['lamilis',171,226,'arch','The Root Gate','Врата корней','Тамыр қақпасы',
    'Two living oaks arch over the path to Lake Linnet. Every flood leaves a ring of reeds tangled in their roots.',
    'Два старых дуба сомкнулись над тропой к озеру Линнет. После каждого половодья в их корнях остаётся венок из тростника.',
    'Линнет көліне баратын соқпақтың үстінде екі кәрі еменнің бұтағы тоғысқан. Тасқыннан кейін тамырларына қамыс оралып қалады.'],
  ['gir-armstorm',542,65,'beacon','The Ember Watch','Огненный дозор','Отты қарауыл',
    'A chain of beacon towers begins here. On clear nights the guards can see the reply from the next pass.',
    'Отсюда тянется цепь сигнальных башен. Ясной ночью дозорные видят ответный огонь за соседним перевалом.',
    'Осы жерден белгі беретін мұнаралар тізбегі басталады. Ашық түнде қарауылдар көрші асудан жауап отын көреді.'],
  ['kitabba',708,186,'stars','The Noon Stones','Камни полудня','Тал түс тастары',
    'At midsummer the shadow of the tallest stone falls into a groove cut in the stone beside it. The old calendars begin on this day.',
    'В середине лета тень самого высокого камня ложится в бороздку на соседней плите. С этого дня начинали отсчёт старые календари.',
    'Жаз ортасында ең биік тастың көлеңкесі көрші тақтадағы ойыққа түседі. Көне күнтізбелер жылды осы күннен бастаған.'],
  ['baltimor',953,324,'arch','The Copper Stair','Медная лестница','Мыс баспалдақ',
    'Steps cut into the crater wall lead to the lake. Miners hammered scraps of copper into the edges to mark the way through the mist.',
    'Ступени в стене кратера спускаются к озеру. Рудокопы вбили в края ступеней медные полоски, чтобы видеть дорогу в тумане.',
    'Кратер қабырғасына ойылған баспалдақ көлге түседі. Кеншілер тұманда жолды көру үшін оның жиегіне мыс жолақтар қаққан.'],
  ['obelisk',612,375,'bridge','The Toll Arches','Мост пошлин','Баж көпірі',
    'A line on each pier marks the highest water a loaded barge can pass under. In spring the ferrymen take down the centre span.',
    'Метки на опорах показывают, при какой воде под арками пройдёт гружёная барка. Весной перевозчики разбирают средний пролёт.',
    'Тіректердегі белгілер жүк тиелген қайық өте алатын су деңгейін көрсетеді. Көктемде қайықшылар көпірдің орта бөлігін алып тастайды.'],
  ['fertilium',280,306,'mill','Seven Sails Mill','Мельница семи крыльев','Жеті қалақты диірмен',
    'The miller hangs a white cloth from the highest sail when the first flour of the year is ready.',
    'Когда готова первая мука нового урожая, мельник вывешивает белое полотно на самом высоком крыле.',
    'Жаңа өнімнен алғашқы ұн тартылғанда диірменші ең биік қалаққа ақ мата іледі.'],
  ['valdoria',635,598,'arch','The Shepherds’ Court','Пастуший двор','Малшылар ауласы',
    'Three drove roads meet inside a low stone enclosure. Its troughs collect water from the hillside long after the summer rains.',
    'Три скотопрогонные тропы сходятся у каменной ограды. Вода со склона наполняет поилки ещё долго после летних дождей.',
    'Тас қоршаудың жанында үш мал айдау жолы тоғысады. Жазғы жауыннан кейін де беткейден аққан су астауларды толтырып тұрады.'],
  ['oxland',240,692,'beacon','The Twin Lights','Парные огни','Қос шырақ',
    'Two lights stand at different heights above the shoals. When they appear one above the other, the channel lies straight ahead.',
    'Над отмелью на разной высоте горят два огня. Когда один оказывается точно над другим, судно идёт по фарватеру.',
    'Тайыз судың үстінде әр биіктікте екі шырақ жанады. Екеуі бірінің үстіне бірі келгенде кеме дұрыс арнада келе жатады.']
].map(([id,x,y,symbol,name,ru,kk,text,ruText,kkText])=>{
  const realm=realms.find(r=>r.id===id);
  const p={id:slug(name),type:'Landmark',x,y,realm,symbol,name,text,local:[ru,kk],stories:[ruText,kkText]};
  realm.places.push(p);return p;
});
const places=[...realms,...realms.flatMap(r=>r.places),...seas];
const byId=id=>id&&places.find(p=>p.id===id||p.alias===id);
const isSettlement=p=>['Capital','City','Village'].includes(p.type);
const format=n=>n.toLocaleString(language==='kk'?'kk-KZ':language==='ru'?'ru-RU':'en-US');
