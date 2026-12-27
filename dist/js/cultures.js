// Place names have stable ids so bookmarks made before the royal gazetteer still work.
vocabulary(`
Explore landmarks|К достопримечательностям|Көрікті жерлер
Architecture|Архитектура|Сәулет
Land and climate|Рельеф и климат|Жер бедері мен климат
People and customs|Народ и обычаи|Халық пен салт-дәстүр
Livelihoods|Хозяйство|Шаруашылық
History|История|Тарих
Grove shrine|Святилище рощи|Тоғай киесі
Hidden cedar keep|Тайная кедровая крепость|Самырсын арасындағы жасырын қамал
Forest labyrinth|Лесной лабиринт|Орман лабиринті
Felt lodge|Войлочный шатёр|Киіз үй
Hall of the Sky|Чертог Неба|Аспан ордасы
Horse pens|Конные загоны|Жылқы қорасы
Saddle yard|Шорный двор|Ер-тұрман шеберханасы
Stone garrison|Каменный гарнизон|Тас бекініс
Dome library|Купольная библиотека|Күмбезді кітапхана
Star observatory|Звёздная обсерватория|Жұлдыз обсерваториясы
Avenue of the Wisest|Аллея Умнейших|Даналар аллеясы
Wall of Liberation|Стена Освобождения|Азаттық қабырғасы
Academy of Kitabba|Академия имени Китабба|Китабба атындағы академия
Deep galleries|Глубокие штольни|Терең кен жолдары
Royal forges|Королевские кузницы|Патша ұстаханалары
Basalt throne|Базальтовый трон|Базальт тақ
Great Port Market|Великий портовый рынок|Ұлы айлақ базары
Bronze exchange|Бронзовая биржа|Қола биржа
Silk court|Шёлковый двор|Жібек ауласы
Caravan market|Караванный рынок|Керуен базары
House of the Tides|Дом приливов|Толысу үйі
Great Garden|Великий сад|Ұлы бақ
Ferti|Закусочная «Ферти»|«Ферти» дәмханасы
Family estate|Семейная усадьба|Отбасы қонысы
Temple of Harvest|Храм урожая|Өнім ғибадатханасы
Windmill|Ветряная мельница|Жел диірмені
Granaries|Зернохранилища|Астық қоймалары
First royal tombs|Усыпальницы первых правителей|Алғашқы билеушілердің кесенелері
Cathedral of Houses|Собор знатных домов|Ақсүйек әулеттер соборы
Ancestral estate|Родовое поместье|Ата қоныс
Ancient royal palace|Древний королевский дворец|Ежелгі патша сарайы
Tavern arena|Арена при таверне|Таверна аренасы
Sea ancestors|Статуи мореплавателей|Теңізшілер мүсіндері
Boat hall|Лодочный чертог|Қайық сарайы
Hall of the Tide Lord|Чертоги властителя|Билеушінің сарайы
Great shipyards|Большие верфи|Үлкен кеме жасау орындары
Beacon of the fjord|Маяк фьорда|Фьорд шамшырағы
Ranger post|Застава следопытов|Ізшілер бекеті
Hedge passages|Живые изгороди|Жасыл қоршаулар
Scholars’ walk|Аллея учёных|Ғалымдар аллеясы
Smelting yard|Плавильный двор|Балқыту ауласы
Exchange hall|Меняльная контора|Айырбас орны
Merchant gallery|Купеческая галерея|Саудагерлер галереясы
Orchard|Плодовый сад|Жеміс бағы
Country kitchen|Сельская кухня|Ауыл асханасы
House chapel|Родовая часовня|Әулет ғибадатханасы
Family vaults|Семейные склепы|Әулет кесенелері
Slipways|Стапели|Кеме жолдары
Festival ground|Площадь состязаний|Сайыс алаңы
Blood flowers|Кровавые растения|Қанды гүлдер
`);
// Each set gives the national title, exports, the capital, and the four
// chapters in the atlas. Register complete sentences to retain inflection.
const chapters=['Architecture','Land and climate','People and customs','Livelihoods'];
function gazette(id,name,local,lines){
  vocabulary(lines);
  const r=byId(id),city=r.capital;
  if(name){
    city.alias=slug(name);city.name=r.capitalName=name;
    localNames.set(city,[local,local]);
  }
  const [title,goods,history,description,...profile]=lines.trim().split('\n').map(row=>row.split('|')[0]);
  r.title=title;r.resources=goods;r.profile=profile;
  for(const [p,entry] of [[r,history],[city,description]]){
    p.text=entry;p.stories=lexicon[entry].slice(1);
  }
}
gazette('lamilis','Virenholm','Виренхольм',`
The forest of strategists|Лесное королевство стратегов|Стратегтердің орман патшалығы
Cedar, honey, medicinal herbs|Кедр, мёд, лечебные травы|Самырсын, бал, емдік шөптер
The war with Gir Armstorm made the forest labyrinths famous. Here a commander is judged by the paths an enemy never finds.|Во время войны с Гир Армштормом прославились лесные лабиринты Ламилиса. О мастерстве полководца здесь судят по тропам, которых враг так и не нашёл.|Гир Армшторммен соғыста Ламилистің орман лабиринттері әйгілі болды. Мұнда қолбасшының шеберлігін жау таба алмаған соқпақтарға қарап бағалайды.
At Virenholm the road turns just short of the cedar keep. From the forest maze, even the watchtowers look like part of the canopy.|В Виренхольме дорога сворачивает у самой крепости. Из лесного лабиринта даже дозорные башни кажутся частью кедровых крон.|Виренхольмде жол қамалға жетпей бұрылады. Орман лабиринтінен қарасаң, қарауыл мұнаралары да самырсынның ұшар басына ұқсайды.
Wooden bridges join winding lanes. Shrines and hidden forts of oak, cedar and dark stone have deep green and brown roofs.|Деревянные мостки связывают извилистые улицы. Среди деревьев укрыты святилища и крепости из тёмного камня, дуба и кедра под тёмно-зелёной и коричневой кровлей.|Ирек көшелерді ағаш көпірлер жалғайды. Қара тас, емен мен самырсыннан салынған киелі орындар мен қамалдардың қою жасыл, қоңыр шатырлары ағаш арасында жасырынған.
Frequent rain cools ancient forests. Mist settles over marshes, river ravines and hidden valleys.|Вековые леса хранят прохладу после частых дождей. Туман ложится на болота, речные овраги и потайные долины.|Жиі жауған жаңбырдан көне орман салқын. Батпақтарды, өзен жыралары мен жасырын аңғарларды тұман басады.
Hunters, foresters and trackers teach restraint and patience. The finest strategists know when to leave a forest untouched.|Охотники, лесники и следопыты воспитывают выдержку и дисциплину. Стратегов ценят за терпение, хитрость, точный расчёт и бережное отношение к лесу.|Аңшылар, орманшылар мен ізшілер ұстамдылық пен тәртіпке үйретеді. Стратегтің сабыры, айласы, дәл есебі және орманды аялауы бағаланады.
Timber merchants export rare woods and fine joinery. Families hunt, keep bees and gather healing herbs.|Мастера вывозят ценные породы древесины и резные изделия. Семьи охотятся, держат пасеки и собирают лекарственные травы.|Шеберлер бағалы ағаш пен оюлы бұйымдарды шетелге шығарады. Отбасылар аң аулап, ара өсіріп, емдік шөп тереді.
`);
gazette('gir-armstorm',null,null,`
Land of the fierce riders|Земля свирепых всадников|Айбарлы салт аттылар елі
Horses, saddles, leather, felt|Кони, сёдла, кожа, войлок|Жылқы, ер-тұрман, тері, киіз
The invasion of Lamilis left stories of blood flowers in the Valley of Death. Kitabba once belonged to this military power before gaining independence.|Со вторжением в Ламилис связаны предания о кровавых растениях Долины смерти. В прошлом этой военной державе принадлежали и земли Китаббы, позже получившей независимость.|Ламилиске жорық Ажал аңғарындағы қанды гүлдер туралы аңыздарда сақталған. Кейін тәуелсіздік алған Китабба да осы әскери державаның құрамында болған.
Caravans enter Arkon along the pens. The vast roof of the Hall of the Sky rises above the felt camps, with the stone garrison at its back.|Караваны входят в Аркон вдоль конных загонов. Над войлочным лагерем высится огромный купол Чертога Неба. За ним стоит каменный гарнизон.|Керуендер Арконға жылқы қораларының жанынан кіреді. Киіз үйлердің үстінен Аспан ордасының зор күмбезі көрінеді. Артында тас бекініс тұр.
Leather bindings hold felt domes and cones to wooden frames. Barracks and stables cluster around great tents. Permanent forts use clay and stone.|Кожаные ремни стягивают войлочные купола и конусы на деревянных каркасах юрт. К огромным шатрам примыкают конюшни и казармы. Постоянные крепости строят из камня и глины.|Киіз үйдің ағаш қаңқасы мен күмбезін қайыс бекітеді. Үлкен шатырлардың жанында ат қоралар мен казармалар бар. Тұрақты бекіністер тас пен саздан тұрғызылады.
Hot summers and severe winters sweep the steppe and semi-desert. Pastures stretch between scattered woods and lakes.|Знойное лето сменяется суровой зимой. В степи и полупустыне широкие пастбища тянутся между редкими лесами и озёрами.|Дала мен шөлейттің жазы ыстық, қысы қатал. Сирек ағаш тоғайлары мен көлдердің арасында кең жайылымдар жатыр.
Children learn riding and combat early. The proud clans distrust strangers, resist foreign rule and often settle disputes by force. They honour courage, the sky, nature and ancestral spirits.|Детей рано сажают в седло и учат бою. Гордые роды недоверчивы к чужеземцам, не терпят чужой власти и часто решают споры силой. Почитают отвагу, небо, природу и духов предков.|Балаларды ерте атқа мінгізіп, ұрысқа баулиды. Өр рулар жат жұртқа сенбейді, бөгде билікті мойындамайды, дауды көбіне күшпен шешеді. Ерлікті, аспанды, табиғат пен ата-баба рухын қастерлейді.
Nomadic herders supply mounts, leather and felt. Saddlers and caravan drivers trade along the pasture routes.|Кочевые скотоводы разводят и продают лошадей, выделывают кожу и валяют войлок. На пастбищных путях работают седельники и караванщики.|Көшпелі малшылар жылқы өсіріп сатады, тері илеп, киіз басады. Жайылым жолдарында ершілер мен керуеншілер еңбек етеді.
`);
gazette('kitabba','Sappiens','Саппиенс',`
Kingdom of reason|Королевство разума|Парасат патшалығы
Books, maps, scientific instruments|Книги, карты, научные приборы|Кітаптар, карталар, ғылыми аспаптар
The Wall of Liberation spans two cliffs in memory of independence from Gir Armstorm. The academy grants its students citizenship for the duration of their studies.|Стена Освобождения между двумя скалами хранит память об отделении от Гир Армшторма. Учащиеся Академии имени Китабба получают гражданство на весь срок обучения.|Екі жартасты жалғаған Азаттық қабырғасы Гир Армштормнан бөлінген кезді еске салады. Китабба атындағы академия шәкірттеріне оқу мерзіміне азаматтық береді.
The Avenue of the Wisest leads past statues of scholars and inventors to the Academy of Kitabba in Sappiens. The library and observatory face each other across the grounds.|В Саппиенсе Аллея Умнейших ведёт мимо статуй учёных и изобретателей к Академии имени Китабба. По разные стороны от неё стоят библиотека и обсерватория.|Саппиенсте Даналар аллеясы ғалымдар мен өнертапқыштар мүсіндерінің арасымен Китабба атындағы академияға апарады. Екі қапталында кітапхана мен обсерватория тұр.
Geometric avenues divide white stone and marble courts. Glass and bronze instruments turn above domes of blue, white and gold.|Прямые проспекты делят площади из белого камня и мрамора. Над синими, белыми и золотистыми куполами видны приборы из стекла и бронзы.|Түзу даңғылдар ақ тас пен мәрмәр алаңдарды бөледі. Көк, ақ және алтын күмбездердің үстінде шыны мен қоладан жасалған аспаптар көрінеді.
Cliffs bound the plateaus and broad valleys. A mild dry climate gives astronomers clear skies.|Скалы очерчивают границы горных плато и просторных долин. В мягком сухом климате небо часто ясно, и звёзды видны до горизонта.|Жартастар таулы үстірттер мен кең аңғарларды шектейді. Жұмсақ, құрғақ климаттың ашық аспаны жұлдыздарды бақылауға қолайлы.
Teachers and scientists enjoy high standing. Public debates welcome rival philosophies, and logic and discovery win prizes in open contests.|Учителей и учёных чтят за знания и открытия. В публичных спорах приветствуют разные философские школы, на научных состязаниях ценят логику доказательства.|Ұстаздар мен ғалымдардың орны жоғары. Ашық пікірталасқа түрлі философиялық мектептер қатысады. Ғылыми сайыста дәлел қисыны мен жаңалық бағаланады.
Foreign students study medicine, engineering and cartography. Workshops make paper, print books and sell inventions and scientific instruments.|Иностранцы приезжают учиться медицине, инженерии и картографии. Мастерские выпускают бумагу и книги, продают изобретения и научные приборы.|Шетелдік шәкірттер медицина, инженерия мен картографияны оқиды. Шеберханалар қағаз бен кітап шығарып, өнертабыстар мен ғылыми аспаптар сатады.
`);
gazette('baltimor','Airenhall','Айренхолл',`
Kingdom of stone and steel|Королевство камня и стали|Тас пен болат патшалығы
Ore, steel, tools, weapons|Руда, сталь, инструменты, оружие|Кен, болат, құрал-сайман, қару
Baltimor emerged from the division of Valdoria. Its mining towns extend deep underground, linked by tunnels to the royal forges.|Балтимор возник после раскола Вальдории. Под горными поселениями выросли целые шахтные города, связанные тоннелями с королевскими кузницами.|Балтимор Вальдория бөлінгенде пайда болды. Таудың астында тұтас кенші қалалары өсіп, жерасты жолдары оларды патша ұстаханаларымен жалғады.
In Airenhall a road climbs from the deep galleries to a basalt stronghold. Across the slope, the furnaces of the royal forges glow through the mountain dusk.|В Айренхолле дорога от штолен взбирается к базальтовой твердыне. На другом уступе сквозь горные сумерки светятся горны королевских кузниц.|Айренхоллда жол кеніштен базальт қамалға көтеріледі. Келесі кемерде ымыртта патша ұстаханаларының ошақтары жарқырайды.
Castles grow out of cliffs. Thick granite and basalt walls frame dark timber and iron beneath steep charcoal slate roofs.|Замки врезаны в скалы. Толстые стены сложены из гранита и базальта, перекрытия из тёмного дерева скреплены железом. Крутые крыши покрыты тёмно-серым сланцем.|Қамалдар жартасқа қашалған. Гранит пен базальт қабырғалар қалың, қара ағаш бөренелер темірмен бекітілген. Тік шатырларды сұр тақтатас жабады.
Cold rivers flow from snowy peaks and glacial lakes into deep gorges and valleys rich in metal ores.|От снежных вершин и ледниковых озёр холодные реки спускаются в ущелья и глубокие долины, богатые металлическими рудами.|Қарлы шыңдар мен мұздық көлдерден суық өзендер металл кеніне бай шатқалдар мен терең аңғарларға ағады.
Plain-spoken mining and smithing families prize endurance, hard work and mastery. Their signs honour the mountains, fire and earth.|В династиях кузнецов и рудокопов ценят прямоту, выносливость, труд и мастерство. Семейные знаки воздают почести горам, огню и земле.|Ұста мен кенші әулеттері туралықты, төзімділікті, еңбекті, шеберлікті бағалайды. Таңбалары тауды, от пен жерді құрметтейді.
Foundries refine ore for export. Smiths forge weapons, tools and iron fittings for builders.|Плавильни перерабатывают руду и вывозят металл. Кузнецы куют оружие, инструменты и крепёж для строителей.|Балқыту орындары кен өңдеп, металл экспорттайды. Ұсталар қару, құрал-сайман және құрылысқа қажет бөлшектер соғады.
`);gazette('obelisk','Veleris','Велерис',`
The trading empire|Торговая империя|Сауда империясы
Jewellery, textiles, caravan trade|Украшения, ткани, караванная торговля|Зергерлік бұйымдар, мата, керуен саудасы
After parting from Valdoria, Obelisk grew into the wealthiest trading state in Ruvilion. River barges meet overland caravans at its markets.|После отделения от Вальдории Обелиск стал богатейшим торговым государством Рувилиона. На его рынках сходятся речные и сухопутные караваны.|Вальдориядан бөлінген соң Обелиск Рувилионның ең бай сауда мемлекетіне айналды. Базарларында өзен мен құрлық керуендері тоғысады.
Barges unload at the Great Port Market in Veleris. Cross the canals to find the silk merchants and the bronze counters of the exchange.|Баржи разгружают у Великого портового рынка Велериса. За мостами через каналы начинаются шёлковые ряды и бронзовые прилавки менял.|Велеристе баржалар Ұлы айлақ базарында жүк түсіреді. Каналдардың арғы бетінде жібек саудагерлері мен ақша айырбастайтын қола сөрелер бар.
Sandstone and brick mansions rise above marble arcades. Bronze glints on galleries beneath turquoise, green and terracotta roofs.|Над мраморными аркадами высятся купеческие особняки из песчаника и кирпича. На галереях под бирюзовыми, зелёными и терракотовыми крышами поблёскивает бронза.|Мәрмәр аркадалардың үстінде құмтас пен кірпіштен салынған саудагерлер үйлері бой көтереді. Көгілдір, жасыл және қызыл күрең шатырлардың астында қола жарқырайды.
The warm temperate valleys open onto sea bays. Navigable rivers carry goods across the caravan plains.|В тёплом умеренном климате речные долины выходят к морским бухтам. Судоходные реки пересекают равнинные торговые пути.|Жылы қоңыржай өлкеде өзен аңғарлары теңіз шығанақтарына шығады. Кеме жүретін өзендер жазықтағы сауда жолдарын кесіп өтеді.
Many languages and faiths share the market. Merchants prize diplomacy, enterprise and practical judgement. A good name carries as much weight as a full purse.|На рынках соседствуют разные языки, культуры и верования. Купцы ценят предприимчивость, дипломатию и практичность. Доброе имя весит столько же, сколько полный кошель.|Базарда түрлі тіл, мәдениет пен дін тоғысады. Саудагерлер іскерлікті, мәмілегерлік пен ұтымдылықты бағалайды. Абырой байлықтай қымбат.
Banks and money changers finance international caravans. Customs duties support the quays near the jewellers, weavers and craft guilds.|Банки и менялы финансируют международные перевозки. С торговых пошлин содержат причалы у кварталов ювелиров, ткачей и ремесленников.|Банктер мен айырбас орындары халықаралық тасымалды қаржыландырады. Сауда бажымен зергерлер, тоқымашылар мен қолөнершілер маңындағы айлақтар күтіледі.
`);
gazette('fertilium',null,null,`
Land of plenty|Земля изобилия|Молшылық елі
Grain, fruit, vegetables, wine|Зерно, фрукты, овощи, вино|Астық, жеміс, көкөніс, шарап
Fertilium is the breadbasket of Ruvilion. Its harvest roads lead past granaries and mills to the Great Garden in Mirtan.|Фертилиум — главная житница Рувилиона. Мимо мельниц и зернохранилищ урожай везут в Миртан, к Великому саду.|Фертилиум — Рувилионның басты астық өлкесі. Жиналған өнім диірмендер мен қоймалардан өтіп, Миртандағы Ұлы баққа жеткізіледі.
Beyond the Great Garden, Mirtan opens into farmyards and orchards. Near the harvest temple, travellers stop at the famous Ferti snack house.|За Великим садом Миртана открываются усадьбы и плодовые сады. Рядом с храмом урожая путники останавливаются в знаменитой закусочной «Ферти».|Миртандағы Ұлы бақтың ар жағында қоныстар мен жеміс бақтары жатыр. Өнім ғибадатханасының жанындағы әйгілі «Ферти» дәмханасына жолаушылар аялдайды.
Light stone, clay, brick and timber surround open courtyards. Vines climb towards orange, red and golden tiles. Carved plants adorn temple walls.|Светлый камень, глина, кирпич и дерево обрамляют открытые дворы. Лозы тянутся по фасадам к красной, оранжевой и золотистой черепице. Храмы украшены растительной резьбой.|Ашық аулаларды ақшыл тас, саз, кірпіш пен ағаш қоршаған. Жүзім қызыл, қызғылт сары, алтын түсті шатырға өрлейді. Ғибадатханалар өсімдік оюымен безендірілген.
Broad rivers feed warm black-earth plains of vineyards, fruit trees and meadows.|Полноводные реки питают тёплые чернозёмные равнины с виноградниками, фруктовыми садами и лугами.|Мол сулы өзендер жүзімдік, жеміс бағы мен шалғыны бар жылы қара топырақты жазықтарды суарады.
Family recipes follow the seasons. Harvest feasts honour fertility and farm labour, though discrimination still divides society.|Семейные рецепты следуют смене сезонов. На праздниках урожая чтят плодородие земли и труд земледельцев. В обществе сохраняется проблема дискриминации.|Отбасылық ас мәзірі жыл мезгіліне қарай өзгереді. Егін тойында жердің құнарын, диқан еңбегін дәріптейді. Қоғамда кемсіту мәселесі сақталған.
Farmers raise livestock, make wine and export grain, fruit and vegetables through the food markets.|Скотоводы, виноделы и земледельцы поставляют на продовольственные рынки мясо, вино, зерно, овощи и фрукты для вывоза за рубеж.|Малшылар, шарапшылар мен диқандар сыртқа сатылатын ет, шарап, дән, көкөніс пен жемісті азық-түлік базарларына жеткізеді.
`);
gazette('valdoria',null,null,`
Cradle of civilisation|Колыбель цивилизации|Өркениет бесігі
Stone, oak, livestock, fine crafts|Камень, дуб, скот, предметы роскоши|Тас, емен, мал, сәндік бұйымдар
Valdoria is the oldest kingdom in Ruvilion and the ancestral homeland of Obelisk and Baltimor. The tombs of the first rulers stand near the ancient palace.|Вальдория — древнейшее королевство Рувилиона, историческая родина Обелиска и Балтимора. Рядом с древним дворцом стоят усыпальницы первых правителей.|Вальдория — Рувилионның ең көне патшалығы, Обелиск пен Балтимордың тарихи отаны. Ежелгі сарай жанында алғашқы билеушілердің кесенелері тұр.
A procession enters Valdenburg over the arched bridge. Beyond the gates its narrow route opens into the parade square below the royal palace.|В Вальденбург торжественные процессии входят по арочному мосту. За воротами узкая улица выводит на парадную площадь у подножия королевского дворца.|Салтанатты шеру Вальденбургке аркалы көпірмен кіреді. Қақпадан кейін тар көше патша сарайының алдындағы алаңға шығады.
White limestone, marble, sandstone and oak support palaces and cathedrals. Tiered walls and tall towers rise above red and burgundy tiles.|Дворцы и соборы возводят из белого известняка, мрамора, песчаника и дуба. Над красной и бордовой черепицей поднимаются ярусы городских стен и высокие башни.|Сарайлар мен соборлар ақ әктас, мәрмәр, құмтас пен еменнен салынады. Қызыл және күрең жабындардың үстінен көп қабатты қорғандар мен биік мұнаралар көрінеді.
Four distinct seasons colour the green plains, hills and mixed forests between great rivers and countless lakes.|Четыре времени года сменяют друг друга на зелёных равнинах и холмах. Между большими реками и множеством озёр растут смешанные леса.|Жасыл жазық пен төбелерде төрт маусым айқын сезіледі. Үлкен өзендер мен көп көлдің арасында аралас орман өседі.
Families take pride in their lineage. Historical festivals bring the crown, knights and noble houses together to honour their ancestors.|Семьи гордятся происхождением и хранят родословные. На исторических праздниках в честь предков торжественно чествуют монарха, рыцарство и знатные дома.|Отбасылар тегін мақтан тұтып, шежіресін сақтайды. Бабаларды еске алатын тарихи мейрамдарда патшаға, рыцарьлар мен ақсүйек әулеттерге құрмет көрсетіледі.
Farms and cattle sustain the realm. Quarries and logging camps supply craftsmen who make luxury goods for the court.|Земледельцы и скотоводы кормят королевство. Каменоломни и лесозаготовки снабжают ремесленников, которые делают предметы роскоши для двора.|Диқан мен малшы елді асырайды. Тас карьерлері мен ағаш кесушілер сарайға сәндік заттар жасайтын шеберлерді материалмен қамтиды.
`);
gazette('oxland',null,null,`
Lords of the sea|Властители морей|Теңіз әміршілері
Ships, fish, sailcloth, rope|Корабли, рыба, парусина, канаты|Кеме, балық, желкен мата, арқан
Generations of seafarers built great shipyards in sheltered fjords. Monumental figures at the harbour keep the memory of the first voyages.|Поколения мореходов строили верфи в защищённых фьордах. Монументальные изваяния у гавани хранят память о первых плаваниях.|Теңізшілердің талай ұрпағы ықтасын фьордтарда кеме жасаған. Айлақтағы алып мүсіндер алғашқы сапарларды еске салады.
The ruler’s great hall, tavern and arena form one complex in Helgard. From its doors a path leads past the seafarers’ statues to the shipyards.|Чертоги властителя Хельгарда соединены с таверной и ареной. От дверей мимо статуй мореплавателей спускается дорога к верфям.|Хельгард билеушісінің сарайы таверна мен аренаға жалғасқан. Есіктен теңізшілер мүсіндерінің жанымен кеме жасайтын орындарға жол түседі.
Dark timber, iron and natural stone form long halls with steep ridges and carved gables. Beacons and port defences guard the approaches.|Длинные чертоги из тёмного дерева, железа и дикого камня венчают крутые крыши с резными фронтонами. Вход в гавань охраняют маяки и портовые укрепления.|Қара ағаш, темір мен табиғи тастан салынған ұзын сарайлардың тік шатырлары оюмен безенген. Айлақ аузын маяктар мен бекіністер күзетеді.
Strong winds and storms sweep the cool rocky islands. Deep natural harbours shelter ships inside the fjords.|Морские ветры и частые штормы приносят прохладу на скалистые острова. В глубине фьордов суда укрываются в естественных гаванях.|Теңіз желі мен жиі дауылдар жартасты аралдарға салқын әкеледі. Фьордтардың түбіндегі табиғи айлақтар кемелерге пана.
Independent sailors honour the ocean and their ancestors with feasts, sea legends, heroic songs and contests of courage.|Независимые мореходы чтят океан и предков. На пирах звучат морские легенды и сказания о героях, в состязаниях испытывают отвагу.|Еркін теңізшілер мұхит пен ата-бабаларын қастерлейді. Тойда теңіз аңыздары мен батырлар жыры айтылып, сайыста ерлік сыналады.
Fishing and overseas freight keep the yards busy. Shipwrights work alongside sailmakers, ropewalks and makers of ship fittings.|Рыбакам и перевозчикам заморских грузов нужны новые суда. Рядом с верфями плетут канаты, шьют паруса и делают корабельные детали.|Балықшылар мен теңізбен жүк тасушыларға жаңа кеме қажет. Кеме жасайтын орындардың жанында арқан есіп, желкен тігіп, кеме бөлшектерін жасайды.
`);
vocabulary(`
Houses in view|Жилые дома на плане|Жоспардағы үйлер
Bridges|Мосты|Көпірлер
`);
// Towns and villages share customs with their own realm. Count only
// residential parcels in the scene, independently of workbook headcounts.
const localScenes=`
Foresters read the grain in cedar markers to find their way.|Лесники находят дорогу по рисунку волокон на кедровых столбах.|Орманшылар жолды самырсын діңгектерінің өрнегінен таниды.
Herbs dry under the eaves above the damp ground.|Лечебные травы сушат под свесами крыш, подальше от сырой земли.|Емдік шөптерді сыз жерден жоғары, шатырдың астында кептіреді.
Riders keep wide paths open for returning herds.|Между шатрами оставляют широкие проходы для табунов.|Жылқы үйіріне шатырлар арасынан кең жол қалдырады.
Every saddle carries the mark of the family that cut the leather.|На каждом седле стоит знак семьи, выделавшей кожу.|Әр ерде теріні илеген отбасының таңбасы бар.
Pupils measure the noon shadow against notches in the paving.|Ученики сверяют полуденную тень с насечками на каменных плитах.|Шәкірттер тал түстегі көлеңкені тасқа салған кертіктермен салыстырады.
Teachers lead their pupils outside at dusk to chart the first stars.|В сумерках учителя выводят учеников на улицу наносить на карту первые звёзды.|Іңірде ұстаздар шәкірттерін далаға шығарып, алғашқы жұлдыздарды картаға түсіреді.
A hammer on an iron rail signals the change of shifts.|Смену в шахтах отмечают ударом молота по подвешенному рельсу.|Шахтадағы ауысым басталғанда ілулі темірді балғамен соғады.
Young smiths learn to stamp the family seal before forging their first tool.|Юные кузнецы учатся ставить родовое клеймо ещё до того, как выкуют первый инструмент.|Жас ұсталар алғашқы құралын соқпай тұрып әулет таңбасын басуды үйренеді.
At dawn money changers chalk exchange rates above their doors.|На рассвете менялы мелом пишут над дверями курсы монет далёких королевств.|Таңда ақша айырбастаушылар есік үстіне алыс елдер ақшасының бағамын бормен жазады.
The colour of each awning tells travellers what is for sale.|По цвету навеса путник узнаёт, чем торгуют в лавке.|Жолаушы дүкенде не сатылатынын бастырманың түсінен біледі.
The first flour of the harvest is shared among the bakeries.|Первую муку нового урожая делят между всеми пекарнями улицы.|Жаңа өнімнің алғашқы ұнын барлық наубайханаға бөліп береді.
Growers hang sprigs over the gate whenever a new variety ripens.|Когда поспевает новый сорт плодов, садоводы вывешивают веточки над воротами.|Жемістің жаңа сұрыбы піскенде бағбандар қақпаға бұтақ іледі.
On feast days the oldest family banners fly from the upper windows.|В дни торжеств семьи вывешивают из верхних окон старинные родовые знамёна.|Мерекеде отбасылар жоғарғы терезелеріне көне әулет туларын іледі.
The founding year of each house is carved over its oak door.|На дубовой притолоке над входом вырезают год основания рода.|Емен маңдайшаға әулеттің бастау алған жылын қашап жазады.
Shipwrights carve the names of lost ships into the ridge beams of their halls.|На коньках чертогов корабелы вырезают имена погибших кораблей.|Кеме шеберлері сарайдың төбе арқалығына апатқа ұшыраған кемелердің атын ояды.
At the evening feast the oldest sailor tells of the first voyage across the strait.|На вечернем пиру старший моряк рассказывает о предке, первым пересёкшем пролив.|Кешкі тойда қарт теңізші бұғазды бірінші кесіп өткен бабасы туралы айтады.
`;
const vignettes=localScenes.trim().split('\n').map(row=>row.split('|'));
for(const [i,r] of realms.entries())for(const p of r.places){
  if(p.type!=='Village'&&p.type!=='City')continue;
  const scene=vignettes[i*2+(makeRandom('story/'+p.id)()>.5?1:0)];
  p.text=scene[0];p.stories=scene.slice(1);
}
