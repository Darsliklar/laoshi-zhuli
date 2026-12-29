/* 🔤 Pinyin jadvali (拼音表) — HSK Xotira, #jadval.
   S: bo'g'in → ohang → "ieroglif" yoki [ieroglif, [uz, ru, en] | 0, namuna so'z | 0, ovozda o'qiladigan matn].
   Ovoz ieroglifdan o'qiladi, shuning uchun har ohangga o'qilishi bitta (yoki asosiysi shu) bo'lgan ieroglif tanlangan;
   ko'p o'qilishli ieroglif (便, 得, 散 …) so'z ichida aytiladi. Ma'no berilmagan bo'lsa HSK lug'atidan olinadi. */
(function () {
'use strict';
var S = {
a:{1:["啊",["voy (undov)","ах","ah!"]]},
ai:{1:["哎",0,"哎呀"],2:["癌",["saraton","рак (болезнь)","cancer"]],3:["矮",["past bo'yli","низкий ростом","short (height)"]],4:["爱",0,"爱情片"]},
an:{1:["安",0,"安静"],3:["俺",["men (shevada)","я (диалект)","I (dialect)"]],4:["按",0,"按时"]},
ang:{1:["肮",["iflos (肮脏)","грязный (肮脏)","dirty (肮脏)"]],2:["昂",0,"昂贵"],4:["盎",["to'lib-toshgan","переполненный","brimming"]]},
ao:{1:["凹",["botiq","вогнутый","concave"]],2:["熬",0,"熬夜"],3:["袄",["paxtali kamzul","ватная куртка","padded jacket"]],4:["奥",0,"奥运会"]},
ba:{1:["八",["sakkiz","восемь","eight"]],2:["拔",0,"海拔"],3:["把",0,"把握"],4:["爸",0,"爸爸"],5:"吧"},
bai:{1:["掰",["qo'lda sindirmoq","разламывать руками","to break with hands"]],2:["白",0,"白天"],3:["百",0,"百分之"],4:["败",0,"打败"]},
ban:{1:["班",0,"下班"],3:["版",0,"出版"],4:["半",0,"半天"]},
bang:{1:["帮",0,"帮忙"],3:["榜",0,"榜样"],4:["棒",0,"棒球"]},
bao:{1:["包",0,"包子"],2:["雹",["do'l","град","hail"]],3:"饱",4:["抱",0,"抱歉"]},
bei:{1:["杯",0,"杯子"],3:["北",0,"北京烤鸭"],4:["被",0,"被子"]},
ben:{1:["奔",0,"奔跑"],3:["本",0,"本子"],4:"笨"},
beng:{1:["崩",["qulamoq","рушиться","to collapse"]],2:["甭",["kerak emas","не нужно","no need to"]],4:["泵",["nasos","насос","pump"]]},
bi:{1:"逼",2:["鼻",0,"鼻子"],3:["笔",0,"画笔"],4:["必",0,"必须"]},
bian:{1:["边",0,"那边"],3:["匾",["yozuvli taxta","табличка с надписью","inscribed board"]],4:["变",0,"变化"]},
biao:{1:["标",0,"目标"],3:["表",0,"手表"]},
bie:{1:["憋",["ushlab turmoq (nafas)","сдерживать","to hold back"]],2:["别",0,"特别"]},
bin:{1:["宾",0,"宾馆"],4:["殡",["dafn marosimi","похороны","funeral"]]},
bing:{1:["冰",0,"冰箱"],3:["饼",0,"饼干"],4:["病",0,"病人"]},
bo:{1:["播",0,"播放"],2:["博",0,"博士"]},
bu:{3:["补",0,"补充"],4:["不",0,"对不起"]},
ca:{1:"擦"},
cai:{1:["猜",0,"猜测"],2:["才",0,"刚才"],3:"踩",4:["菜",0,"中国菜"]},
can:{1:["餐",0,"餐厅"],2:["残",0,"残疾"],3:["惨",["ayanchli","трагичный","tragic"]],4:["灿",["porloq","сияющий","bright"]]},
cang:{1:["仓",0,"仓库"],2:["藏",0,"收藏"]},
cao:{1:["操",0,"操场"],2:["曹",["Sao (familiya)","Цао (фамилия)","Cao (surname)"]],3:["草",0,"草原"]},
ce:{4:["册",0,"注册"]},
cen:{2:["岑",["Sen (familiya)","Цэнь (фамилия)","Cen (surname)"]]},
ceng:{2:["层",0,"层次"],4:["蹭",["ishqalamoq","тереться","to rub against"]]},
cha:{1:["插",0,"插座"],2:["茶",0,"奶茶"],4:["诧",["hayron qolmoq","изумляться","to be amazed"]]},
chai:{1:["拆",0,"拆除"],2:["柴",0,"火柴"]},
chan:{1:["搀",["suyab yurmoq","поддерживать под руку","to support by the arm"]],2:["馋",["ishtahasi ochilgan","жадный до еды","craving food"]],3:["产",0,"产生"],4:["颤",["titramoq","дрожать","to tremble"]]},
chang:{1:["昌",["gullab-yashnamoq","процветать","flourishing"]],2:["长",0,"长处"],3:["厂",0,"工厂"],4:["唱",0,"唱歌"]},
chao:{1:["超",0,"超市"],2:["潮",0,"潮流"],3:["炒",0,"炒股"]},
che:{1:["车",0,"开车"],3:["扯",["tortmoq","тянуть","to pull"]],4:["彻",0,"彻底"]},
chen:{2:"陈",4:"趁"},
cheng:{1:["撑",0,"支撑"],2:["城",0,"城市"],3:["逞",["ko'z-ko'z qilmoq","выставлять напоказ","to show off"]],4:["秤",["tarozi","весы","scales"]]},
chi:{1:["吃",0,"好吃"],2:["迟",0,"迟到"],3:["齿",0,"牙齿"],4:["翅",0,"翅膀"]},
chong:{1:["充",0,"充电宝"],2:["虫",0,"虫子"],3:["宠",0,"宠物"]},
chou:{1:["抽",0,"抽奖"],2:["愁",0,"发愁"],3:"丑",4:"臭"},
chu:{1:["出",0,"出租车"],2:["除",0,"除了"],3:["楚",0,"清楚"],4:["触",0,"接触"]},
chuai:{4:["踹",["tepmoq","пинать","to kick"]]},
chuan:{1:["穿",0,"穿过"],2:["船",0,"船只"],3:["喘",["hansiramoq","тяжело дышать","to gasp"]],4:"串"},
chuang:{1:["窗",0,"窗户"],2:["床",0,"起床"],3:"闯",4:["创",0,"创新"]},
chui:{1:"吹",2:["垂",0,"垂直"]},
chun:{1:["春",0,"春天"],2:["纯",0,"单纯"],3:["蠢",["ahmoq","глупый","stupid"]]},
chuo:{1:["戳",["nuqimoq","тыкать","to poke"]],4:["辍",["to'xtatmoq (o'qishni)","прекращать","to drop out"]]},
ci:{2:["词",0,"词典"],3:["此",0,"此次"],4:["次",0,"上次"]},
cong:{1:["聪",0,"聪明"],2:["从",0,"从小"]},
cou:{4:["凑",["yig'moq","собирать вместе","to gather"]]},
cu:{1:["粗",0,"粗心"],4:"醋"},
cuan:{1:["蹿",["sakrab chiqmoq","выпрыгивать","to leap up"]],4:["窜",["qochib yurmoq","бегать, метаться","to scurry"]]},
cui:{1:"催",4:["脆",0,"脆弱"]},
cun:{1:["村",0,"农村"],2:["存",0,"保存"],3:["忖",["o'ylab ko'rmoq","обдумывать","to ponder"]],4:["寸",0,"尺寸"]},
cuo:{1:["磋",["maslahatlashmoq","обсуждать","to consult"]],4:["错",0,"不错"]},
da:{1:["搭",0,"搭配"],2:["答",0,"回答"],3:["打",0,"打电话"],4:["大",0,"大家"]},
dai:{1:"呆",3:["歹",["yomon","плохой","evil"]],4:["带",0,"带动"]},
dan:{1:["丹",["qizil","красный","red"]],3:["胆",0,"大胆"],4:["蛋",0,"鸡蛋"]},
dang:{1:["当",0,"当然"],3:["党",["partiya","партия","party"]],4:["档",0,"高档"]},
dao:{1:["刀",0,"剪刀"],3:"岛",4:["到",0,"买到"]},
de:{2:["德",0,"道德"],5:["的",0,"好的"]},
dei:{3:["得",["kerak","нужно","must"],0,"得走"]},
deng:{1:["灯",0,"红绿灯"],3:["等",0,"等到"],4:["邓",["Deng (familiya)","Дэн (фамилия)","Deng (surname)"]]},
di:{1:["低",0,"低价"],2:["敌",0,"敌人"],3:["底",0,"到底"],4:["弟",0,"弟弟"]},
dia:{3:["嗲",["erkalanib gapirish","жеманный","coquettish"]]},
dian:{1:["颠",["silkinmoq","трястись","to jolt"]],3:["点",0,"点儿"],4:["电",0,"电脑"]},
diao:{1:["雕",["o'ymoq (naqsh)","вырезать","to carve"]],4:"掉"},
die:{1:"跌",2:["蝶",0,"蝴蝶"]},
ding:{1:["丁",["kubik bo'lak","кубик","diced cube"]],3:["顶",0,"山顶"],4:["定",0,"决定"]},
diu:{1:["丢",0,"丢失"]},
dong:{1:["东",0,"东西"],3:["懂",0,"懂得"],4:["动",0,"运动"]},
dou:{1:["都",0,"全都"],3:["抖",["silkitmoq","встряхивать","to shake"]],4:["豆",0,"豆腐"]},
du:{1:["督",0,"监督"],2:["读",0,"读书"],3:["堵",0,"堵车"],4:["渡",0,"过渡"]},
duan:{1:["端",0,"高端"],3:["短",0,"短裤"],4:["段",0,"手段"]},
dui:{1:"堆",4:["对",0,"对不起"]},
dun:{1:"吨",4:["顿",0,"顿时"]},
duo:{1:["多",0,"多少"],2:["夺",0,"夺取"],3:["躲",0,"躲避"],4:["舵",["rul (kemada)","руль","rudder"]]},
e:{2:["额",0,"金额"],4:["饿",0,"饥饿"]},
en:{1:["恩",["yaxshilik","милость","kindness"]]},
er:{2:["儿",0,"儿子"],3:["耳",0,"耳机"],4:["二",0,"二十"]},
fa:{1:["发",0,"发现"],2:["罚",0,"罚款"],3:["法",0,"法国"]},
fan:{1:["翻",0,"翻译"],2:["烦",0,"烦恼"],3:["反",0,"反对"],4:["饭",0,"做饭"]},
fang:{1:["方",0,"方便"],2:["防",0,"防止"],3:["访",0,"采访"],4:["放",0,"放心"]},
fei:{1:["飞",0,"飞机"],2:["肥",0,"减肥"],3:["匪",["qaroqchi","бандит","bandit"]],4:["费",0,"费用"]},
fen:{1:["分",0,"分钟"],2:["焚",["yondirmoq","сжигать","to burn"]],3:["粉",0,"面粉"],4:["份",0,"月份"]},
feng:{1:["风",0,"风景"],2:["逢",["uchratmoq","встречать","to meet"]],3:["讽",["kinoya qilmoq","высмеивать","to mock"]],4:["奉",0,"奉献"]},
fo:{2:["佛",["Budda","Будда","Buddha"]]},
fou:{3:["否",0,"否则"]},
fu:{1:["夫",0,"丈夫"],2:["幅",0,"大幅"],3:["府",0,"政府"],4:["付",0,"支付"]},
ga:{1:["嘎",["«g'arch» tovushi","скрип","creaking sound"]],4:["尬",0,"尴尬"]},
gai:{1:["该",0,"应该"],3:["改",0,"改变"],4:["概",0,"大概"]},
gan:{1:"肝",3:["敢",0,"勇敢"],4:["赣",["Szyansi viloyati","провинция Цзянси","Jiangxi province"]]},
gang:{1:["刚",0,"刚才"],3:["港",0,"港口"]},
gao:{1:["高",0,"高兴"],3:"搞",4:["告",0,"告诉"]},
ge:{1:["哥",0,"哥哥"],2:["隔",0,"隔壁"],4:["个",0,"个子"]},
gei:{3:["给",0,"送给"]},
gen:{1:["跟",0,"跟前"]},
geng:{1:["耕",["yer haydamoq","пахать","to plough"]],3:["耿",["to'g'ri so'z","прямой, честный","upright"]],4:["更",0,"更加"]},
gong:{1:["工",0,"工作"],3:["巩",0,"巩固"],4:["共",0,"一共"]},
gou:{1:["沟",0,"沟通"],3:"狗",4:["够",0,"不够"]},
gu:{1:["姑",0,"姑娘"],3:["古",0,"古代"],4:["顾",0,"照顾"]},
gua:{1:["瓜",0,"西瓜"],3:["寡",["kam; beva","мало; вдова","few; widow"]],4:["挂",0,"挂号"]},
guai:{1:["乖",["yuvosh, quloq soladigan","послушный","well-behaved"]],3:["拐",0,"拐弯"],4:["怪",0,"奇怪"]},
guan:{1:["关",0,"没关系"],3:["馆",0,"饭馆"],4:"罐"},
guang:{1:["光",0,"不光"],3:["广",0,"广播"],4:"逛"},
gui:{1:["归",0,"归还"],3:["轨",0,"轨道"],4:["贵",0,"宝贵"]},
gun:{3:"滚",4:"棍"},
guo:{1:["锅",0,"火锅"],2:["国",0,"中国"],3:["果",0,"水果"],4:["过",0,"过来"]},
ha:{1:"哈"},
hai:{1:["嗨",["hoy, salom","эй, привет","hi"]],2:["孩",0,"孩子"],3:["海",0,"海边"],4:["害",0,"害怕"]},
han:{1:["酣",["to'yib (uxlash)","вволю","to one's content"]],2:["含",0,"包含"],3:"喊",4:["汉",0,"汉语"]},
hang:{1:["夯",["shibbalamoq","трамбовать","to ram down"]],2:["航",0,"航班"]},
hao:{1:["蒿",["shuvoq","полынь","wormwood"]],2:["毫",0,"毫不"],3:["好",0,"你好"],4:["号",0,"手机号"]},
he:{1:["喝",0,"好喝"],2:["河",0,"河水"],4:["贺",0,"祝贺"]},
hei:{1:["黑",0,"黑色"]},
hen:{2:["痕",0,"痕迹"],3:["很",0,"人很好"],4:"恨"},
heng:{1:["哼",["xirgoyi qilmoq","напевать","to hum"]],2:["衡",0,"平衡"]},
hong:{1:["轰",["gumburlamoq","грохотать","to rumble"]],2:["红",0,"红色"],3:["哄",["ovutmoq","успокаивать","to coax"]],4:["讧",["ichki nizo","внутренний раздор","internal strife"]]},
hou:{2:["猴",0,"猴子"],3:["吼",["baqirmoq","рычать, орать","to roar"]],4:["后",0,"后边"]},
hu:{1:["乎",0,"几乎"],2:"湖",3:["虎",0,"老虎"],4:["户",0,"窗户"]},
hua:{1:["花",0,"花店"],2:["滑",0,"滑冰"],4:["话",0,"电话"]},
huai:{2:["怀",0,"怀疑"],4:["坏",0,"坏处"]},
huan:{1:["欢",0,"喜欢"],2:["环",0,"环境"],3:["缓",0,"缓解"],4:["换",0,"换乘"]},
huang:{1:["荒",["qarovsiz (yer)","заброшенный","barren"]],2:["黄",0,"黄色"],3:["恍",["to'satdan anglamoq","внезапно осознать","suddenly"]]},
hui:{1:["挥",0,"发挥"],2:["回",0,"回去"],3:["悔",0,"后悔"],4:["会",0,"学会"]},
hun:{1:["婚",0,"结婚"],2:["魂",["ruh","душа","soul"]],4:["混",0,"混合"]},
huo:{2:["活",0,"生活"],3:["火",0,"火车"],4:["货",0,"售货员"]},
ji:{1:["鸡",0,"鸡蛋"],2:["急",0,"着急"],3:["几",0,"这几天"],4:["既",0,"既然"]},
jia:{1:["家",0,"大家"],2:["颊",["yuz (yonoq)","щека","cheek"]],3:"甲",4:["架",0,"书架"]},
jian:{1:"尖",3:["减",0,"减轻"],4:["件",0,"邮件"]},
jiang:{1:"江",3:["讲",0,"讲话"],4:["酱",0,"酱油"]},
jiao:{1:"教",3:["脚",0,"脚步"],4:["叫",0,"叫作"]},
jie:{1:["接",0,"接受"],2:["截",0,"截至"],3:["姐",0,"姐姐"],4:["借",0,"凭借"]},
jin:{1:["今",0,"今年"],3:["仅",0,"不仅"],4:["进",0,"进去"]},
jing:{1:["京",0,"北京烤鸭"],3:"井",4:["静",0,"安静"]},
jiong:{3:["炯",["chaqnagan (ko'z)","сверкающий","bright (eyes)"]]},
jiu:{1:["究",0,"究竟"],3:["酒",0,"酒店"],4:["旧",0,"仍旧"]},
ju:{1:["居",0,"邻居"],2:["局",0,"邮局"],3:["举",0,"举办"],4:["句",0,"句子"]},
juan:{1:["捐",0,"捐款"],3:["卷",["o'ramoq","сворачивать","to roll up"],"问卷"],4:["眷",["oila a'zolari","члены семьи","family dependants"]]},
jue:{1:["撅",["do'mbaytirmoq","выпячивать","to stick up"]],2:["决",0,"决定"]},
jun:{1:["军",0,"冠军"],4:["郡",["okrug","округ","prefecture"]]},
ka:{1:["咖",0,"咖啡"],3:["卡",0,"信用卡"]},
kai:{1:["开",0,"开车"],3:["凯",["zafar","триумф","triumph"]]},
kan:{1:["刊",0,"报刊"],3:"砍",4:["看",0,"好看"]},
kang:{1:["康",0,"健康"],2:["扛",["yelkada ko'tarmoq","нести на плече","to carry on the shoulder"]],4:["抗",0,"抵抗"]},
kao:{3:["考",0,"考试"],4:["靠",0,"靠近"]},
ke:{1:["科",0,"本科"],2:["咳",0,"咳嗽"],3:["渴",0,"渴望"],4:["课",0,"上课"]},
ken:{3:["肯",0,"肯定"]},
keng:{1:["坑",["chuqur","яма","pit"]]},
kong:{1:["空",["ichi bo'sh","пустой","empty"],"空调"],3:["恐",0,"恐怕"],4:["控",0,"控制"]},
kou:{1:["抠",["kovlamoq","ковырять","to dig out"]],3:["口",0,"门口"],4:["扣",0,"折扣"]},
ku:{1:["哭",["yig'lamoq","плакать","to cry"]],3:["苦",0,"辛苦"],4:["库",0,"车库"]},
kua:{1:["夸",0,"夸奖"],3:["垮",["qulab tushmoq","обрушиться","to collapse"]],4:["跨",["hatlab o'tmoq","перешагивать","to stride over"]]},
kuai:{4:["块",0,"一块儿"]},
kuan:{1:["宽",0,"宽度"],3:["款",0,"存款"]},
kuang:{1:["筐",["savat","корзина","basket"]],2:["狂",0,"疯狂"],4:["矿",0,"矿泉水"]},
kui:{1:["亏",0,"多亏"],2:["葵",["kungaboqar","подсолнух","sunflower"]],4:["愧",["uyalmoq","стыдиться","ashamed"]]},
kun:{1:["昆",0,"昆虫"],3:["捆",["bog'lam qilmoq","связывать","to tie up"]],4:["困",0,"困难"]},
kuo:{4:["括",0,"包括"]},
la:{1:"拉",3:["喇",["karnay (喇叭)","громкоговоритель (喇叭)","loudspeaker (喇叭)"]],4:["辣",0,"辣椒"],5:"啦"},
lai:{2:["来",0,"过来"],4:["赖",0,"信赖"]},
lan:{2:["蓝",0,"蓝天"],3:"懒",4:"烂"},
lang:{2:"狼",3:["朗",0,"朗读"],4:["浪",0,"浪费"]},
lao:{1:["捞",["suvdan olmoq","вылавливать","to scoop out"]],2:"牢",3:["老",0,"老师"],4:["涝",["suv bosishi","затопление","waterlogging"]]},
le:{4:["乐",0,"快乐"],5:["了",0,"除了"]},
lei:{2:["雷",0,"打雷"],3:["垒",["ustma-ust termoq","складывать","to pile up"]],4:"累"},
leng:{2:["楞",["qirra","грань","edge"]],3:["冷",0,"寒冷"],4:["愣",["dovdirab qolmoq","остолбенеть","to be dumbfounded"]]},
li:{2:"梨",3:["里",0,"里边"],4:["力",0,"努力"]},
lia:{3:"俩"},
lian:{2:["连",0,"连接"],3:["脸",0,"脸色"],4:["练",0,"练习"]},
liang:{2:["良",0,"不良"],3:["两",0,"两岸"],4:["亮",0,"漂亮"]},
liao:{1:["撩",["ko'tarmoq (parda)","приподнимать","to lift up"]],2:["疗",0,"治疗"],4:["料",0,"饮料"]},
lie:{3:["咧",["og'zini yoymoq","растягивать рот","to grin"]],4:["列",0,"列车"]},
lin:{1:["拎",["qo'lda ko'tarmoq","нести в руке","to carry in hand"]],2:["林",0,"森林"],3:["凛",["qahraton","пронизывающий холод","piercing cold"]],4:["赁",["ijaraga olmoq","арендовать","to rent"]]},
ling:{2:["零",0,"零下"],3:["领",0,"本领"],4:["另",0,"另外"]},
liu:{1:["溜",["sirpanmoq","скользить","to slide"]],2:["留",0,"留学"],3:["柳",["tol","ива","willow"]],4:["六",0,"星期六"]},
long:{2:"龙",3:["垄",["jo'yak","гряда","ridge in a field"]]},
lou:{2:["楼",0,"楼下"],3:["篓",["savat (to'qilgan)","плетёная корзина","wicker basket"]],4:["漏",0,"漏洞"]},
lu:{1:["噜",["xurrak (呼噜)","храп (呼噜)","snoring (呼噜)"]],2:["炉",["pech","печь","stove"]],3:["鲁",["Shandun viloyati","провинция Шаньдун","Shandong province"]],4:["路",0,"走路"]},
luan:{2:["鸾",["afsonaviy qush","мифическая птица","mythical bird"]],3:["卵",["tuxum hujayra","яйцеклетка","ovum"]],4:["乱",0,"混乱"]},
lun:{1:["抡",["kuch bilan aylantirmoq","размахивать","to swing"]],2:["轮",0,"轮船"],4:["论",0,"不论"]},
luo:{1:["啰",["sergap (啰唆)","болтливый (啰唆)","long-winded (啰唆)"]],2:["逻",0,"逻辑"],3:["裸",["yalang'och","голый","bare"]],4:["落",0,"降落"]},
lv:{2:["驴",["eshak","осёл","donkey"]],3:["旅",0,"旅游"],4:["绿",0,"绿色"]},
lve:{4:["略",0,"策略"]},
ma:{1:["妈",0,"妈妈"],2:["麻",0,"麻烦"],3:["马",0,"马路"],4:"骂",5:"吗"},
mai:{2:"埋",3:["买",0,"买到"],4:["卖",0,"外卖"]},
man:{2:["馒",0,"馒头"],3:["满",0,"满意"],4:["慢",0,"慢慢"]},
mang:{2:["忙",0,"帮忙"],3:["莽",["qo'pol, shoshqaloq","опрометчивый","rash"]]},
mao:{1:["猫",0,"大熊猫"],2:["毛",0,"羽毛球"],3:["卯",["quyon yili belgisi","4-я земная ветвь","4th earthly branch"]],4:["冒",0,"冒险"]},
me:{5:["么",0,"什么"]},
mei:{2:["梅",0,"梅花"],3:["每",0,"每天"],4:["妹",0,"妹妹"]},
men:{2:["门",0,"门口"],4:["焖",["dimlamoq","тушить","to stew"]],5:["们",0,"你们"]},
meng:{2:["盟",["ittifoq","союз","alliance"]],3:["猛",["shiddatli","свирепый","fierce"]],4:["梦",0,"梦想"]},
mi:{1:["眯",["ko'zni qismoq","щуриться","to squint"]],2:["迷",0,"球迷"],3:["米",0,"米饭"],4:["密",0,"密码"]},
mian:{2:"棉",3:["免",0,"免费"],4:["面",0,"面包"]},
miao:{1:["喵",["miyov","мяу","meow"]],2:["描",0,"描述"],3:"秒",4:["妙",0,"巧妙"]},
mie:{4:["灭",0,"扑灭"]},
min:{2:["民",0,"民族"],3:["敏",0,"过敏"]},
ming:{2:["名",0,"名字"],4:["命",0,"生命"]},
miu:{4:["谬",["noto'g'ri","ошибочный","erroneous"]]},
mo:{1:"摸",2:["魔",["jin, dev","демон","demon"]],3:["抹",["surtmoq","мазать","to smear"]],4:["末",0,"期末"]},
mou:{2:["谋",["reja tuzmoq","замышлять","to plan"]],3:"某"},
mu:{3:["母",0,"父母"],4:["木",0,"木头"]},
na:{2:["拿",0,"拿错"],3:["哪",0,"哪儿"],4:["那",0,"那边"]},
nai:{3:["奶",0,"牛奶"],4:["耐",0,"耐心"]},
nan:{2:["南",0,"南方"]},
nang:{2:["囊",["xalta","мешок","sack"]]},
nao:{2:["挠",["qashimoq","чесать","to scratch"]],3:["脑",0,"电脑"],4:["闹",0,"热闹"]},
ne:{5:["呢",0,"你呢"]},
nei:{4:["内",0,"内容"]},
nen:{4:["嫩",["yumshoq, nozik","нежный","tender"]]},
neng:{2:["能",0,"可能"]},
ni:{1:["妮",["qiz (ismlarda)","девочка (в именах)","girl (in names)"]],2:["泥",0,"水泥"],3:["你",0,"你好"],4:["逆",["teskari","обратный","contrary"]]},
nian:{1:["拈",["barmoqda ushlamoq","брать пальцами","to pick up with fingers"]],2:["年",0,"今年"],3:["碾",["ezib maydalamoq","молоть","to grind"]],4:["念",0,"概念"]},
niang:{2:["娘",0,"姑娘"],4:["酿",["vino tayyorlamoq","варить (вино)","to brew"]]},
niao:{3:"鸟",4:["尿",["siydik","моча","urine"]]},
nie:{1:["捏",["chimchilamoq","щипать","to pinch"]],4:["镊",["pinset","пинцет","tweezers"]]},
nin:{2:"您"},
ning:{2:["凝",["quyuqlashmoq","застывать","to congeal"]]},
niu:{1:["妞",["qizaloq","девчонка","girl"]],2:["牛",0,"牛奶"],3:"扭"},
nong:{2:["浓",0,"浓厚"],4:"弄"},
nu:{2:["奴",["qul","раб","slave"]],3:["努",0,"努力"],4:["怒",0,"愤怒"]},
nuan:{3:["暖",0,"暖和"]},
nuo:{2:["挪",["surib qo'ymoq","передвигать","to move over"]],4:["诺",0,"承诺"]},
nv:{3:["女",0,"女儿"]},
nve:{4:["虐",["shafqatsiz","жестокий","cruel"]]},
o:{1:["噢",["ha, tushundim","а, понятно","oh, I see"]],2:["哦",["a? rostdanmi?","а? правда?","oh? really?"]]},
ou:{1:["欧",0,"欧洲"],3:["偶",0,"偶尔"]},
pa:{1:["啪",["«tars» tovushi","хлоп","bang"]],2:["爬",0,"爬山"],4:["怕",0,"害怕"]},
pai:{1:["拍",0,"拍照"],2:["牌",0,"牌子"],4:["派",0,"派出所"]},
pan:{1:["攀",["tirmashmoq","карабкаться","to climb"]],2:["盘",0,"盘子"],4:["判",0,"判断"]},
pang:{1:["乓",0,"乒乓球"],2:["旁",0,"旁边"],4:["胖",0,"肥胖"]},
pao:{1:"抛",2:["袍",["to'n","халат","robe"]],3:["跑",0,"跑步"],4:"泡"},
pei:{1:["胚",["murtak","зародыш","embryo"]],2:["陪",0,"陪伴"],4:["配",0,"分配"]},
pen:{1:"喷",2:"盆"},
peng:{1:["烹",["pishirmoq","готовить еду","to cook"]],2:["朋",0,"朋友"],3:"捧",4:["碰",0,"碰见"]},
pi:{1:["批",0,"批评"],2:["皮",0,"皮肤"],3:"匹",4:["僻",["chekka (joy)","глухой (о месте)","remote"]]},
pian:{1:"篇",2:["便",["便宜: arzon","便宜: дешёвый","便宜: cheap"],"便宜","便宜"],4:["骗",0,"骗子"]},
piao:{1:"飘",2:["瓢",["suv cho'michi","ковш из тыквы","gourd ladle"]],3:["瞟",["ko'z qirini tashlamoq","поглядывать искоса","to glance sideways"]],4:["票",0,"门票"]},
pie:{1:["瞥",["bir qarab qo'ymoq","бросить взгляд","to glance at"]]},
pin:{1:["拼",0,"拼音"],2:["频",0,"视频"],3:["品",0,"商品"],4:["聘",0,"应聘"]},
ping:{1:["乒",0,"乒乓球"],2:["平",0,"水平"]},
po:{1:["泼",0,"活泼"],2:["婆",0,"老婆"],4:["破",0,"打破"]},
pou:{1:["剖",["yorib ochmoq","вскрывать","to cut open"]]},
pu:{1:["扑",0,"扑灭"],2:["葡",0,"葡萄"],3:["普",0,"普遍"],4:["瀑",["sharshara","водопад","waterfall"]]},
qi:{1:["七",["yetti","семь","seven"]],2:"骑",3:["起",0,"起床"],4:["气",0,"客气"]},
qia:{1:["掐",["chimdimoq","щипать, сжимать","to pinch"]],4:["恰",0,"恰当"]},
qian:{1:["千",0,"千克"],2:["钱",0,"多少钱"],3:"浅",4:"欠"},
qiang:{1:"枪",2:["墙",0,"墙壁"],3:["抢",0,"抢救"]},
qiao:{1:"敲",2:["桥",0,"桥梁"],3:["巧",0,"巧克力"],4:["窍",["sirli usul","секрет, хитрость","knack"]]},
qie:{1:"切",2:["茄",0,"番茄"],3:["且",0,"而且"],4:["窃",["o'g'irlamoq","воровать","to steal"]]},
qin:{1:["侵",["bostirib kirmoq","вторгаться","to invade"]],2:["琴",0,"钢琴"],3:["寝",["uxlamoq","спать","to sleep"]],4:["沁",["singib o'tmoq","просачиваться","to seep"]]},
qing:{1:["轻",0,"年轻"],2:["晴",0,"晴天"],3:["请",0,"请问"],4:["庆",0,"庆祝"]},
qiong:{2:"穷"},
qiu:{1:["秋",0,"秋天"],2:["球",0,"篮球"]},
qu:{1:["驱",["haydamoq","гнать","to drive"]],2:["渠",0,"渠道"],3:["取",0,"获取"],4:["去",0,"去年"]},
quan:{1:"圈",2:["全",0,"全家"],3:["犬",["it","собака","dog"]],4:"劝"},
que:{1:["缺",0,"缺点"],4:"却"},
qun:{2:["群",0,"群体"]},
ran:{2:["然",0,"虽然"],3:["染",0,"污染"]},
rang:{2:["瓤",["qovun eti","мякоть","melon flesh"]],3:["壤",0,"土壤"],4:["让",0,"转让"]},
rao:{2:["饶",["kechirmoq","прощать","to forgive"]],3:["扰",0,"打扰"],4:["绕",0,"围绕"]},
re:{3:["惹",["jahlini chiqarmoq","провоцировать","to provoke"]],4:["热",0,"热水"]},
ren:{2:["人",0,"病人"],3:["忍",0,"忍受"],4:["认",0,"认识"]},
reng:{1:"扔",2:["仍",0,"仍然"]},
ri:{4:["日",0,"星期日"]},
rong:{2:["容",0,"容易"],3:["冗",["ortiqcha","излишний","superfluous"]]},
rou:{2:["柔",0,"柔软"],4:["肉",0,"鸡肉"]},
ru:{2:["如",0,"如果"],3:["乳",["sut","молоко","milk"]],4:["入",0,"加入"]},
ruan:{3:["软",0,"软件"]},
rui:{3:["蕊",["gul changchisi","тычинка","stamen"]],4:["瑞",["omadli","благоприятный","auspicious"]]},
run:{4:["润",0,"利润"]},
ruo:{4:["弱",0,"薄弱"]},
sa:{1:["仨",["uchta","трое","three (of them)"]],3:"洒",4:["萨",["tovush uchun (比萨)","для звучания (比萨)","used for sound (比萨)"]]},
sai:{1:["腮",["yonoq","щека","cheek"]],4:["赛",0,"比赛"]},
san:{1:["三",0,"再三"],3:"伞",4:["散",["tarqatmoq","рассеивать","to disperse"],"散步","散步"]},
sang:{1:["桑",["tut daraxti","шелковица","mulberry"]],3:["嗓",0,"嗓子"],4:["丧",0,"丧失","丧失"]},
sao:{1:["搔",["qashimoq","чесать","to scratch"]],3:["嫂",["kelinoyi","жена старшего брата","elder brother's wife"]]},
se:{4:["色",0,"白色"]},
sen:{1:["森",0,"森林"]},
seng:{1:["僧",["rohib","монах","monk"]]},
sha:{1:"杀",2:["啥",["nima","что","what"]],3:"傻",4:["霎",["bir lahza","мгновение","an instant"]]},
shai:{1:["筛",0,"筛选"],4:"晒"},
shan:{1:["山",0,"爬山"],3:["闪",0,"闪电"],4:["善",0,"改善"]},
shang:{1:["伤",0,"伤心"],3:["赏",0,"欣赏"],4:["上",0,"上班"]},
shao:{1:["烧",0,"发烧"],2:["勺",["qoshiq","ложка","spoon"]],3:["少",0,"多少"],4:["绍",0,"介绍"]},
she:{1:["奢",["hashamat","роскошь","luxury"]],2:"蛇",3:["舍",0,"舍得","舍不得"],4:["社",0,"社会"]},
shei:{2:"谁"},
shen:{1:["深",0,"加深"],2:["神",0,"精神"],3:["审",0,"审美"],4:["甚",0,"甚至"]},
sheng:{1:["生",0,"学生"],2:["绳",["arqon","верёвка","rope"]],3:["省",0,"节省"],4:["剩",0,"剩余"]},
shi:{1:["诗",0,"诗人"],2:["石",0,"石头"],3:["使",0,"即使"],4:["是",0,"还是"]},
shou:{1:["收",0,"收拾"],3:["手",0,"手机"],4:["瘦",["ozg'in","худой","thin"]]},
shu:{1:["书",0,"书店"],2:["赎",["garovdan qaytarmoq","выкупать","to redeem"]],3:["属",0,"属于"],4:["树",0,"树林"]},
shua:{1:["刷",0,"印刷"],3:["耍",["o'ynamoq","играть","to play"]]},
shuai:{1:"摔",3:["甩",["siltamoq","махать, бросать","to fling"]],4:"帅"},
shuan:{1:["拴",["bog'lamoq","привязывать","to tie"]]},
shuang:{1:["双",0,"双方"],3:["爽",["rohatli, tetik","бодрящий","refreshing"]]},
shui:{3:["水",0,"水果"],4:["睡",0,"睡觉"]},
shun:{3:["吮",["so'rmoq","сосать","to suck"]],4:["顺",0,"顺便"]},
shuo:{1:["说",0,"说话"],4:["硕",0,"硕士"]},
si:{1:["思",0,"不好意思"],3:"死",4:["四",0,"四季"]},
song:{1:["松",0,"放松"],3:["耸",["qad ko'targan","возвышаться","to tower"]],4:["送",0,"送给"]},
sou:{1:["搜",0,"搜索"],4:["嗽",0,"咳嗽"]},
su:{1:["苏",["Su (familiya)","Су (фамилия)","Su (surname)"]],2:["俗",0,"风俗"],4:["素",0,"因素"]},
suan:{1:["酸",0,"酸奶"],4:["算",0,"打算"]},
sui:{1:["虽",0,"虽然"],2:["随",0,"随便"],3:["髓",["suyak iligi","костный мозг","marrow"]],4:["岁",0,"压岁钱"]},
sun:{1:["孙",0,"孙女"],3:["损",0,"损害"]},
suo:{1:["梭",["moki","челнок","shuttle"]],3:["所",0,"所以"]},
ta:{1:["他",0,"其他"],3:"塔",4:["踏",0,"踏实"]},
tai:{1:["胎",["homila; shina","плод; шина","foetus; tyre"]],2:["抬",0,"抬头"],4:["太",0,"太阳"]},
tan:{1:["贪",["ochko'z","жадный","greedy"]],2:["谈",0,"谈话"],3:["毯",["adyol","одеяло","blanket"]],4:["探",0,"探索"]},
tang:{1:["汤",0,"汤圆"],2:["糖",0,"糖果"],3:"躺",4:"趟"},
tao:{1:"掏",2:"桃",3:["讨",0,"讨论"],4:["套",0,"外套"]},
te:{4:["特",0,"特别"]},
teng:{2:["疼",0,"疼痛"]},
ti:{1:"踢",2:["题",0,"问题"],3:["体",0,"身体"],4:["替",0,"代替"]},
tian:{1:["天",0,"今天"],2:["甜",0,"甜品"],3:["舔",["yalamoq","лизать","to lick"]]},
tiao:{1:["挑",0,"挑选"],2:["条",0,"面条儿"],4:["跳",0,"跳舞"]},
tie:{1:["贴",0,"补贴"],3:["铁",0,"地铁"]},
ting:{1:["听",0,"好听"],2:["停",0,"停车"],3:"挺"},
tong:{1:["通",0,"交通"],2:["铜",0,"铜牌"],3:"桶",4:["痛",0,"头痛"]},
tou:{1:["偷",0,"偷偷"],2:["头",0,"头发"],4:["透",0,"透过"]},
tu:{1:["突",0,"突然"],2:["图",0,"地图"],3:["土",0,"土地"],4:["兔",0,"兔子"]},
tuan:{1:["湍",["shiddatli oqim","бурный поток","rushing water"]],2:["团",0,"团圆"]},
tui:{1:["推",0,"推迟"],2:["颓",["tushkun","упаднический","dejected"]],3:"腿",4:["退",0,"退出"]},
tun:{1:"吞"},
tuo:{1:["脱",0,"摆脱"],2:["驼",["tuya","верблюд","camel"]],3:["妥",["maqbul","подходящий","appropriate"]],4:["唾",["tupuk","слюна","saliva"]]},
wa:{1:"挖",2:["娃",0,"娃娃"],3:["瓦",["cherepitsa","черепица","roof tile"]],4:["袜",0,"袜子"]},
wai:{1:"歪",4:["外",0,"外边"]},
wan:{1:["弯",0,"拐弯"],2:["完",0,"考完"],3:"碗",4:["万",0,"千万"]},
wang:{1:["汪",["vov (it)","гав","woof"]],2:["王",0,"国王"],3:["往",0,"往往"],4:["忘",0,"忘记"]},
wei:{1:["微",0,"稍微"],2:["围",0,"周围"],3:["委",0,"委屈"],4:["位",0,"车位"]},
wen:{1:["温",0,"低温"],2:["闻",0,"新闻"],3:["稳",0,"稳定"],4:["问",0,"请问"]},
weng:{1:["翁",["qariya","старик","old man"]],4:["瓮",["xum","большой кувшин","large jar"]]},
wo:{1:["窝",["in, uya","гнездо, нора","nest"]],3:["我",0,"我们"],4:["握",0,"把握"]},
wu:{1:["污",0,"污染"],2:["无",0,"无法"],3:["五",0,"五颜六色"],4:"雾"},
xi:{1:["西",0,"东西"],2:["习",0,"学习"],3:["洗",0,"洗手"],4:["戏",0,"游戏"]},
xia:{1:["瞎",["ko'r","слепой","blind"]],2:["霞",["shafaq","заря","rosy clouds"]],4:["下",0,"下班"]},
xian:{1:["先",0,"先生"],2:"咸",3:["险",0,"危险"],4:"县"},
xiang:{1:["香",0,"香肠"],2:["详",0,"详细"],3:["想",0,"想好"],4:["向",0,"方向"]},
xiao:{1:["消",0,"取消"],2:["淆",["aralashtirib yubormoq","путать","to confuse"]],3:["小",0,"小学"],4:["笑",0,"大笑"]},
xie:{1:["些",0,"一些"],2:["鞋",0,"皮鞋"],3:["写",0,"写错"],4:["谢",0,"谢谢"]},
xin:{1:["新",0,"新年"],4:["信",0,"相信"]},
xing:{1:["星",0,"星期"],2:["形",0,"外形"],3:["醒",0,"提醒"],4:["姓",0,"姓名"]},
xiong:{1:"胸",2:["熊",0,"大熊猫"]},
xiu:{1:["休",0,"休息"],3:["朽",["chirigan","гнилой","rotten"]],4:["秀",0,"优秀"]},
xu:{1:["需",0,"需要"],2:["徐",["asta; Syuy (familiya)","медленно; Сюй (фамилия)","slowly; Xu (surname)"]],3:["许",0,"许多"],4:["续",0,"继续"]},
xuan:{1:["宣",0,"宣布"],2:["悬",["osilib turmoq","висеть","to hang"]],3:["选",0,"选择"],4:["眩",["bosh aylanishi","головокружение","dizzy"]]},
xue:{1:["靴",["etik","сапоги","boots"]],2:["学",0,"学生"],3:["雪",0,"下雪"]},
xun:{1:["勋",["xizmat, orden","заслуга, орден","merit"]],2:["寻",0,"寻找"],4:["训",0,"训练"]},
ya:{1:["鸭",0,"烤鸭"],2:["牙",0,"牙膏"],3:["雅",["nafis","изящный","elegant"]],4:["亚",0,"亚洲"]},
yan:{1:"烟",2:"盐",3:["眼",0,"眼睛"],4:["验",0,"经验"]},
yang:{1:["央",0,"中央"],2:"羊",3:["养",0,"养成"],4:["样",0,"怎么样"]},
yao:{1:"幺",2:"摇",3:"咬",4:["药",0,"药店"]},
ye:{1:["椰",["kokos","кокос","coconut"]],2:["爷",0,"爷爷"],3:["也",0,"也许"],4:["页",0,"网页"]},
yi:{1:["一",0,"一些"],2:["移",0,"移动"],3:["椅",0,"椅子"],4:"亿"},
yin:{1:["阴",0,"阴天"],2:["银",0,"银行"],3:["引",0,"吸引"],4:["印",0,"打印"]},
ying:{1:["英",0,"英国"],2:["迎",0,"欢迎"],3:["影",0,"电影"],4:["硬",0,"硬件"]},
yong:{1:["拥",0,"拥抱"],3:["泳",0,"游泳"],4:["用",0,"不用"]},
you:{1:["优",0,"优点"],2:["游",0,"旅游"],3:["有",0,"没有"],4:["右",0,"右边"]},
yu:{1:["淤",["loyqa","ил","silt"]],2:["鱼",0,"钓鱼"],3:["雨",0,"下雨"],4:["玉",0,"玉米"]},
yuan:{1:["冤",["nohaqlik","несправедливость","injustice"]],2:["元",0,"单元"],3:["远",0,"永远"],4:["愿",0,"愿意"]},
yue:{1:["约",0,"大约"],4:["月",0,"月亮"]},
yun:{2:"云",3:["允",0,"允许"],4:["运",0,"运动"]},
za:{2:["杂",0,"复杂"],3:["咋",["qanday (shevada)","как (диалект)","how (dialect)"]]},
zai:{1:["灾",0,"旱灾"],3:["宰",["so'ymoq","резать (скот)","to slaughter"]],4:["在",0,"现在"]},
zan:{1:["簪",["soch to'g'nog'ichi","шпилька для волос","hairpin"]],2:["咱",["biz","мы","we"]],3:["攒",["yig'moq (pul)","копить","to save up"]],4:["赞",0,"点赞"]},
zang:{1:["赃",["o'g'irlangan mol","краденое","stolen goods"]],4:["葬",["dafn etmoq","хоронить","to bury"]]},
zao:{1:["糟",0,"糟糕"],2:["凿",["iskana bilan o'ymoq","долбить","to chisel"]],3:["早",0,"早饭"],4:["造",0,"创造"]},
ze:{2:["则",0,"否则"]},
zei:{2:["贼",["o'g'ri","вор","thief"]]},
zen:{3:["怎",0,"怎么"]},
zeng:{1:["增",0,"增加"],4:["赠",0,"赠送"]},
zha:{1:["渣",["quyqa, qoldiq","осадок, отбросы","dregs"]],2:["闸",["tormoz; to'siq","тормоз; шлюз","brake; sluice"]],3:["眨",["ko'z pirpiratmoq","моргать","to blink"]],4:["诈",["aldamoq","обманывать","to swindle"]]},
zhai:{1:"摘",2:["宅",0,"住宅"],3:"窄",4:["寨",["qo'rg'on, qishloq","укреплённая деревня","stockade village"]]},
zhan:{1:["瞻",["ko'z tikmoq","смотреть вверх","to look up"]],3:["展",0,"发展"],4:["站",0,"车站"]},
zhang:{1:["张",0,"紧张"],3:["掌",0,"鼓掌"],4:["丈",0,"丈夫"]},
zhao:{1:["招",0,"招聘"],3:["找",0,"查找"],4:["照",0,"照片"]},
zhe:{1:["遮",["to'smoq","заслонять","to cover"]],2:["哲",0,"哲学"],3:["者",0,"或者"],4:["这",0,"这边"],5:["着",0,"接着"]},
zhen:{1:["真",0,"真是"],3:["诊",0,"急诊"],4:["阵",0,"一阵"]},
zheng:{1:["争",0,"竞争"],3:["整",0,"整个"],4:["证",0,"保证"]},
zhi:{1:["只",0,"船只"],2:["直",0,"一直"],3:["纸",0,"纸箱"],4:["治",0,"治疗"]},
zhong:{1:["中",["o'rta","середина","middle"],"中文"],3:"肿",4:["重",0,"重要"]},
zhou:{1:"粥",2:["轴",["o'q (g'ildirakda)","ось","axle"]],3:["肘",["tirsak","локоть","elbow"]],4:["骤",0,"步骤"]},
zhu:{1:"猪",2:["竹",0,"竹子"],3:"煮",4:["住",0,"记住"]},
zhua:{1:["抓",0,"抓紧"]},
zhuai:{4:["拽",["tortmoq","тянуть","to drag"]]},
zhuan:{1:"砖",3:["转",0,"转发"],4:"赚"},
zhuang:{1:["装",0,"安装"],4:["撞",0,"碰撞"]},
zhui:{1:["追",0,"追求"],4:["坠",["tushib ketmoq","падать","to drop"]]},
zhun:{3:["准",0,"准备"]},
zhuo:{1:"捉",2:["卓",["ajoyib","выдающийся","outstanding"]]},
zi:{1:["资",0,"工资"],3:"紫",4:["字",0,"名字"],5:["子",0,"儿子"]},
zong:{1:["宗",["ajdod","предок","ancestor"]],3:["总",0,"总是"],4:["纵",["vertikal","вертикальный","vertical"]]},
zou:{1:["邹",["Szou (familiya)","Цзоу (фамилия)","Zou (surname)"]],3:["走",0,"走回"],4:["奏",0,"节奏"]},
zu:{1:["租",0,"出租车"],2:["足",0,"足球"],3:["组",0,"小组"]},
zuan:{1:["钻",0,0,"钻研"],4:["攥",["musht qilib ushlamoq","сжимать в кулаке","to clench"]]},
zui:{3:["嘴",0,"嘴巴"],4:["最",0,"最多"]},
zun:{1:["尊",0,"尊重"]},
zuo:{2:["昨",0,"昨天"],3:["左",0,"左边"],4:["坐",0,"乘坐"]}
};
var INI = [['b','p','m','f'],['d','t','n','l'],['g','k','h'],['j','q','x'],['zh','ch','sh','r'],['z','c','s'],['']];
var FIN = [
  { k: 'a', n: 'a · o · e', f: ['a','o','e','-i','ai','ei','ao','ou','an','en','ang','eng','ong','er'] },
  { k: 'i', n: 'i', f: ['i','ia','ie','iao','iu','ian','in','iang','ing','iong'] },
  { k: 'u', n: 'u', f: ['u','ua','uo','uai','ui','uan','un','uang','ueng'] },
  { k: 'v', n: 'ü', f: ['v','ve','van','vn'] }
];
var ZERO = { i:'yi',ia:'ya',ie:'ye',iao:'yao',iu:'you',ian:'yan','in':'yin',iang:'yang',ing:'ying',iong:'yong',u:'wu',ua:'wa',uo:'wo',uai:'wai',ui:'wei',uan:'wan',un:'wen',uang:'wang',ueng:'weng',v:'yu',ve:'yue',van:'yuan',vn:'yun' };
var ROWS = [].concat.apply([], INI), GI = {}; INI.forEach(function (g, i) { g.forEach(function (x) { GI[x] = i; }); });
// Bosh tovush + oxirgi tovush → yozilishi (jadvalda yo'q bo'lsa null)
function spell(i, f) {
  var s;
  if (f === '-i') s = /^(zh|ch|sh|r|z|c|s)$/.test(i) ? i + 'i' : null;
  else if (i === '') s = ZERO[f] || (FIN[0].f.indexOf(f) >= 0 && f !== 'ong' ? f : null);
  else if (/^[jqx]$/.test(i)) s = f.charAt(0) === 'v' ? i + 'u' + f.slice(1) : f.charAt(0) === 'i' ? i + f : null;
  else if (/^(zh|ch|sh|r|z|c|s)$/.test(i) && f === 'i') s = null;
  else if (f.charAt(0) === 'v') s = /^[nl]$/.test(i) ? i + f : null;
  else s = f === 'er' ? null : i + f;
  return s && S[s] ? s : null;
}
var MK = { a:'āáǎà', o:'ōóǒò', e:'ēéěè', i:'īíǐì', u:'ūúǔù', v:'ǖǘǚǜ' };
var SP = spell;
function mark(s, t) {
  t = +t; var i = -1, c;
  if (t >= 1 && t <= 4) { i = s.search(/[ae]/); if (i < 0) i = s.indexOf('ou'); if (i < 0) for (c = s.length - 1; c >= 0; c--) if (MK[s.charAt(c)]) { i = c; break; } }
  return (i < 0 ? s : s.slice(0, i) + MK[s.charAt(i)].charAt(t - 1) + s.slice(i + 1)).replace(/v/g, 'ü');
}
var show = function (x) { return x.replace(/v/g, 'ü'); };
function item(s, t) { var x = (S[s] || {})[t]; if (!x) return null; if (typeof x === 'string') x = [x]; return { c: x[0], m: x[1] || null, w: x[2] || null, say: x[3] || x[0] }; }
var ALL = []; ROWS.forEach(function (i) { FIN.forEach(function (g) { g.f.forEach(function (f) { var s = spell(i, f); if (s) ALL.push({ s: s, i: i, f: f, g: g.k }); }); }); });
var BY = {}; ALL.forEach(function (c) { BY[c.s] = c; });

/* ---- 4 til ---- */
function lang() { return window.HSKI18N ? window.HSKI18N.lang : 'uz'; }
function T(uz, ru, en, zh) { return { uz: uz, ru: ru, en: en, zh: zh }[lang()] || uz; }
var TI = {
  b: ["Havosiz «p»: lablar yumilib, yumshoq ochiladi.", 'Как «п» без придыхания.', 'Like «p» in «spy», no puff of air.', '双唇音，不送气。'],
  p: ["«p» kuchli havo bilan: qog'oz tebranadi.", '«П» с сильным выдохом: листок бумаги дрожит.', '«P» with a strong puff of air.', '双唇音，送气，纸会动。'],
  m: ["O'zbekcha «m» kabi.", 'Как русское «м».', 'Like English «m».', '双唇鼻音。'],
  f: ["O'zbekcha «f» kabi: tish pastki labga tegadi.", 'Как русское «ф».', 'Like English «f».', '上齿碰下唇。'],
  d: ["Havosiz «t»: til tish orqasida, ovoz jarangsiz.", 'Как «т» без придыхания.', 'Like «t» in «stay», no puff of air.', '舌尖音，不送气。'],
  t: ["«t» kuchli havo bilan.", '«Т» с сильным выдохом.', '«T» with a strong puff of air.', '舌尖音，送气。'],
  n: ["O'zbekcha «n» kabi: havo burundan chiqadi.", 'Как русское «н».', 'Like English «n».', '舌尖鼻音，气从鼻出。'],
  l: ["Yumshoq «l»: havo tilning ikki yonidan o'tadi.", 'Мягкое «л».', 'Like «l» in «leaf».', '边音，气从舌两边出。'],
  g: ["Havosiz «k»: til orqasi ko'tariladi.", 'Как «к» без придыхания.', 'Like «k» in «sky», no puff of air.', '舌根音，不送气。'],
  k: ["«k» kuchli havo bilan.", '«К» с сильным выдохом.', '«K» with a strong puff of air.', '舌根音，送气。'],
  h: ["O'zbekcha «x»ga yaqin, lekin yumshoqroq.", 'Как мягкое «х».', 'Like a rough «h».', '舌根擦音。'],
  j: ["Yumshoq, havosiz «ch»: til uchi pastda, lablar yoyiladi.", 'Мягкое «ць/чь» без придыхания, губы растянуты.', 'Soft «j», tongue tip down, lips spread.', '舌面音，不送气，嘴角向两边。'],
  q: ["Yumshoq «ch» kuchli havo bilan, lablar yoyiladi.", 'Мягкое «ч» с сильным выдохом.', 'Soft «ch» with a strong puff, lips spread.', '舌面音，送气，嘴角向两边。'],
  x: ["Juda yumshoq «sh»: til uchi pastda, lablar yoyiladi.", 'Мягкое «сь/щ», губы растянуты.', 'Between «s» and «sh», lips spread.', '舌面擦音，嘴角向两边。'],
  zh: ["Qattiq, havosiz «ch»: til uchi yuqoriga qayriladi.", 'Твёрдое «чж», кончик языка загнут вверх.', 'Like «j», tongue curled up, no puff.', '翘舌音，不送气。'],
  ch: ["Qattiq «ch» kuchli havo bilan, til uchi qayrilgan.", 'Твёрдое «ч» с выдохом, язык загнут вверх.', 'Like «ch», tongue curled up, strong puff.', '翘舌音，送气。'],
  sh: ["Qattiq «sh»: til uchi yuqoriga qayriladi.", 'Твёрдое «ш», язык загнут вверх.', 'Like «sh», tongue curled up.', '翘舌擦音。'],
  r: ["«j» (jurnal) bilan «r» orasida, til qayrilgan, titramaydi.", 'Между «ж» и «р», язык не дрожит.', 'Between «r» and French «j», no trill.', '翘舌浊音，舌头不颤。'],
  z: ["Havosiz «ts»: til tishlar orqasida.", 'Как «цз», без придыхания.', 'Like «ds» in «kids».', '平舌音，不送气。'],
  c: ["«ts» kuchli havo bilan. «k» yoki «s» emas!", '«Ц» с сильным выдохом. Не «к» и не «с»!', 'Like «ts» in «cats» with a strong puff.', '平舌音，送气。'],
  s: ["O'zbekcha «s» kabi.", 'Как русское «с».', 'Like English «s».', '平舌擦音。'],
  '': ["Bosh undosh yo'q. i, u, ü oldiga y yoki w yoziladi: yi, wu, yu.", 'Нет начального согласного. Перед i, u, ü пишется y или w: yi, wu, yu.', 'No initial. i, u, ü are written with y or w: yi, wu, yu.', '零声母。i、u、ü 前写 y 或 w：yi、wu、yu。']
};
var TF = {
  a: ["Og'iz keng ochiladi.", 'Рот широко открыт.', 'Mouth wide open.', '嘴巴张大。'],
  o: ["Lablar dumaloq. b, p, m, f dan keyin «uo»ga yaqin.", 'Губы круглые, после b, p, m, f близко к «уо».', 'Round lips; after b, p, m, f close to «uo».', '嘴唇圆，拼 b、p、m、f 时接近 uo。'],
  e: ["O'zbekcha «e» emas: til orqada, lablar yoyilgan, «i» (qish) bilan «o'» orasida.", 'Не «э»: язык сзади, губы не круглые.', 'Not «e» in «bed»: tongue back, lips unrounded.', '舌头靠后，嘴唇不圆。'],
  '-i': ["Bu «i» emas: undoshning o'zi cho'ziladi. zhi, shi, zi, si.", 'Это не «и»: просто тянется сам согласный.', 'Not «ee»: just hold the consonant.', '不是 i，把声母拉长。'],
  ai: ["«ay»: «choy»dagidek.", 'Как «ай».', 'Like «eye».', '从 a 滑到 i。'], ei: ["«ey».", 'Как «эй».', 'Like «ay» in «day».', '从 e 滑到 i。'],
  ao: ["«a»dan «o»ga sirg'aladi.", 'От «а» к «о».', 'Like «ow» in «cow».', '从 a 滑到 o。'], ou: ["«o»dan «u»ga, lablar torayadi.", 'От «о» к «у».', 'Like «oa» in «boat».', '从 o 滑到 u。'],
  an: ["Oxirida til uchi tepaga tegadi: aniq «n».", 'В конце кончик языка касается нёба.', 'End with the tongue tip up: clear «n».', '前鼻音，舌尖顶上齿龈。'],
  en: ["Qisqa «ı» + aniq «n».", 'Короткое «э» + чёткое «н».', 'Like «un» in «under».', '前鼻音，舌尖收尾。'],
  ang: ["Oxirida til uchi tegmaydi, ovoz burunda: «ng».", 'В конце «нг», кончик языка не касается нёба.', 'End in the nose: «ng», tongue tip down.', '后鼻音，舌根收尾。'],
  eng: ["«en» kabi boshlanadi, burundagi «ng» bilan tugaydi.", 'Начало как «en», в конце «нг».', 'Starts like «en», ends in «ng».', '后鼻音，舌根收尾。'],
  ong: ["«u»ga yaqin «o» + burundagi «ng».", 'Близко к «ун» с «нг».', 'Close to «oong».', '嘴唇圆，后鼻音。'],
  er: ["Til orqaga qayriladi: «ar»ga yaqin.", 'Язык загибается назад, близко к «ар».', 'Like «ar» with a curled tongue.', '卷舌音。'],
  i: ["O'zbekcha «i», lablar yoyilgan.", 'Как «и», губы растянуты.', 'Like «ee» in «see».', '嘴角向两边。'], ia: ["«ya».", 'Как «я».', 'Like «ya».', 'i 短，a 长。'], ie: ["«ye»: og'iz yarim ochiq.", 'Как «е» в «ель».', 'Like «ye» in «yes».', 'i 短，ê 长。'],
  iao: ["«yao»: uch unli bitta nafasda.", 'Как «яо», слитно.', 'Like «yow».', '三个音连起来。'], iu: ["«iou» deb aytiladi, o'rtadagi «o» yozilmaydi.", 'Читается «iou», «o» не пишется.', 'Said as «iou»; the «o» is not written.', '读 iou，写时省去 o。'],
  ian: ["«yen» deb aytiladi, «yan» emas!", 'Читается «ень», не «ян»!', 'Said «yen», not «yan»!', '读音接近 iên，不是 i+an。'], 'in': ["«in»: til uchi tepada tugaydi.", 'Как «инь», язык у нёба.', 'Like «in», tongue tip up.', '前鼻音。'],
  iang: ["«yang», burunda tugaydi.", 'Как «ян» с «нг».', 'Like «yang».', '后鼻音。'], ing: ["«ing», burunda tugaydi.", 'Как «ин» с «нг».', 'Like «ing» in «sing».', '后鼻音。'], iong: ["«yung»ga yaqin.", 'Близко к «юн» с «нг».', 'Close to «yoong».', '嘴唇圆，后鼻音。'],
  u: ["Lablar dumaloq va oldinga cho'zilgan.", 'Как «у», губы вытянуты.', 'Like «oo» in «food».', '嘴唇圆，向前。'], ua: ["«ua» tez aytiladi.", 'Как «уа», слитно.', 'Like «wa».', 'u 短，a 长。'], uo: ["«uo»: lablar dumaloq qoladi.", 'Как «уо».', 'Like «wo» in «wore».', 'u 短，o 长。'],
  uai: ["«uay» bitta nafasda.", 'Как «уай».', 'Like «why».', '三个音连起来。'], ui: ["«uei» deb aytiladi, «e» yozilmaydi.", 'Читается «uei», «e» не пишется.', 'Said as «uei»; the «e» is not written.', '读 uei，写时省去 e。'],
  uan: ["«uan», til uchi tepada tugaydi.", 'Как «уань», язык у нёба.', 'Like «wan», tongue tip up.', '前鼻音。'], un: ["«uen» deb aytiladi, «e» yozilmaydi.", 'Читается «uen», «e» не пишется.', 'Said as «uen»; the «e» is not written.', '读 uen，写时省去 e。'],
  uang: ["«uang», burunda tugaydi.", 'Как «уан» с «нг».', 'Like «wang».', '后鼻音。'], ueng: ["Faqat undoshsiz keladi: weng.", 'Только без согласного: weng.', 'Only without an initial: weng.', '只有 weng。'],
  v: ["Lablarni «u» qilib, «i» deb ayting. j, q, x, y dan keyin nuqtasiz: ju, yu.", 'Губы как для «у», а говорите «и». После j, q, x, y без точек: ju, yu.', 'Say «ee» with lips rounded for «oo». After j, q, x, y no dots: ju, yu.', '嘴唇像 u，舌头像 i。j、q、x、y 后不写两点。'],
  ve: ["«ü» + «e» (ye).", '«Ü» + «э».', '«ü» + «eh».', 'ü + ê。'], van: ["«ü» + «en» deb aytiladi.", 'Читается «ü» + «эн».', 'Said «ü» + «en».', '读音接近 ü + ên。'], vn: ["«ü» + til uchida «n».", '«Ü» + «н».', '«ü» + «n».', 'ü + 前鼻音。']
};
var TN = [null, ['Tekis, baland', 'Ровный, высокий', 'High and flat', '高平'], ["Ko'tariladi", 'Восходящий', 'Rising', '上升'], ["Pasayib ko'tariladi", 'Вниз и вверх', 'Dips, then rises', '先降后升'], ['Keskin tushadi', 'Резко вниз', 'Sharp fall', '下降'], ['Yengil, qisqa', 'Лёгкий, краткий', 'Light, short', '轻声']];
var CURVE = { 1: [5, 5], 2: [3, 3.6, 5], 3: [2, 1, 1.4, 4], 4: [5, 3.4, 1], 5: [2.6, 2.2] };
function pathOf(a, w, h, p) { return a.map(function (y, k) { return (k ? 'L' : 'M') + (p + k * (w - 2 * p) / Math.max(1, a.length - 1)).toFixed(1) + ' ' + (p + (5 - y) / 4 * (h - 2 * p)).toFixed(1); }).join(''); }
function curve(t, w, h, extra) { return '<svg class="jd-c" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true"><path class="m" d="' + pathOf(CURVE[t], w, h, 5) + '"/>' + (extra || '') + '</svg>'; }

/* ---- Yozib olingan ovozning ohang chizig'i (qurilmaning o'zida hisoblanadi) ---- */
function pitch(d, sr) {
  var st = Math.max(1, Math.round(sr / 12000)), x = [], i, k, r = sr / st;
  for (i = 0; i + st <= d.length; i += st) { var q = 0; for (k = 0; k < st; k++) q += d[i + k]; x.push(q / st); }
  var dc = x.reduce(function (a, b) { return a + b; }, 0) / (x.length || 1); for (i = 0; i < x.length; i++) x[i] -= dc;
  var W = Math.round(r * 0.04), H = Math.round(r * 0.01), lo = Math.floor(r / 420), hi = Math.ceil(r / 75), F = [], E = 0;
  for (i = 0; i + W + hi < x.length; i += H) {
    var e = 0; for (k = 0; k < W; k++) e += x[i + k] * x[i + k];
    var best = 0, bl = 0, C = [], l;
    for (l = lo; l <= hi; l++) { var s = 0, e2 = 0; for (k = 0; k < W; k++) { s += x[i + k] * x[i + k + l]; e2 += x[i + k + l] * x[i + k + l]; } C[l] = s / Math.sqrt(e * e2 + 1e-9); if (C[l] > best) { best = C[l]; bl = l; } }
    for (l = lo + 1; l < bl; l++) if (C[l] > best * 0.92 && C[l] >= C[l - 1] && C[l] >= (C[l + 1] || 0)) { bl = l; break; } // oktava xatosidan saqlanish
    E = Math.max(E, e); F.push({ e: e, f: best > 0.6 && bl ? 12 * Math.log(r / bl) / Math.LN2 : null });
  }
  // Eng uzun ovozli bo'lak
  var run = [], top = [], gap = 0;
  F.forEach(function (p) { if (p.f != null && p.e > E * 0.04) { if (gap > 3) run = []; gap = 0; run.push(p.f); if (run.length > top.length) top = run; } else gap++; });
  if (top.length < 8 || Math.sqrt(E / W) < 0.004) return null;
  top = top.map(function (v, n) { return top.slice(Math.max(0, n - 2), n + 3).sort(function (a, b) { return a - b; }); }).map(function (a) { return a[a.length >> 1]; });
  var N = 16, o = []; for (i = 0; i < N; i++) o.push(top[Math.round(i * (top.length - 1) / (N - 1))]);
  return o;
}
// Ovoz balandligi har kimda har xil: faqat shakli solishtiriladi (4 yarim ton = 1 bosqich, o'rtasi namuna o'rtasiga qo'yiladi)
function fit(p, t) {
  var avg = function (a) { return a.reduce(function (x, y) { return x + y; }, 0) / a.length; };
  var m = avg(p), c = avg(CURVE[t]), sp = Math.max.apply(null, p) - Math.min.apply(null, p), k = Math.min(0.32, sp ? 4 / sp : 1);
  var o = p.map(function (v) { return c + (v - m) * k; }), hi = Math.max.apply(null, o), lo = Math.min.apply(null, o), d = hi > 5 ? 5 - hi : lo < 1 ? 1 - lo : 0;
  return o.map(function (v) { return Math.max(1, Math.min(5, v + d)); });
}

/* ---- O'yin va test bo'limlari ---- */
var SC = [
  { k: 'a', n: ['a, o, e bilan', 'С a, o, e', 'With a, o, e', 'a、o、e 开头'], g: 'a', r: ['b','p','m','f','d','t','n','l','g','k','h'] },
  { k: 'z', n: ['zh ch sh r · z c s', 'zh ch sh r · z c s', 'zh ch sh r · z c s', 'zh ch sh r · z c s'], g: 'au', r: ['zh','ch','sh','r','z','c','s'] },
  { k: 'j', n: ['j q x', 'j q x', 'j q x', 'j q x'], g: 'iv', r: ['j','q','x'] },
  { k: 'n', n: ['n yoki ng', 'n или ng', 'n or ng', '前后鼻音'], f: ['an','ang','en','eng','ian','iang','in','ing','uan','uang'] },
  { k: 'all', n: ['Butun jadval', 'Вся таблица', 'Whole chart', '整张表'] }
];
function cells(ks) { var o = {}; SC.forEach(function (x) { if (ks.indexOf(x.k) >= 0) ALL.forEach(function (c) { if ((!x.g || x.g.indexOf(c.g) >= 0) && (!x.r || x.r.indexOf(c.i) >= 0) && (!x.f || x.f.indexOf(c.f) >= 0)) o[c.s] = 1; }); }); return o; }
var ptones = function (s) { return [1, 2, 3, 4].filter(function (t) { return S[s][t]; }); };
// Test savollari: bo'g'inlar takrorlanmaydi
function deal(ks, n) { var L = Object.keys(cells(ks)).filter(function (s) { return ptones(s).length; }), o = []; while (o.length < n && L.length) { var s = L.splice(Math.random() * L.length | 0, 1)[0], t = ptones(s); o.push([s, t[Math.random() * t.length | 0]]); } return o; }
var U = { g: null, t: 0, full: false }, stopAll = null;
function view(v, arg, A) {
  var esc = A.esc, wide = innerWidth >= 1000;
  if (!U.g) U.g = wide ? 'all' : 'a';
  var J = A.ST.jdv = A.ST.jdv || {}; J.h = J.h || {};
  var sel = null, selT = 0, run = 0, play = null, q = null, rec = null, mine = {}, dead = false, dirty = 0, warned = 0;
  var $ = function (s, r) { return (r || v).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || v).querySelectorAll(s)); };
  var alive = function () { return !dead && v.isConnected; };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  if (stopAll) stopAll();
  function halt() { run++; window.HSKAudio.stop(); $$('.jd-now').forEach(function (e) { e.classList.remove('jd-now'); }); var b = $('#jdStop'); if (b) b.hidden = true; }
  function quit() { if (dead) return; halt(); dead = true; if (rec && rec.on) rec.stop(); if (dirty) A.saveST(); document.removeEventListener('keydown', onKey); window.removeEventListener('ci:lang', redraw); window.removeEventListener('hashchange', gone); document.removeEventListener('fullscreenchange', fsch); document.body.classList.remove('jd-full'); if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); if (stopAll === quit) stopAll = null; }
  function gone() { if (!/^#jadval/.test(location.hash)) quit(); }
  function redraw() { if (!alive()) return quit(); if (rec && rec.on) rec.stop(); var s = sel, t = selT; q = null; if (A.test) return test(); draw(); if (s) open(s, t, true); }
  function fsch() { if (!document.fullscreenElement && U.full) { U.full = false; size(); } }
  stopAll = quit;
  document.addEventListener('keydown', onKey); window.addEventListener('ci:lang', redraw); window.addEventListener('hashchange', gone); document.addEventListener('fullscreenchange', fsch);

  function say(s, t, slow) {
    var x = item(s, t); if (!x) return Promise.resolve();
    return window.HSKAudio.speak(x.say, slow ? { force: true, rate: 0.6 } : { force: true }).then(function (r) {
      if (!r && alive() && Date.now() - warned > 15000 && (warned = Date.now())) A.toast(T('Ovoz chiqmadi: internetni tekshiring', 'Нет звука: проверьте интернет', 'No sound: check your internet', '没有声音，请检查网络'), 'warn');
      return r;
    }, function () {});
  }
  function heard(s) { if (J.h[s]) return; J.h[s] = 1; dirty++; if (dirty >= 5) { dirty = 0; A.saveST(); } var c = $('[data-s="' + s + '"]'); if (c && !q) c.classList.add('hd'); prog(); }
  function prog() { var e = $('#jdPr'); if (e) e.textContent = Object.keys(J.h).filter(function (k) { return BY[k]; }).length + ' / ' + ALL.length; }
  var tones = function (s) { return [1, 2, 3, 4].filter(function (t) { return S[s][t]; }).concat(S[s][5] ? [5] : []); };
  // Ketma-ket o'qish: [bo'g'in, ohang]; gap — takrorlash uchun pauza
  async function seq(list, slow, gap) {
    halt(); var my = run, b = $('#jdStop'); if (b && list.length > 5) b.hidden = false;
    for (var n = 0; n < list.length; n++) {
      if (my !== run || !alive()) return;
      var s = list[n][0], t = list[n][1];
      $$('.jd-now').forEach(function (e) { e.classList.remove('jd-now'); });
      var c = $('[data-s="' + s + '"]'); if (c) { c.classList.add('jd-now'); if (list.length > 5) c.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
      if (sel === s) { var tb = $('.jd-t[data-t="' + t + '"]'); if (tb) tb.classList.add('jd-now'); }
      heard(s); await say(s, t, slow); if (my !== run) return; await window.HSKAudio.waitEnd(5000); await wait(gap || 150);
    }
    if (my === run) halt();
  }
  function hear(s, t, slow) { return seq((t ? [t] : tones(s)).map(function (x) { return [s, x]; }), slow, 120); }
  var first = function (s) { return U.t && S[s][U.t] ? U.t : 0; };

  /* ---- Jadval ---- */
  function scope() { var o = {}; ALL.forEach(function (c) { if (U.g === 'all' || c.g === U.g) o[c.s] = 1; }); return o; }
  function table() {
    var on = q ? q.set : scope(), F = [], spell = function (i, f) { var s = SP(i, f); return s && on[s] ? s : null; };
    FIN.forEach(function (g) { g.f.forEach(function (f, n) { if (ROWS.some(function (i) { return spell(i, f); })) F.push([f, g.k, n]); }); });
    var R = ROWS.filter(function (i) { return F.some(function (f) { return spell(i, f[0]); }); });
    return { F: F, R: R, h: '<table class="jd-tb"><thead><tr><th class="jd-x"></th>' + F.map(function (f, n) { return '<th class="f-' + f[1] + (n && F[n - 1][1] !== f[1] ? ' br' : '') + '"><button data-f="' + f[0] + '">' + show(f[0]) + '</button></th>'; }).join('') + '</tr></thead><tbody>' +
      R.map(function (i, k) { return '<tr class="g' + GI[i] + (k && GI[R[k - 1]] !== GI[i] ? ' tp' : '') + '"><th><button data-i="' + i + '">' + (i || '∅') + '</button></th>' + F.map(function (f, n) { var s = spell(i, f[0]); return '<td' + (n && F[n - 1][1] !== f[1] ? ' class="br"' : '') + '>' + (s ? '<button data-s="' + s + '" class="' + (!q && J.h[s] ? 'hd' : '') + '">' + show(s) + '</button>' : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' };
  }
  function draw() {
    halt(); sel = null;
    v.innerHTML = '<div class="jd notr" data-noi18n>' +
      '<div class="jd-hd"><button class="icon-btn" id="jdX" aria-label="' + T('Orqaga', 'Назад', 'Back', '返回') + '">' + A.IC.back + '</button><h2>' + T('Pinyin jadvali', 'Таблица пиньинь', 'Pinyin chart', '拼音表') + (lang() === 'zh' ? '' : ' <small class="han">拼音表</small>') + '</h2>' +
      '<span class="jd-sp"></span><button class="btn sm" id="jdFs">⛶ <span>' + T('Katta ekran', 'Весь экран', 'Full screen', '全屏') + '</span></button><button class="btn sm" id="jdPr1">🖨 <span>' + T('Chop etish', 'Печать', 'Print', '打印') + '</span></button></div>' +
      '<div class="jd-bar" id="jdBar"></div><div id="jdQ"></div><div class="jd-wrap" id="jdW"></div><div id="jdP"></div></div>';
    $('#jdX').onclick = function () { if (A.hw) { quit(); A.back(); } else if (q) { q = null; draw(); } else if (U.full) full(false); else { quit(); A.back(); } };
    $('#jdFs').onclick = function () { full(!U.full); };
    $('#jdPr1').onclick = print;
    bar(); grid();
  }
  function bar() {
    var b = $('#jdBar'); if (q) { b.innerHTML = ''; return; }
    b.innerHTML = '<div class="seg jd-g">' + [['all', T('Hammasi', 'Все', 'All', '全部')]].concat(FIN.map(function (g) { return [g.k, g.n]; })).map(function (x) { return '<button data-g="' + x[0] + '" class="' + (U.g === x[0] ? 'active' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="seg jd-tn" aria-label="' + T('Bosilganda qaysi ohang o\'qilsin', 'Какой тон читать', 'Which tone to play', '点击时读哪个声调') + '">' + [0, 1, 2, 3, 4].map(function (t) { return '<button data-tn="' + t + '" class="' + (U.t === t ? 'active' : '') + '">' + (t ? mark('a', t) : T('4 ohang', '4 тона', '4 tones', '四声')) + '</button>'; }).join('') + '</div>' +
      '<input class="input jd-s" id="jdS" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + T('Qidirish: zhuang, 妈', 'Поиск: zhuang, 妈', 'Search: zhuang, 妈', '查找：zhuang、妈') + '">' +
      '<button class="btn sm" id="jdRnd">🎲 ' + T('Tasodifiy', 'Случайный', 'Random', '随机') + '</button><button class="btn sm primary" id="jdGo">🎯 ' + T("Topish o'yini", 'Игра «Найди»', 'Find it game', '听音找拼音') + '</button>' +
      (A.staff ? '<button class="btn sm" id="jdSd">📤 ' + T('Test yuborish', 'Отправить тест', 'Send a test', '发测试') + '</button><button class="btn sm" id="jdRs">📊 ' + T('Natijalar', 'Результаты', 'Results', '成绩') + '</button>' : '') +
      '<button class="btn sm danger" id="jdStop" hidden>⏹ ' + T("To'xtatish", 'Стоп', 'Stop', '停止') + '</button><span class="small muted jd-pr">👂 <b id="jdPr"></b></span>';
    $$('[data-g]', b).forEach(function (x) { x.onclick = function () { U.g = x.dataset.g; var s = sel; close(); bar(); grid(); if (s && BY[s] && (U.g === 'all' || BY[s].g === U.g)) open(s, 0, true); }; });
    $$('[data-tn]', b).forEach(function (x) { x.onclick = function () { U.t = +x.dataset.tn; $$('[data-tn]', b).forEach(function (y) { y.classList.toggle('active', y === x); }); }; });
    $('#jdS').oninput = function () { find(this.value, false); };
    $('#jdS').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); find(this.value, true); } };
    $('#jdRnd').onclick = random; $('#jdGo').onclick = setup; if (A.staff) { $('#jdSd').onclick = function () { A.send(); }; $('#jdRs').onclick = function () { A.results(); }; } $('#jdStop').onclick = halt; prog();
  }
  function find(x, go) {
    x = x.trim().toLowerCase(); $$('.jd-hit').forEach(function (e) { e.classList.remove('jd-hit'); }); $('#jdW').classList.remove('srch'); if (!x) return;
    var t = 0, s = null, h = /[\u3400-\u9fff]/.exec(x);
    if (h) ALL.some(function (c) { return tones(c.s).some(function (k) { if (item(c.s, k).c === h[0]) { s = c.s; t = k; return true; } }); });
    else { for (var k in MK) for (var n = 0; n < 4; n++) if (x.indexOf(MK[k].charAt(n)) >= 0) { t = n + 1; x = x.replace(MK[k].charAt(n), k); } x = x.replace(/ü|u:/g, 'v').replace(/([1-5])$/, function (m) { t = +m; return ''; }); if (BY[x]) s = x; }
    if (go && !s && !h) { var L = ALL.filter(function (c) { return c.s.indexOf(x) === 0; }); if (L.length === 1) s = L[0].s; }
    if (go) { if (!s) return A.toast(T("Bunday bo'g'in topilmadi", 'Такого слога нет', 'No such syllable', '没有这个音节'), 'warn'); if (U.g !== 'all' && BY[s].g !== U.g) { U.g = BY[s].g; $$('[data-g]').forEach(function (y) { y.classList.toggle('active', y.dataset.g === U.g); }); grid(); } $('#jdS').blur(); return open(s, t); }
    var hit = $$('#jdW [data-s]').filter(function (e) { return h ? e.dataset.s === s : e.dataset.s.indexOf(x) === 0; });
    if (hit.length) { $('#jdW').classList.add('srch'); hit.forEach(function (e) { e.classList.add('jd-hit'); }); hit[0].scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  }
  function grid() {
    var T1 = table(), w = $('#jdW'); w.classList.remove('srch'); w.innerHTML = T1.h; w._n = [T1.F.length, T1.R.length]; size();
    $$('[data-s]', w).forEach(function (b) { b.onclick = function () { if (q) return q.pick(b.dataset.s); open(b.dataset.s, first(b.dataset.s)); }; });
    $$('[data-i]', w).forEach(function (b) { b.onclick = function () { if (!q) line('i', b.dataset.i); }; });
    $$('[data-f]', w).forEach(function (b) { b.onclick = function () { if (!q) line('f', b.dataset.f); }; });
  }
  // Katta ekranda katak va harf ekranga moslanadi
  function size() {
    var w = $('#jdW'); if (!w) return; document.body.classList.toggle('jd-full', U.full); w.parentNode.classList.toggle('full', U.full);
    var W = w.clientWidth, big = W >= 900, h = U.full ? Math.floor((w.clientHeight - 6) / (w._n[1] + 1)) : 0, set = function (k, x) { w.style.setProperty(k, x + 'px'); };
    set('--ch', U.full ? Math.max(big ? 28 : 40, Math.min(h, 84)) : 42);
    // Keng ekranda ustunlar sig'adigan eng katta harf tanlanadi, telefonda jadval yonga suriladi
    set('--cw', big ? 28 : 46);
    var fs = big ? Math.min(34, U.full ? Math.max(14, h * 0.6) : 22) : U.full ? 16 : 15, tb = w.firstChild;
    for (; ; fs -= 1) { set('--fs', fs); if (!big || fs <= 13 || w.scrollWidth <= W + 1) break; }
  }
  function full(on) {
    U.full = on; var b = $('#jdFs span'); size();
    if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().then(function () { setTimeout(function () { if (alive()) size(); }, 250); }, function () {});
    if (!on && document.fullscreenElement) document.exitFullscreen().catch(function () {});
    if (b) b.textContent = on ? T('Kichraytirish', 'Свернуть', 'Exit', '退出全屏') : T('Katta ekran', 'Весь экран', 'Full screen', '全屏');
    setTimeout(function () { if (alive()) size(); }, 60);
  }
  addEventListener('resize', function rs() { if (!alive()) return removeEventListener('resize', rs); size(); });

  /* ---- Pastdagi oyna ---- */
  function close() { sel = null; halt(); $('#jdP').innerHTML = ''; $('#jdW').classList.remove('has'); $$('.jd-sel,.jd-ln').forEach(function (e) { e.classList.remove('jd-sel', 'jd-ln'); }); }
  function panel(h) { $('#jdP').innerHTML = '<div class="jd-p"><button class="icon-btn jd-cl" aria-label="' + T('Yopish', 'Закрыть', 'Close', '关闭') + '">✕</button>' + h + '</div>'; $('#jdW').classList.add('has'); $('.jd-cl').onclick = close; }
  // Tanlangan katak ochilgan oyna tagida qolmasin
  function vis(b) {
    b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    var p = $('.jd-p'), w = $('#jdW'); if (!p) return; var d = function () { return b.getBoundingClientRect().bottom + 10 - p.getBoundingClientRect().top; };
    if (d() > 0 && !U.full) window.scrollBy(0, d()); if (d() > 0) w.scrollTop += d();
  }
  function mean(x) {
    var l = lang(); if (l === 'zh') return '';
    if (x.m) return x.m[l === 'ru' ? 1 : l === 'en' ? 2 : 0];
    var w = x.py && A.word(x.c, x.py); return w || '';
  }
  function info(s, t) { var x = item(s, t); if (x) { x.py = t === 5 ? show(s) : mark(s, t); } return x; }
  function open(s, t, quiet) {
    close(); if (rec && rec.on) rec.stop(); mine = {}; sel = s; var c = BY[s];
    var b = $('[data-s="' + s + '"]'); if (b) { b.classList.add('jd-sel'); }
    selT = t || tones(s)[0];
    var zero = !c.i && show(c.f) !== show(s), JF = A.juft(c);
    panel('<div class="jd-top"><div class="jd-big">' + show(s) + '</div><div class="jd-br"><span class="jd-ch g' + GI[c.i] + '">' + (c.i || '∅') + '</span><i>+</i><span class="jd-ch f-' + c.g + '">' + show(c.f) + '</span>' + (zero || /^[jqx]$/.test(c.i) && c.g === 'v' ? '<i>→</i><b>' + show(s) + '</b>' : '') + '</div></div>' +
      '<div class="jd-ts">' + [1, 2, 3, 4].concat(S[s][5] ? [5] : []).map(function (k) { var x = info(s, k); return x ? '<button class="jd-t t' + k + '" data-t="' + k + '">' + curve(k, 54, 34) + '<b>' + x.py + '</b><span class="han">' + x.c + '</span><small>' + esc(mean(x) || (lang() !== 'zh' && x.w) || '') + '</small></button>' : '<div class="jd-t off">' + curve(k, 54, 34) + '<b>' + mark(s, k) + '</b><small>' + T("so'z yo'q", 'нет слова', 'no word', '无常用字') + '</small></div>'; }).join('') + '</div>' +
      '<div id="jdW1" class="jd-w1"></div>' +
      '<div class="jd-act"><button class="btn primary" id="jdA">🔊 ' + T('Ketma-ket', 'Подряд', 'Play all', '连读') + '</button><button class="btn" id="jdSl">🐢 ' + T('Sekin', 'Медленно', 'Slow', '慢速') + '</button><button class="btn" id="jdR">🎙 ' + T("O'zim aytaman", 'Скажу сам', 'My turn', '我来读') + '</button><span class="jd-sp"></span><button class="icon-btn" id="jdPv" aria-label="' + T('Oldingi', 'Назад', 'Previous', '上一个') + '">‹</button><button class="icon-btn" id="jdNx" aria-label="' + T('Keyingi', 'Далее', 'Next', '下一个') + '">›</button></div>' +
      '<div id="jdRec"></div>' +
      '<ul class="jd-tip"><li><b>' + (c.i || '∅') + '</b> ' + esc(tip(TI[c.i])) + '</li><li><b>' + show(c.f) + '</b> ' + esc(tip(TF[c.f])) + '</li></ul>' +
      (JF.length ? '<div class="jd-jf"><span class="small muted">👂 ' + T("O'xshashidan farqlash:", 'Не путать с похожим:', 'Tell it apart:', '辨音练习：') + '</span>' + JF.map(function (g) { return '<button class="chip" data-j="' + g.id + '">' + g.a + ' / ' + g.b + '</button>'; }).join('') + '</div>' : ''));
    if (b) setTimeout(function () { if (sel === s && alive()) vis(b); }, quiet ? 350 : 40);
    $$('.jd-t[data-t]').forEach(function (x) { x.onclick = function () { tone(+x.dataset.t); hear(s, selT); }; });
    $('#jdA').onclick = function () { hear(s, 0); }; $('#jdSl').onclick = function () { hear(s, selT, true); };
    $('#jdR').onclick = record; $('#jdPv').onclick = function () { step(-1, 0); }; $('#jdNx').onclick = function () { step(1, 0); };
    $$('[data-j]').forEach(function (x) { x.onclick = function () { quit(); A.go('tovush', x.dataset.j); }; });
    tone(selT); if (!quiet) hear(s, t || 0);
  }
  var tip = function (a) { return a ? a[{ uz: 0, ru: 1, en: 2, zh: 3 }[lang()] || 0] : ''; };
  function tone(t) {
    selT = t; $$('.jd-t').forEach(function (x) { x.classList.toggle('on', +x.dataset.t === t); });
    var x = info(sel, t), W = x && x.w ? A.find(x.w) : null, e = $('#jdW1');
    e.innerHTML = '<span class="jd-tl">' + (t === 5 ? T('Yengil ohang', 'Лёгкий тон', 'Neutral tone', '轻声') : T(t + '-ohang', t + '-й тон', 'Tone ' + t, '第' + '零一二三四'.charAt(t) + '声')) + ': ' + tip(TN[t]).toLowerCase() + '</span>' + (W ? '<button class="chip" id="jdEx">🔊 <span class="han">' + esc(W.h) + '</span> ' + esc(W.p) + (lang() === 'zh' ? '' : ' · ' + esc(W.m)) + '</button>' : '');
    if (W) $('#jdEx').onclick = function () { halt(); window.HSKAudio.speak(W.h, { force: true }); };
    showRec();
  }
  function step(dx, dy) {
    var L = $$('#jdW [data-s]').map(function (b) { return b.dataset.s; }); if (!L.length) return;
    if (!sel) return open(L[0], first(L[0]));
    if (dy) { var c = BY[sel], R = ROWS.slice(), k = R.indexOf(c.i) + dy; for (; k >= 0 && k < R.length; k += dy) { var s = spell(R[k], c.f); if (s && L.indexOf(s) >= 0) return open(s, first(s)); } return; }
    var n = L.indexOf(sel) + dx; if (n >= 0 && n < L.length) open(L[n], first(L[n]));
  }
  function onKey(e) {
    if (!alive()) return quit(); if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '') || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal-wrap')) return;
    var k = e.key;
    if (k === 'Escape') { if ($('.jd-ov')) $('.jd-ov').remove(); else if ($('.jd-p') && !q) close(); else if (U.full && !document.fullscreenElement) full(false); return; }
    if (q || $('.jd-ov')) return;
    var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
    if (d) { e.preventDefault(); return step(d[0], d[1]); }
    if (sel && /^[1-5]$/.test(k) && S[sel][k]) { tone(+k); hear(sel, +k); }
    if (sel && k === ' ' && (e.target || {}).tagName !== 'BUTTON') { e.preventDefault(); hear(sel, selT); }
  }
  // Qator yoki ustun: tovush izohi va hammasini ketma-ket o'qish
  function line(k, x) {
    close(); var L = $$('#jdW [data-s]').map(function (b) { return BY[b.dataset.s]; }).filter(function (c) { return c[k] === x; });
    L.forEach(function (c) { $('[data-s="' + c.s + '"]').classList.add('jd-ln'); });
    var pt = function (c) { return U.t && S[c.s][U.t] ? U.t : tones(c.s)[0]; };
    panel('<div class="jd-top"><div class="jd-big">' + (x ? show(x) : '∅') + '</div><p class="jd-lt">' + esc(tip(k === 'i' ? TI[x] : TF[x])) + '</p></div><div class="jd-ls">' + L.map(function (c) { return '<button class="chip" data-l="' + c.s + '">' + mark(c.s, pt(c)) + ' <span class="han">' + item(c.s, pt(c)).c + '</span></button>'; }).join('') + '</div>' +
      '<div class="jd-act"><button class="btn primary" id="jdLn">▶ ' + T("Birin-ketin o'qish", 'Читать подряд', 'Read them all', '依次朗读') + '</button><button class="btn" id="jdLr">🗣 ' + T('Pauza bilan (ortidan takrorlash)', 'С паузой для повтора', 'With pauses to repeat', '跟读（有停顿）') + '</button></div>');
    var P = L.map(function (c) { return [c.s, pt(c)]; });
    $('#jdLn').onclick = function () { seq(P, false, 250); }; $('#jdLr').onclick = function () { seq(P, false, 1700); };
    $$('[data-l]').forEach(function (b) { b.onclick = function () { seq([[b.dataset.l, pt(BY[b.dataset.l])]]); }; });
  }

  /* ---- 🎙 O'zim aytaman: ovoz qurilmadan chiqmaydi ---- */
  function showRec() {
    var e = $('#jdRec'); if (!e) return; var m = mine[selT]; if (!m) { e.innerHTML = ''; return; }
    e.innerHTML = '<div class="jd-rec">' + curve(selT, 150, 74, m.p ? '<path class="u" d="' + pathOf(fit(m.p, selT), 150, 74, 5) + '"/>' : '') +
      '<div><p>' + (m.p ? '<i class="k1"></i>' + T('Namuna', 'Образец', 'Model', '标准') + ' <i class="k2"></i>' + T('Siz', 'Вы', 'You', '你') : T("Ohang chizig'i chiqmadi: balandroq va yaqinroqdan ayting", 'Линия тона не получилась: скажите громче и ближе', 'Could not draw your tone: speak louder and closer', '没有识别出声调，请靠近并大声一点')) + '</p><div class="row"><button class="btn sm" id="jdCmp">🔁 ' + T('Solishtirish', 'Сравнить', 'Compare', '对比') + '</button><button class="btn sm" id="jdMe">▶ ' + T('Mening ovozim', 'Мой голос', 'My voice', '我的录音') + '</button></div></div></div>';
    var me = function () { return new Promise(function (r) { var a = new Audio(m.url); a.onended = a.onerror = r; a.play().catch(r); setTimeout(r, 4000); }); };
    $('#jdMe').onclick = function () { halt(); me(); };
    $('#jdCmp').onclick = async function () { halt(); var my = run; await say(sel, selT); await window.HSKAudio.waitEnd(5000); if (my === run && alive()) me(); };
  }
  async function record() {
    var b = $('#jdR'), s = sel, t = selT; if (rec && rec.on) return rec.stop();
    halt(); rec = A.recorder(3); var lab = b.innerHTML;
    var ok = await rec.start(async function (blob) {
      var p = null; try { var C = window.AudioContext || window.webkitAudioContext, cx = new C(), buf = await cx.decodeAudioData(await blob.arrayBuffer()); p = pitch(buf.getChannelData(0), buf.sampleRate); cx.close(); } catch (e) {}
      if (!alive()) return; if (b.isConnected) { b.innerHTML = lab; b.classList.remove('danger'); }
      if (sel !== s) return; mine[t] = { url: URL.createObjectURL(blob), p: p }; if (selT !== t) tone(t); else showRec(); $('#jdRec').scrollIntoView({ block: 'nearest' });
    });
    if (ok && b.isConnected) { b.innerHTML = '⏹ ' + mark(s, t) + '…'; b.classList.add('danger'); }
  }

  /* ---- 🎲 Tasodifiy bo'g'in (sinf uchun): avval o'qiladi, keyin tekshiriladi ---- */
  function random() {
    close(); var L = $$('#jdW [data-s]').map(function (b) { return b.dataset.s; }), last = null, o = document.createElement('div'); o.className = 'jd-ov'; v.firstChild.appendChild(o);
    var next = function () {
      halt(); var s; do s = L[Math.random() * L.length | 0]; while (s === last && L.length > 1); last = s;
      var ts = [1, 2, 3, 4].filter(function (t) { return S[s][t]; }), t = ts.indexOf(U.t) >= 0 ? U.t : ts.length ? ts[Math.random() * ts.length | 0] : 5, x = info(s, t);
      o.innerHTML = '<button class="icon-btn jd-cl" aria-label="' + T('Yopish', 'Закрыть', 'Close', '关闭') + '">✕</button><div class="jd-ov1">' + x.py + '</div><div class="jd-ov2" id="jdAn"><span class="muted">' + T("Avval o'qing, keyin tekshiring", 'Сначала прочитайте, потом проверьте', 'Read it first, then check', '先读，再听') + '</span></div><div class="row"><button class="btn lg" id="jdCh">🔊 ' + T('Tekshirish', 'Проверить', 'Check', '听答案') + '</button><button class="btn primary lg" id="jdN">🎲 ' + T('Keyingisi', 'Следующий', 'Next', '下一个') + '</button></div>';
      $('.jd-cl', o).onclick = function () { halt(); o.remove(); }; $('#jdN', o).onclick = next;
      $('#jdCh', o).onclick = function () { $('#jdAn', o).innerHTML = '<b class="han">' + x.c + '</b> ' + esc(mean(x)); heard(s); say(s, t); };
      $('#jdN', o).focus();
    };
    if (L.length) next();
  }

  /* ---- 🎯 Topish o'yini ---- */
  function setup() {
    close(); var B = J.b || {};
    panel('<h3>🎯 ' + T("Topish o'yini", 'Игра «Найди»', 'Find it game', '听音找拼音') + '</h3><p class="muted">' + T("Bo'g'inni eshiting va jadvaldan toping. 10 ta savol.", 'Послушайте слог и найдите его в таблице. 10 вопросов.', 'Listen and find the syllable in the chart. 10 questions.', '听音节，在表中找到它。共10题。') + '</p><div class="jd-sc">' + SC.map(function (x) { return '<button class="btn" data-sc="' + x.k + '"><b>' + tip(x.n) + '</b>' + (B[x.k] != null ? '<small>' + T('Eng yaxshi', 'Рекорд', 'Best', '最佳') + ': ' + B[x.k] + '/10</small>' : '') + '</button>'; }).join('') + '</div>' + (A.staff ? '<div class="jd-act"><button class="btn primary" id="jdSnd">📤 ' + T('Guruhga test qilib yuborish', 'Отправить группе как тест', 'Send to a group as a test', '发给班级做测试') + '</button></div>' : ''));
    if ($('#jdSnd')) $('#jdSnd').onclick = function () { A.send(); };
    $$('[data-sc]').forEach(function (b) { b.onclick = function () { game(SC.filter(function (x) { return x.k === b.dataset.sc; })[0]); }; });
  }
  function game(sc) {
    q = { sc: sc, set: cells([sc.k]), n: 0, ok: 0, bad: [] }; var N = 10, me = q; draw();
    var L = $$('#jdW [data-s]').map(function (b) { return b.dataset.s; }).filter(function (s) { return tones(s)[0] < 5; }), K = [], busy = true, cur = null, tries = 0;
    while (K.length < N) { var s = L[Math.random() * L.length | 0]; if (K.indexOf(s) < 0) K.push(s); }
    var top = function (msg) { $('#jdQ').innerHTML = '<div class="jd-qb"><b>' + Math.min(me.n + 1, N) + ' / ' + N + '</b><button class="btn primary" id="jdQs">🔊 ' + T('Eshitish', 'Слушать', 'Listen', '听') + '</button><button class="btn" id="jdQl">🐢</button><span id="jdQm">' + (msg || T('Eshitilganini jadvaldan bosing', 'Нажмите услышанное в таблице', 'Tap what you hear', '点出你听到的音节')) + '</span><b class="jd-sp2">✅ ' + me.ok + '</b></div>'; $('#jdQs').onclick = function () { say(cur.s, cur.t); }; $('#jdQl').onclick = function () { say(cur.s, cur.t, true); }; };
    var next = function () {
      if (q !== me || !alive()) return; $$('.jd-r,.jd-w').forEach(function (e) { e.classList.remove('jd-r', 'jd-w'); });
      if (me.n >= N) return fin();
      var s = K[me.n], ts = [1, 2, 3, 4].filter(function (t) { return S[s][t]; }); cur = { s: s, t: ts[Math.random() * ts.length | 0] }; tries = 0; busy = false; top(); say(cur.s, cur.t);
    };
    me.pick = function (s) {
      if (busy) return; var b = $('[data-s="' + s + '"]'), ok = s === cur.s; heard(cur.s);
      if (ok) { busy = true; b.classList.add('jd-r'); if (!tries) me.ok++; top('✅ <b>' + mark(cur.s, cur.t) + '</b> <span class="han">' + item(cur.s, cur.t).c + '</span>'); me.n++; return setTimeout(next, 1000); }
      b.classList.add('jd-w'); tries++;
      if (tries === 1) { me.bad.push([cur.s, cur.t, s]); var a = BY[s], c = BY[cur.s]; top('❌ ' + show(s) + '. ' + (a.i === c.i ? T('Boshi to\'g\'ri, oxiri boshqa', 'Начало верно, финаль другая', 'Right start, different ending', '声母对了，韵母不对') : a.f === c.f ? T("Oxiri to'g'ri, boshi boshqa", 'Финаль верна, начало другое', 'Right ending, different start', '韵母对了，声母不对') : T('Yana bir marta tinglang', 'Послушайте ещё раз', 'Listen once more', '再听一遍'))); return say(cur.s, cur.t); }
      busy = true; var r = $('[data-s="' + cur.s + '"]'); r.classList.add('jd-r'); r.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      top('❌ ' + T("To'g'risi", 'Правильно', 'Answer', '正确答案') + ': <b>' + mark(cur.s, cur.t) + '</b> <span class="han">' + item(cur.s, cur.t).c + '</span>'); say(cur.s, cur.t, true); me.n++; setTimeout(next, 2600);
    };
    var fin = function () {
      J.b = J.b || {}; J.b[sc.k] = Math.max(J.b[sc.k] || 0, me.ok); dirty = 0; A.saveST(); A.done(me.ok, N);
      var bad = me.bad; q = null; draw();
      panel('<h3>' + (me.ok >= 8 ? '🎉 ' : '') + me.ok + ' / ' + N + '</h3><p class="muted">' + (bad.length ? T('Adashganlaringiz. Ikkalasini tinglab solishtiring:', 'Ваши ошибки. Послушайте и сравните:', 'Your mistakes. Listen and compare:', '错题，听一听，比一比：') : T('Hammasi birinchi urinishda!', 'Всё с первой попытки!', 'All on the first try!', '全部一次答对！')) + '</p><div class="jd-ls">' + bad.map(function (x) { var t2 = S[x[2]][x[1]] ? x[1] : tones(x[2])[0]; return '<span class="jd-pair"><button class="chip" data-b="' + x[0] + '" data-bt="' + x[1] + '">✅ ' + mark(x[0], x[1]) + '</button><button class="chip" data-b="' + x[2] + '" data-bt="' + t2 + '">❌ ' + mark(x[2], t2) + '</button></span>'; }).join('') + '</div><div class="jd-act"><button class="btn primary" id="jdAg">🔁 ' + T('Yana', 'Ещё раз', 'Again', '再来') + '</button><button class="btn" id="jdOt">' + T('Boshqa bo\'lim', 'Другой раздел', 'Another set', '换一组') + '</button></div>');
      $$('[data-b]').forEach(function (b) { b.onclick = function () { seq([[b.dataset.b, +b.dataset.bt]]); }; });
      $('#jdAg').onclick = function () { game(sc); }; $('#jdOt').onclick = setup;
    };
    next();
  }

  /* ---- 📤 Laoshi yuborgan test: har savolga bitta javob, yarmida chiqsa o'sha joydan davom etadi ---- */
  function test() {
    var X = A.test, P = X.load() || { K: deal(X.sc, X.n), n: 0, ok: 0, b: [], t0: Date.now() }, N = P.K.length, busy = true, cur = null, got = null;
    var me = q = { set: cells(X.sc) }; draw(); $('#jdPr1').hidden = true; X.save(P); $('.jd-hd h2').textContent = X.title;
    var bar = function (msg, tn) {
      $('#jdQ').innerHTML = '<div class="jd-qb"><b>' + Math.min(P.n + 1, N) + ' / ' + N + '</b><button class="btn primary" id="jdQs">🔊 ' + T('Eshitish', 'Слушать', 'Listen', '听') + '</button><button class="btn" id="jdQl">🐢</button><span id="jdQm">' + (msg || (X.tn ? T("Bo'g'inni bosing, keyin ohangini tanlang", 'Нажмите слог, затем выберите тон', 'Tap the syllable, then its tone', '先点音节，再选声调') : T('Eshitilganini jadvaldan bosing', 'Нажмите услышанное в таблице', 'Tap what you hear', '点出你听到的音节'))) + '</span></div>' +
        (tn ? '<div class="jd-tq">' + [1, 2, 3, 4].map(function (t) { return '<button class="btn" data-q="' + t + '">' + curve(t, 54, 30) + '<b>' + mark(tn, t) + '</b></button>'; }).join('') + '</div>' : '') + '<div class="xpbar-b jd-pg0"><i style="width:' + Math.round(P.n / N * 100) + '%"></i></div>';
      $('#jdQs').onclick = function () { say(cur[0], cur[1]); }; $('#jdQl').onclick = function () { say(cur[0], cur[1], true); };
      $$('[data-q]').forEach(function (b) { b.onclick = function () { answer(got, +b.dataset.q); }; });
    };
    var next = function () {
      if (q !== me || !alive()) return; $$('.jd-r,.jd-w,.jd-sel').forEach(function (e) { e.classList.remove('jd-r', 'jd-w', 'jd-sel'); });
      if (P.n >= N) return fin(); cur = P.K[P.n]; got = null; busy = false; bar(); say(cur[0], cur[1]);
    };
    me.pick = function (s) {
      if (busy) return; if (!X.tn) return answer(s, 0);
      got = s; $$('.jd-sel').forEach(function (e) { e.classList.remove('jd-sel'); }); $('[data-s="' + s + '"]').classList.add('jd-sel'); bar(T('Endi ohangini tanlang', 'Теперь выберите тон', 'Now choose the tone', '现在选声调'), s);
    };
    var answer = function (s, t) {
      if (busy || !s) return; busy = true; var a = s === cur[0], ok = a && (!t || t === cur[1]); if (ok) P.ok++; else P.b.push([cur[0], cur[1], s, t]); P.n++; X.save(P);
      $$('.jd-sel').forEach(function (e) { e.classList.remove('jd-sel'); }); if (!a) $('[data-s="' + s + '"]').classList.add('jd-w'); var r = $('[data-s="' + cur[0] + '"]'); r.classList.add('jd-r'); r.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      P.n--; bar((ok ? '✅ ' : '❌ ' + (a ? T("Bo'g'in to'g'ri, ohang boshqa", 'Слог верный, тон другой', 'Right syllable, wrong tone', '音节对了，声调不对') : T("To'g'risi", 'Правильно', 'Answer', '正确答案')) + ': ') + '<b>' + mark(cur[0], cur[1]) + '</b> <span class="han">' + item(cur[0], cur[1]).c + '</span>'); P.n++;
      if (!ok) say(cur[0], cur[1]); setTimeout(next, ok ? 900 : 2300);
    };
    var fin = function () {
      var bad = P.b, note = X.done(P, N); q = me; $('#jdW').innerHTML = ''; $('#jdW').hidden = true;
      $('#jdQ').innerHTML = '<div class="card-ui jd-fin"><h3>' + (P.ok / N >= 0.8 ? '🎉 ' : '') + P.ok + ' / ' + N + ' · ' + Math.round(P.ok / N * 100) + '%</h3><p class="muted">' + esc(note) + '</p>' + (bad.length ? '<p>' + T('Adashganlaringizni tinglab solishtiring:', 'Послушайте и сравните ошибки:', 'Listen and compare your mistakes:', '错题，听一听，比一比：') + '</p>' : '') + '<div class="jd-ls">' + bad.map(function (x) { var t2 = x[3] || (S[x[2]][x[1]] ? x[1] : ptones(x[2])[0]); return '<span class="jd-pair"><button class="chip" data-b="' + x[0] + '" data-bt="' + x[1] + '">✅ ' + mark(x[0], x[1]) + '</button><button class="chip" ' + (S[x[2]][t2] ? 'data-b="' + x[2] + '" data-bt="' + t2 + '"' : 'disabled') + '>❌ ' + mark(x[2], t2) + '</button></span>'; }).join('') + '</div><div class="jd-act"><button class="btn primary" id="jdFn">' + T('Tayyor', 'Готово', 'Done', '完成') + '</button></div></div>';
      $$('[data-b]').forEach(function (b) { b.onclick = function () { say(b.dataset.b, +b.dataset.bt); }; });
      $('#jdFn').onclick = $('#jdX').onclick; X.clear(); A.test = null; q = me;
    };
    next();
  }

  /* ---- 🖨 A4, yotiq, ikki bet ---- */
  function print() {
    halt(); var q0 = q; q = null; var pg = function (gs) {
      var F = []; gs.forEach(function (g) { g.f.forEach(function (f) { F.push(f); }); });
      var R = ROWS.filter(function (i) { return F.some(function (f) { return spell(i, f); }); });
      return '<section class="jd-pg"><header><b>拼音表 · ' + T('Pinyin jadvali', 'Таблица пиньинь', 'Pinyin chart', '') + '</b><span>mā má mǎ mà</span><small>' + T('Samarqand davlat chet tillari instituti qoshidagi Konfutsiy instituti', 'Институт Конфуция при СамГИИЯ', 'Confucius Institute, Samarkand', '撒马尔罕国立外国语学院孔子学院') + '</small></header><table><tr><th></th>' + F.map(function (f) { return '<th>' + show(f) + '</th>'; }).join('') + '</tr>' + R.map(function (i, k) { return '<tr class="' + (k && GI[R[k - 1]] !== GI[i] ? 'tp' : '') + '"><th>' + (i || '∅') + '</th>' + F.map(function (f) { var s = spell(i, f); return '<td>' + (s ? show(s) : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></section>';
    };
    var h = '<div class="jd-print notr" data-noi18n>' + pg([FIN[0]]) + pg([FIN[1], FIN[2], FIN[3]]) + '</div>'; q = q0;
    if (U.full) full(false); A.print(h, T('Pinyin jadvali', 'Таблица пиньинь', 'Pinyin chart', '拼音表'));
  }

  if (A.test) return test();
  draw();
  if (arg && BY[arg]) { if (U.g !== 'all' && BY[arg].g !== U.g) { U.g = BY[arg].g; draw(); } open(arg, 0, true); }
}
/* ---- 📤 Guruhga test yuborish va 📊 natijalar (laoshi) ---- */
function cap(x) { return tipL((SC.filter(function (y) { return y.k === x; })[0] || SC[4]).n); }
function tipL(a) { return a[{ uz: 0, ru: 1, en: 2, zh: 3 }[lang()] || 0]; }
function about(t) { return (t.sc || ['all']).map(cap).join(', ') + ' · ' + t.n + ' ' + T('savol', 'вопр.', 'questions', '题') + (t.tn ? ' · ' + T('ohang bilan', 'с тонами', 'with tones', '含声调') : '') + ' · ' + (t.once ? T('1 marta', '1 попытка', 'one attempt', '限1次') : T('qayta topshirsa bo\'ladi', 'можно пересдавать', 'retakes allowed', '可重做')); }
function day(n) { var d = new Date(Date.now() + n * 864e5); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
var dm = function (d) { return d ? String(d).slice(8, 10) + '.' + String(d).slice(5, 7) : ''; };
function wrap(h) { return '<div class="jd-m notr" data-noi18n>' + h + '</div>'; }
async function send(A, code) {
  var m = A.modal(wrap('<h2>📤 ' + T('Pinyin testi yuborish', 'Отправить тест по пиньиню', 'Send a pinyin test', '发送拼音测试') + '</h2><div id="jsB" class="empty">⏳</div>'), { sticky: true }), e = m.el, $ = function (s) { return e.querySelector(s); }, D;
  try { D = { groups: await A.groups() }; } catch (x) { $('#jsB').innerHTML = A.esc(x.message) + '<div class="actions"><button class="btn" id="jsN">' + T('Yopish', 'Закрыть', 'Close', '关闭') + '</button></div>'; $('#jsN').onclick = function () { m.close(); }; return; }
  var f = { g: code ? [code] : D.groups.length === 1 ? [D.groups[0].code] : [], sc: ['a'], n: 20, tn: 0, once: 1 };
  var seg = function (k, L) { return '<div class="seg" data-k="' + k + '">' + L.map(function (x) { return '<button type="button" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
  $('#jsB').className = ''; $('#jsB').innerHTML =
    '<p class="small muted">' + T("O'quvchi bo'g'inni eshitadi va jadvaldan topadi. Har kimga savollar har xil tushadi.", 'Ученик слышит слог и находит его в таблице. Вопросы у всех разные.', 'Students hear a syllable and find it in the chart. Everyone gets different questions.', '学生听音节，在表中找到它。每人的题目不同。') + '</p>' +
    '<h3>' + T('Kimga', 'Кому', 'To', '发给') + '</h3><div class="chips" id="jsG">' + (D.groups.length ? D.groups.map(function (g) { return '<button type="button" class="chip" data-g="' + g.code + '">' + A.esc(g.name) + ' <small>' + g.n + '</small>' + (g.chat ? '' : ' ⚠️') + '</button>'; }).join('') : T("Guruh yo'q", 'Нет групп', 'No groups', '没有班级')) + '</div>' + (D.groups.some(function (g) { return !g.chat; }) ? '<p class="small muted">⚠️ ' + T('Telegramga ulanmagan: havolani o\'zingiz yuborasiz', 'Не подключена к Telegram: ссылку отправите сами', 'Not linked to Telegram: share the link yourself', '未连接 Telegram：请自行发送链接') + '</p>' : '') +
    '<h3>' + T("Bo'limlar", 'Разделы', 'Sections', '范围') + '</h3><div class="chips" id="jsS">' + SC.map(function (x) { return '<button type="button" class="chip" data-s="' + x.k + '">' + tipL(x.n) + '</button>'; }).join('') + '</div>' +
    '<div class="jd-2"><div><h3>' + T('Savollar', 'Вопросов', 'Questions', '题数') + '</h3>' + seg('n', [[10, 10], [20, 20], [30, 30]]) + '</div><div><h3>' + T('Ohangini ham topsinmi?', 'Определять тон?', 'Ask for the tone?', '也选声调？') + '</h3>' + seg('tn', [[0, T("Yo'q", 'Нет', 'No', '否')], [1, T('Ha', 'Да', 'Yes', '是')]]) + '</div>' +
    '<div><h3>' + T('Topshirish', 'Попытки', 'Attempts', '次数') + '</h3>' + seg('once', [[1, T('1 marta', '1 раз', 'Once', '1次')], [0, T('Cheksiz', 'Без лимита', 'Unlimited', '不限')]]) + '</div><div><h3>' + T('Muddat', 'Срок', 'Due', '截止') + '</h3><input class="input" type="date" id="jsD" min="' + day(0) + '" value="' + day(3) + '"></div></div>' +
    '<h3>' + T('Nomi', 'Название', 'Title', '名称') + '</h3><input class="input" id="jsT" maxlength="80">' +
    '<div class="actions"><button class="btn" id="jsN">' + T('Bekor', 'Отмена', 'Cancel', '取消') + '</button><button class="btn" id="jsP">👁 ' + T("Sinab ko'rish", 'Попробовать', 'Try it', '试做') + '</button><button class="btn primary" id="jsO">📤 ' + T('Yuborish', 'Отправить', 'Send', '发送') + '</button></div>';
  var sync = function () {
    [].forEach.call(e.querySelectorAll('[data-g]'), function (b) { b.classList.toggle('active', f.g.indexOf(b.dataset.g) >= 0); });
    [].forEach.call(e.querySelectorAll('#jsS [data-s]'), function (b) { b.classList.toggle('active', f.sc.indexOf(b.dataset.s) >= 0); });
    [].forEach.call(e.querySelectorAll('.seg button'), function (b) { b.classList.toggle('active', f[b.parentNode.dataset.k] === +b.dataset.v); });
    $('#jsT').placeholder = name(); $('#jsO').disabled = !f.g.length;
  };
  var name = function () { return T('Pinyin testi', 'Тест по пиньиню', 'Pinyin test', '拼音测试') + ': ' + f.sc.map(cap).join(', '); };
  var tog = function (L, x) { var i = L.indexOf(x); if (i >= 0) L.splice(i, 1); else L.push(x); };
  e.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.g) tog(f.g, b.dataset.g);
    else if (b.dataset.s) { if (b.dataset.s === 'all') f.sc = ['all']; else { f.sc = f.sc.filter(function (x) { return x !== 'all'; }); tog(f.sc, b.dataset.s); if (!f.sc.length) f.sc = [b.dataset.s]; } }
    else if (b.dataset.v) f[b.parentNode.dataset.k] = +b.dataset.v; else return; sync();
  });
  sync(); $('#jsN').onclick = function () { m.close(); };
  var task = function () { return { k: 'jadval', sc: f.sc, n: f.n, tn: f.tn, once: f.once }; };
  $('#jsP').onclick = function () { m.close(); A.preview(task(), $('#jsT').value.trim() || name()); };
  $('#jsO').onclick = async function () {
    var ti = $('#jsT').value.trim() || name(), G = D.groups.filter(function (g) { return f.g.indexOf(g.code) >= 0; }), due = $('#jsD').value || null, b = $('#jsO');
    if (due && due < day(0)) return A.toast(T("Muddat o'tib ketgan", 'Срок уже прошёл', 'The due date has passed', '截止日期已过'), 'warn');
    if (!(await A.confirm(T('Testni yuboraymi?', 'Отправить тест?', 'Send the test?', '发送测试？'), A.esc(ti) + '<br>' + A.esc(about(task())) + '<br><b>' + G.map(function (g) { return A.esc(g.name); }).join(', ') + '</b>' + (due ? '<br>⏰ ' + dm(due) : ''), T('Yuborish', 'Отправить', 'Send', '发送')))) return;
    b.disabled = true; var r = [];
    for (var i = 0; i < G.length; i++) try { r.push({ name: G[i].name, tg: G[i].chat, code: (await A.create(G[i], ti, task(), due)).code }); } catch (x) { r.push({ name: G[i].name, err: x.message }); }
    if (r.every(function (x) { return x.err; })) { b.disabled = false; return A.toast(r[0].err, 'bad'); }
    $('#jsB').innerHTML = '<div class="result-top"><div style="font-size:42px">✅</div><h3>' + T('Test yaratildi', 'Тест создан', 'Test created', '测试已创建') + '</h3></div>' + r.map(function (x) { return '<div class="jd-sr"><div><b>' + A.esc(x.name) + '</b><small>' + (x.err ? '❌ ' + A.esc(x.err) : x.tg ? '✈️ ' + T('Telegram guruhiga yuborildi', 'Отправлено в группу Telegram', 'Sent to the Telegram group', '已发送到 Telegram 群') : '⚠️ ' + T("Telegram ulanmagan, havolani o'zingiz yuboring", 'Telegram не подключён, отправьте ссылку сами', 'Telegram is not linked, share the link yourself', '未连接 Telegram，请自行发送链接')) + '</small></div>' + (x.err ? '' : '<button class="btn sm" data-u="' + x.code + '">🔗 ' + T('Havola', 'Ссылка', 'Link', '链接') + '</button>') + '</div>'; }).join('') + '<div class="actions"><button class="btn" id="jsR">📊 ' + T('Natijalar', 'Результаты', 'Results', '成绩') + '</button><button class="btn primary" id="jsF">' + T('Tayyor', 'Готово', 'Done', '完成') + '</button></div>';
    [].forEach.call(e.querySelectorAll('[data-u]'), function (y) { y.onclick = function () { A.share('🗂 ' + ti, y.dataset.u); }; });
    $('#jsF').onclick = function () { m.close(); }; $('#jsR').onclick = function () { m.close(); results(A, null, G[0].code); };
  };
}
// g: guruh kodi, code: test kodi (Kabinetdan kelganda guruhi testdan aniqlanadi)
async function results(A, code, g) {
  var m = A.modal(wrap('<h2>📊 ' + T('Pinyin testi natijalari', 'Результаты теста по пиньиню', 'Pinyin test results', '拼音测试成绩') + '</h2><select class="input" id="jrG" style="margin:10px 0" hidden></select><div id="jrB" class="empty">⏳</div><div class="actions"><button class="btn primary" id="jrN">' + T('Yopish', 'Закрыть', 'Close', '关闭') + '</button></div>')), e = m.el, Q = function (s) { return e.querySelector(s); }, box = Q('#jrB'), D = [], my = 0;
  Q('#jrN').onclick = function () { m.close(); };
  var fail = function (x) { box.className = 'empty'; box.textContent = x.message; };
  var load = async function () { var k = ++my; box.className = 'empty'; box.textContent = '⏳'; try { var d = await A.tests(g); if (k !== my) return; D = d; return true; } catch (x) { if (k === my) fail(x); } };
  var list = function () {
    box.className = ''; box.innerHTML = D.length ? D.map(function (t) { return '<button class="jd-sr" data-c="' + t.code + '"><div><b>' + A.esc(t.title) + '</b><small>' + dm(t.at) + (t.due ? ' → ' + dm(t.due) : '') + ' · ' + A.esc(about(t.task)) + '</small></div><span>✅ ' + t.st.filter(function (s) { return s.did; }).length + '/' + t.st.length + '</span></button>'; }).join('') : '<p class="muted">' + T('Bu guruhga hali test yuborilmagan', 'Этой группе тесты ещё не отправляли', 'No tests sent to this group yet', '还没有给这个班级发过测试') + '</p>';
    [].forEach.call(e.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { one(b.dataset.c); }; });
  };
  var one = function (c) {
    var t = D.filter(function (x) { return x.code === c; })[0]; if (!t) return list();
    var N = t.task.n, d = t.st.filter(function (s) { return s.ok != null; }), av = d.length ? Math.round(d.reduce(function (a, s) { return a + s.pct; }, 0) / d.length) : null;
    t.st.sort(function (a, b) { return (b.did ? 1 : 0) - (a.did ? 1 : 0) || (b.pct || 0) - (a.pct || 0) || (a.name < b.name ? -1 : 1); });
    box.className = ''; box.innerHTML = '<button class="btn sm" id="jrL">← ' + T('Barcha testlar', 'Все тесты', 'All tests', '全部测试') + '</button><h3 style="margin-top:12px">' + A.esc(t.title) + '</h3><p class="small muted">' + A.esc(about(t.task)) + (t.due ? ' · ⏰ ' + dm(t.due) : '') + (av != null ? '<br><b>' + T("O'rtacha", 'Среднее', 'Average', '平均') + ': ' + av + '%</b>' : '') + '</p>' +
      t.st.map(function (s) { return '<div class="jd-rr' + (s.did ? '' : ' no') + '"><span>' + (s.did ? '✅' : '❌') + '</span><b>' + A.esc(s.name) + '</b><span>' + (s.ok != null ? '<b class="' + (s.pct >= 80 ? 'jf-ok' : s.pct < 60 ? 'jf-no' : '') + '">' + s.ok + '/' + N + ' · ' + s.pct + '%</b>' + (s.tr > 1 ? '<small>' + T('eng yaxshi', 'лучший', 'best', '最好') + ' ' + s.best + '/' + N + ' · ' + s.tr + '×</small>' : '') + (s.late ? '<small>⏰ ' + T('kech', 'поздно', 'late', '迟交') + '</small>' : '') : '<small>' + (s.did ? T('topshirgan', 'сдал', 'done', '已完成') : T('topshirmagan', 'не сдал', 'not done', '未完成')) + '</small>') + '</span></div>'; }).join('') +
      (t.bad.length ? '<h3>' + T("Ko'p adashilganlar", 'Частые ошибки', 'Common mistakes', '常见错误') + '</h3><p class="small muted">' + T('eshitilgan → bosilgan', 'прозвучало → выбрали', 'heard → chosen', '听到 → 选择') + '</p><div class="jd-ls">' + t.bad.map(function (b) { return '<span class="chip">' + A.esc(show(b[0])) + ' → ' + (b[0] === b[1] ? T('ohangi', 'тон', 'tone', '声调') : A.esc(show(b[1]))) + ' <small>' + b[2] + '×</small></span>'; }).join('') + '</div>' : '') +
      '<div class="jd-act"><button class="btn sm" id="jrU">🔗 ' + T('Havola', 'Ссылка', 'Link', '链接') + '</button><button class="btn sm" id="jrC">📋 ' + T('Nusxalash', 'Копировать', 'Copy', '复制') + '</button><button class="btn sm danger" id="jrX">🗑 ' + T("O'chirish", 'Удалить', 'Delete', '删除') + '</button></div>';
    Q('#jrL').onclick = list; Q('#jrU').onclick = function () { A.share('🗂 ' + t.title, t.code); };
    Q('#jrC').onclick = function () { A.copy(t.title + '\n' + t.st.map(function (s, i) { return (i + 1) + '. ' + s.name + ': ' + (s.ok != null ? s.ok + '/' + N : s.did ? '+' : '—'); }).join('\n')); };
    Q('#jrX').onclick = async function () { if (!(await A.confirm(T("Testni o'chirish", 'Удалить тест', 'Delete test', '删除测试'), T("Test o'quvchilarga ko'rinmaydi va bu yerdan o'chadi.", 'Тест исчезнет у учеников и отсюда.', 'The test disappears for students and from here.', '学生将看不到该测试，此处也会删除。'), T("O'chirish", 'Удалить', 'Delete', '删除'), true))) return; try { await A.rpc('t_delete_homework', { p_hw: t.code }); if (await load()) list(); } catch (x) { A.toast(x.message, 'bad'); } };
  };
  try {
    var G = await A.groups(); if (code) g = await A.groupOf(code); if (!G.length) return fail(new Error(T("Guruh yo'q", 'Нет групп', 'No groups', '没有班级')));
    if (!G.some(function (x) { return x.code === g; })) g = G[0].code;
    var sel = Q('#jrG'); sel.innerHTML = G.map(function (x) { return '<option value="' + x.code + '">' + A.esc(x.name) + '</option>'; }).join(''); sel.value = g; sel.hidden = false;
    sel.onchange = async function () { g = sel.value; if (await load()) list(); };
    if (await load()) code ? one(code) : list();
  } catch (x) { fail(x); }
}
window.HSKJadval = { send: send, results: results, about: about, view: view, S: S, ALL: ALL, BY: BY, spell: spell, mark: mark, item: item, pitch: pitch, fit: fit, SC: SC, cells: cells, deal: deal, T: T, TI: TI, TF: TF };
})();
