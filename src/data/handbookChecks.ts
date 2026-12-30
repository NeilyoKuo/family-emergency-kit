import { SafetyCheckItem } from '../types';

export const HOME_SAFETY_CHECKLIST: SafetyCheckItem[] = [
  // ==================== 客廳與廚房 (P.100-101) ====================
  {
    id: 'lk-pendant-light',
    group: 'living_kitchen',
    title: '吊掛式照明器具加裝鏈條防搖晃',
    detail: '針對週期長地震的緩慢劇烈搖晃，吊燈與燈具以鏈條或鋼索加固，避免砸落。',
    toolHint: '鏈條／防墜鋼索',
    handbookRef: 'P.097, P.100',
  },
  {
    id: 'lk-tv-stand',
    group: 'living_kitchen',
    title: '電視底座固定防移帶，電視櫃固定牆壁並防滑',
    detail: '電視底座用裝卸式防移帶固定於電視櫃；電視櫃用 L 型五金件鎖牆，腳部加防滑黏貼墊。',
    toolHint: '防移帶＋L 型五金件＋凝膠黏貼座',
    handbookRef: 'P.100',
  },
  {
    id: 'lk-appliances',
    group: 'living_kitchen',
    title: '微波爐、電鍋、烤箱等廚房家電防滑固定',
    detail: '家電底部貼凝膠黏貼墊並用防移帶固定於層架上，電器櫃亦以 L 型五金件固定於牆面。',
    toolHint: '凝膠黏貼座＋防移帶',
    handbookRef: 'P.100',
  },
  {
    id: 'lk-table-chairs',
    group: 'living_kitchen',
    title: '餐桌與椅子腳部加裝防滑墊',
    detail: '未靠牆放置的桌椅在強震時容易高速滑移撞人，裝設防滑墊降低移動風險。',
    toolHint: '桌椅防滑墊',
    handbookRef: 'P.097, P.100',
  },
  {
    id: 'lk-cupboard',
    group: 'living_kitchen',
    title: '餐具櫃固定牆壁、玻璃門貼防飛散安全膜',
    detail: '擺放方向確保即使翻倒也不會堵住避難路線，並於玻璃面貼上防碎飛散薄膜。',
    toolHint: 'L 型五金件＋防碎玻璃膜',
    handbookRef: 'P.101',
  },
  {
    id: 'lk-drawers-wallcabinets',
    group: 'living_kitchen',
    title: '抽屜與上層吊櫃安裝彈簧鎖／防敞開扣具',
    detail: '避免強震搖晃時抽屜滑出絆倒人，或高處碗盤、調味罐飛出砸傷家人。',
    toolHint: '安全彈簧鎖／防開扣',
    handbookRef: 'P.101',
  },
  {
    id: 'lk-fridge',
    group: 'living_kitchen',
    title: '冰箱用固定帶連接牆壁，頂部不放重物',
    detail: '冰箱擺放於不妨礙逃生的位置，頂部切勿堆放微波爐或重型鍋具。',
    toolHint: '冰箱防傾倒固定帶',
    handbookRef: 'P.101',
  },
  {
    id: 'lk-corridor-clear',
    group: 'living_kitchen',
    title: '玄關、出入口與走廊保持淨空無雜物',
    detail: '生活空間減少多餘家具，確保聽見地震警報時能迅速前往無掉落物的安全區域。',
    toolHint: '動線淨空原則',
    handbookRef: 'P.095',
  },

  // ==================== 臥室與小二女童房 (P.102-103) ====================
  {
    id: 'bc-bed-wall',
    group: 'bedroom_child',
    title: '床鋪附近牆面與天花板不懸掛鏡框、掛鐘或重物',
    detail: '確認主臥與小二女童床頭上方無易掉落擺飾，床腳加裝防滑黏貼墊。',
    toolHint: '淨空睡眠區＋防滑墊',
    handbookRef: 'P.102',
  },
  {
    id: 'bc-window-film',
    group: 'bedroom_child',
    title: '臥室與女童房窗戶貼上防碎玻璃飛散膜',
    detail: '降低強震導致窗框變形、玻璃爆裂噴濺到床鋪的割傷風險（夜間亦建議拉上厚窗簾）。',
    toolHint: '防碎飛散薄膜',
    handbookRef: 'P.099, P.102',
  },
  {
    id: 'bc-caster-furniture',
    group: 'bedroom_child',
    title: '帶腳輪的書櫃／推車平時鎖上輪鎖並加托盤',
    detail: '不移動時務必鎖住腳輪、墊上腳輪托盤，並以防移帶連接牆面。',
    toolHint: '腳輪托盤＋防移帶',
    handbookRef: 'P.097, P.102',
  },
  {
    id: 'bc-stacked-boxes',
    group: 'bedroom_child',
    title: '堆疊式收納箱與上下分體書櫃以五金件連接固定',
    detail: '上下層箱櫃需互相連結並固定於牆壁，頂部不堆放硬質玩具或重物。',
    toolHint: '上下連接五金件',
    handbookRef: 'P.103',
  },
  {
    id: 'bc-wardrobe-door',
    group: 'bedroom_child',
    title: '衣櫃、書櫃倒下不會擋住房門，並用支柱與門吸固定',
    detail: '無法鑽牆時，可採「頂天立地支柱＋前下方門吸楔子（使櫃體微向牆面傾斜）」組合增強穩定度。',
    toolHint: '頂天立地支柱＋門吸楔子',
    handbookRef: 'P.096, P.103',
  },

  // ==================== 地震防火與電・氣・水總開關 (P.109-112) ====================
  {
    id: 'fu-extinguisher-alarm',
    group: 'fire_utilities',
    title: '已備妥住宅用滅火器與住警器，並確認效期與電量',
    detail: '滅火器放置廚房／玄關易取處；臥室與廚房住警器定期按壓測試鈕確認鳴響正常。',
    toolHint: '滅火器＋住警器',
    handbookRef: 'P.110',
  },
  {
    id: 'fu-breaker-elcb',
    group: 'fire_utilities',
    title: '確認分電盤裝有漏電斷路器，評估加裝感震斷路器',
    detail: '地震三大起火主因之一是「恢復通電時的通電火災」，漏電與感震斷路器能自動切電防火。',
    toolHint: '漏電保護器／感震斷路器',
    handbookRef: 'P.110–111',
  },
  {
    id: 'fu-cords-plugs',
    group: 'fire_utilities',
    title: '電線不鋪在地毯或家具下方，未使用電器拔除插頭',
    detail: '避免重壓造成電線絕緣破損短路；電器旁不放置魚缸、水槽或花瓶防濺水漏電。',
    toolHint: '用電安全檢查',
    handbookRef: 'P.111',
  },
  {
    id: 'fu-gas-stove',
    group: 'fire_utilities',
    title: '瓦斯爐周邊淨空無易燃物，瓦斯軟管無老化龜裂',
    detail: '使用桶裝瓦斯者須以鏈條固定防翻倒；天然氣用戶確認微電腦瓦斯表功能正常。',
    toolHint: '瓦斯安全檢查',
    handbookRef: 'P.111',
  },
  {
    id: 'fu-shutoff-locations',
    group: 'fire_utilities',
    title: '全家人皆清楚「電源總開關、瓦斯總閥、自來水總閥」位置與關閉方式',
    detail: '避難離開家前務必拉下電路總斷路器、關閉瓦斯總閥與水管總開關，防止復電復氣釀災。',
    toolHint: '可記錄於防災聯絡卡',
    handbookRef: 'P.112',
  },
  {
    id: 'fu-evac-stairs',
    group: 'fire_utilities',
    title: '大樓梯間、安全門與逃生走道無堆放易燃雜物',
    detail: '停電時禁止搭乘電梯，務必保持樓梯間暢通以利攜帶避難包與孩子徒步下樓。',
    toolHint: '公寓大樓對策',
    handbookRef: 'P.111, P.125',
  },

  // ==================== 室外避難與家庭會議演練 (P.114-135) ====================
  {
    id: 'op-shelter-diff',
    group: 'outdoor_plan',
    title: '確認並區分「臨時集合場所」與「避難收容所」位置',
    detail: '第一時間先至附近公園／國小操場（臨時集合場所）觀察安全；若住家受損無法居住再前往指定避難收容所。',
    toolHint: '防災地圖確認',
    handbookRef: 'P.115',
  },
  {
    id: 'op-walk-route',
    group: 'outdoor_plan',
    title: '帶小二女童實際步行走一次避難路線並辨識危險處',
    detail: '留意沿途老舊圍牆、玻璃帷幕、招牌、狹窄巷弄與積水／土壤液化潛勢區，找出最安全路線。',
    toolHint: '實地步行演練',
    handbookRef: 'P.114, P.118–119',
  },
  {
    id: 'op-family-meeting',
    group: 'outdoor_plan',
    title: '召開家庭防災會議：分配職責與上下學／上班走散約定',
    detail: '約定地震發生在平日白天（爸媽上班、孩子上小學）時，由誰先去學校接女兒、手機不通時如何透過 1991 與外縣市親友報平安。',
    toolHint: '家庭防災會議',
    handbookRef: 'P.122, P.128',
  },
  {
    id: 'op-backpack-drill',
    group: 'outdoor_plan',
    title: '讓小二女童實際試背避難包走 5 分鐘，並練習吹哨子與關火保護頭',
    detail: '檢驗女童背包重量是否輕鬆（≤ 2 kg），確認她能自行打開水瓶、知道聯絡卡與哨子位置。',
    toolHint: '親子防災演練',
    handbookRef: 'P.130–135',
  },
  {
    id: 'op-neighbors',
    group: 'outdoor_plan',
    title: '平時與鄰居打招呼、認識大樓管委會與社區防災據點',
    detail: '災害發生第一時間最能互相伸出援手的是鄰居；也留意社區內是否有需協助的長輩或弱勢住戶。',
    toolHint: '鄰里防災網絡',
    handbookRef: 'P.124–125',
  },
  {
    id: 'op-offline-map',
    group: 'outdoor_plan',
    title: '爸媽手機已預先下載「離線地圖」',
    detail: '預載 Google 離線地圖、CoMaps 或綠野遊蹤住家周邊圖資，大地震基地台斷訊時僅靠 GPS 仍能導航避難。',
    toolHint: '離線導航備援',
    handbookRef: '台灣實戰建議',
  },
  {
    id: 'op-battery-humidity',
    group: 'outdoor_plan',
    title: '避難包置於室內陰涼離地處，乾電池已拆下分裝防漏液',
    detail: '避開潮濕貼地牆角發霉與夏天破 50°C 的車內／頂樓；固定於每年 3 月與 9 月（921 防災日／開學）開包檢查。',
    toolHint: '台灣氣候防潮避坑',
    handbookRef: '台灣實戰建議',
  },
];

export const PACKING_ZONES = [
  {
    zone: '頂袋／外側／肩帶',
    badge: '3 秒伸手可拿',
    badgeClass: 'bg-terra-100 text-terra-600',
    items: '高音哨（直接掛胸前肩帶）、頭燈／手電筒、耐磨防滑手套、外傷急救包與常備藥',
    tip: '黑暗停電摸黑也能第一時間取出止血、照明與呼救。',
  },
  {
    zone: '中層緊貼背部',
    badge: '穩重心最省力',
    badgeClass: 'bg-sky-100 text-sky-800',
    items: '500ml 小瓶裝水×2–3（取代易滾動的 2000ml 大瓶）、行動濾水吸管、高熱量即食乾糧',
    tip: '最重的物品貼近脊椎擺放，下樓梯與長途步行不拉垮重心。',
  },
  {
    zone: '貼背內暗袋',
    badge: '雙層防水防竊',
    badgeClass: 'bg-amber-100 text-amber-800',
    items: '身分證／健保卡影本、全家合照、百元鈔與十元硬幣、行動電源與充電線',
    tip: '務必使用透明雙層防水夾鏈袋封裝，防止豪雨或水瓶滲漏泡湯。',
  },
  {
    zone: '背包最底層',
    badge: '輕量不急用',
    badgeClass: 'bg-sage-100 text-sage-700',
    items: '捲裝替換衣物、免水壓縮內褲與壓縮襪、太空保暖毯、兩截式雨衣',
    tip: '衣物用捲的或壓縮款最省空間，全數分裝透明夾鏈袋防潮不散落。',
  },
];

export const TW_STORAGE_PITFALLS = [
  {
    title: '絕不放蠟燭與需沸水泡麵',
    desc: '震後恐有瓦斯外洩，點蠟燭極易起火；鐵罐頭與泡麵留給居家儲備，逃生包只放開袋即食乾糧。',
  },
  {
    title: '電池務必拆下另裝夾鏈袋',
    desc: '台灣濕熱，手電筒與收音機長期裝著乾電池極易漏液腐蝕報銷，拆裝分袋最保險。',
  },
  {
    title: '遠離 50°C 車內與潮濕牆角',
    desc: '高溫會讓食品變質、電池短命；貼地靠牆易發霉，應放玄關陰涼通風層架上離地收納。',
  },
  {
    title: '3 月＆9 月固定開包輪替',
    desc: '對齊 3 月春防與 9 月（921 防災日／國小開學）換水糧、幫行動電源補電、更新女童衣鞋尺碼。',
  },
];

export const BACKPACK_RECOMMENDATIONS = [
  {
    role: '爸爸（主負重包）',
    liters: '30L ～ 35L',
    weightLimit: '負重上限 7–10 kg',
    accentClass: 'border-terra-100 bg-terra-50/40',
    badgeClass: 'bg-terra-100 text-terra-600',
    topPick: '省力背重：MH100 35L（約 $1,299，厚腰帶＋背架）',
    nhPick: '收納神包：NH Escape 500 32L 拉鍊款（約 $1,749）',
    budgetPick: '平價入門：NH Arpenaz 100 30L（約 $599）',
    reason: '分攤全家飲水、急救箱、濾水器與工具。若負重超過 8 kg 優先選 MH100（有厚腰帶）；若重多隔層快取與平時旅遊共用，選 NH Escape 500 32L。',
  },
  {
    role: '媽媽（副主包）',
    liters: '20L ～ 25L',
    weightLimit: '負重上限 5–7 kg',
    accentClass: 'border-sage-100 bg-sage-50/40',
    badgeClass: 'bg-sage-100 text-sage-700',
    topPick: '收納首推：NH Escape 500 23L 拉鍊款（約 $1,299）',
    nhPick: '背負省力：MH100 20L（約 $999，含背板腰帶）',
    budgetPick: '平價入門：NH Arpenaz 100 20L（約 $449）',
    reason: '裝個人水糧、生理用品與衛生組，20–23L 輕巧不卡大腿、方便空出雙手牽小二女兒。NH Escape 500 貝殼式大開口找東西最快！',
  },
  {
    role: '小二女童（7–8 歲）',
    liters: '10L ～ 15L',
    weightLimit: '嚴守上限 ≤ 2 kg',
    accentClass: 'border-rose-200 bg-rose-50/40',
    badgeClass: 'bg-rose-100 text-rose-700',
    topPick: '有胸扣首推：MH300 15L 兒童款（約 $349）',
    nhPick: '超值輕巧：NH100 / NH120 10L（約 $199）',
    budgetPick: '提醒：10L 款無胸扣，可另加購通用胸扣帶防滑肩',
    reason: 'MH300 專為兒童肩寬設計、附胸扣跑步不滑肩，可順便放防災頭套並用到高年級（裝 6 分滿、嚴守 ≤ 2 kg）。',
  },
];

export const NH_VS_MH_COMPARISON = [
  {
    series: 'NH Escape 500（拉鍊全開款）',
    tag: '都市避難最推',
    tagClass: 'bg-terra-100 text-terra-600',
    summary: '貝殼式大開口＋十多個隔層，黑暗中 3 秒取物、平時出遊也能背；無厚腰帶與防雨套（建議另配亮色防水套，負重控在 8 kg 內，優先選拉鍊款勝過卷蓋款）。',
  },
  {
    series: 'NH Arpenaz 100 / NH120',
    tag: '全家最高 CP 值',
    tagClass: 'bg-sage-100 text-sage-700',
    summary: '30L＋20L＋10L 三咖合計 $1,250 有找、極輕量且 10 年保固，放玄關純備災最無痛；隔層單純，務必搭配透明夾鏈袋分裝（另注意：保冷款 NH Arpenaz 500 較佔空間，無保冷藥品需求不建議）。',
  },
  {
    series: 'MH100 / MH300（山地健行）',
    tag: '重裝省力＆兒童胸扣',
    tagClass: 'bg-sky-100 text-sky-800',
    summary: '大人 MH100 具通風背架與厚襯墊腰帶，背 8–10 kg 長途撤離最不傷肩；兒童 MH300 15L 自帶胸扣與兒童版型，與爸媽的 NH 包混搭也很合適。',
  },
];

export const BACKPACK_BUYING_TIPS = [
  '胸扣與腰帶不可少：女童包必備胸扣防滑肩；大人背重物（>8 kg）選有襯墊腰帶的 MH 系列，中輕量快取選 NH Escape 500。',
  '現場試背不撞腿：寬度約與肩同寬、調緊背帶後底部不撞大腿後側；逃生包不建議超過 40L 以免塞過重。',
  '亮色辨識與防水套：女童挑亮色系方便人群中辨識；NH 系列多無內建防雨套，大人深色包記得加購 20–40L 亮色防水套。',
  '迪卡儂順手補齊：LED 頭燈（FORCLAZ）、太空保暖毯、兩截式雨衣、高音求救哨、速乾毛巾與軟水袋。',
];

export const ANTI_TIP_TOOLS = [
  { name: 'L 型五金件（向下安裝）', desc: '用螺絲將家具固定於牆面，「向下式安裝」強度最高。' },
  { name: '頂天立地支柱＋門吸楔子', desc: '無法鑽牆時，上方撐支柱、前下方塞楔子使櫃體微靠牆，雙重強化。' },
  { name: '凝膠黏貼座（防滑墊）', desc: '貼於電視、微波爐、桌椅腳底部，有效吸收搖晃與防滑移。' },
  { name: '防移固定帶／腳輪托盤', desc: '連接牆面與冰箱／帶輪家具，平時鎖上輪鎖避免高速滑衝。' },
  { name: '防碎玻璃飛散薄膜', desc: '貼於窗戶與餐具櫃玻璃，破裂時碎片不易噴濺割傷赤腳與孩子。' },
  { name: '吊燈防晃鏈條與抽屜鎖', desc: '防止吊燈劇烈擺盪砸落，並阻止抽屜滑出與高處碗盤飛出。' },
];

export const STORAGE_FIVE_TIPS = [
  {
    num: '01',
    title: '冰箱就是第一座儲備倉庫',
    detail: '停電時照順序吃：先吃「冷凍室」→ 再吃「冷藏室」→ 最後吃「常溫儲備」，可延長多天糧食！',
  },
  {
    num: '02',
    title: '生活用水與飲用水同樣關鍵',
    detail: '停水最困擾的是無法沖洗。颱風警報或停水警戒前先把浴缸與儲水桶放滿生活用水。',
  },
  {
    num: '03',
    title: '卡式爐＋熱水＝救命關鍵',
    detail: '全電化住宅或停氣時連熱水都煮不了；只要有卡式爐與瓦斯罐，泡麵、調理包、熱飲都能吃。',
  },
  {
    num: '04',
    title: '日常儲備（Rolling Stock）最持久',
    detail: '不需買平常不吃的軍用乾糧，而是把家人愛吃的米、麵、罐頭、保久乳「多買一些、吃舊補新」。',
  },
  {
    num: '05',
    title: '別忘了非食品也有有效期限',
    detail: '不只水與食物，乾電池、常備藥、一次性暖暖包、住宅滅火器皆有使用期限，每半年一併盤點！',
  },
];

export interface FamilyQuizItem {
  qNum: string;
  question: string;
  answer: string;
  ref: string;
}

export const FAMILY_QUIZ_ITEMS: FamilyQuizItem[] = [
  {
    qNum: 'Q1',
    question: '什麼是「日常儲備（Rolling Stock）」？',
    answer: '平時多買一些家裡本來就會吃用的食品和日用品，按照期限先進先出地日常消耗，快用完前再補貨，讓家中永遠保持略多存量。',
    ref: '手冊 P.085',
  },
  {
    qNum: 'Q2',
    question: '緊急避難包（可攜帶應急袋）應該放在哪裡比較好？',
    answer: '放在玄關附近、臥室床旁、置物架或車內等「即使房子受損搖晃也能快速拿到」的地方，切忌塞進深處儲藏櫃底層。',
    ref: '手冊 P.090',
  },
  {
    qNum: 'Q3',
    question: '地震造成家具翻倒，除了壓傷人之外，還可能引起什麼二次災害？',
    answer: '家具或易燃物翻倒掉落到火爐、電暖器上引發火災，或翻倒堵塞房門與走廊造成無法逃生。',
    ref: '手冊 P.095',
  },
  {
    qNum: 'Q4',
    question: '在家裡為了避免地震被家具砸傷，應該做什麼對策？',
    answer: '盡量不在睡眠區與動線堆放家具；用 L 型五金件鎖牆（或支柱＋門吸楔子）、家電加防滑墊、窗戶貼防碎玻璃膜，床頭不掛重物。',
    ref: '手冊 P.096–103',
  },
  {
    qNum: 'Q5',
    question: '避難離開家門前，為了防止地震後發生「通電火災」與瓦斯災害，必做哪兩件事？',
    answer: '務必「關閉電源總開關（落下斷路器）」與「關閉瓦斯總閥」（若方便亦關自來水總閥），避免無人看管時復電或漏氣起火。',
    ref: '手冊 P.109, P.112',
  },
  {
    qNum: 'Q6',
    question: '「臨時集合場所」和「避難收容所」有什麼不同？',
    answer: '「臨時集合場所」是附近的公園或國小操場，用來第一時間逃生觀察安全與家人會合；「避難收容所」則是自家房屋受損無法居住時，留宿生活一段時間的場所。',
    ref: '手冊 P.115',
  },
  {
    qNum: 'Q7',
    question: '停電時冰箱裡的食物應該按照什麼順序吃才不浪費？',
    answer: '先吃「冷凍室」（退冰最快）→ 再吃「冷藏室」→ 最後才動用「常溫儲備食品」，並盡量減少開關冰箱門的次數。',
    ref: '手冊 P.093',
  },
  {
    qNum: 'Q8',
    question: '為了避免大地震發生時和爸媽、小二女兒失散，平時家庭會議要決定什麼？',
    answer: '確定上學／上班失散時的集合地點（第一與第二集合點）、由誰去學校接孩子、以及手機不通時統一聯絡的外縣市親友電話。',
    ref: '手冊 P.122',
  },
  {
    qNum: 'Q9',
    question: '台灣常用的急難與報平安電話「1991、110、119」分別對應哪裡？',
    answer: '1991＝急難通信報平安留言平台（對應手冊日本 171）；110＝警察報案；119＝消防火警與緊急救護（無訊號時可撥 112）。',
    ref: '手冊 P.128（台灣在地化）',
  },
  {
    qNum: 'Q10',
    question: '除了食品和水之外，還有哪些防災物品也要定期檢查「有效期限」？',
    answer: '乾電池、常備藥品（尤其是兒童退燒藥）、一次性暖暖包、濕紙巾、卡式瓦斯罐與住宅用滅火器都需要定期檢查效期！',
    ref: '手冊 P.093, P.110',
  },
];
