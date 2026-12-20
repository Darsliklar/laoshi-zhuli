/* Daraja o'tish testlari (撒外孔院前测试卷). Javoblar bu yerda YO'Q — ular Supabase'da (lt_keys), baho serverda hisoblanadi.
   Turlari: tf — to'g'ri/noto'g'ri; pick — bo'lim bankidan harf; mc — o'z variantlari; hanzi — ieroglif yozish;
   order — so'zlardan gap tuzish; seq — A/B/C gaplarni tartiblash; write — rasm+so'z bilan gap (laoshi baholaydi); speak — og'zaki (laoshi baholaydi). */
window.LV_TESTS = [
{
  id: '1-2', title: 'HSK 1 → HSK 2', mins: 17,
  sections: [
    { title: "1–5. To'g'ri yoki noto'g'ri? · 判断对错", pts: 5,
      example: { img: '1-2/01.jpg', text: '电视 (diànshì)', ans: '√' },
      items: [
        { id: '1', type: 'tf', img: '1-2/03.jpg', q: '医生 (yīshēng)' },
        { id: '2', type: 'tf', img: '1-2/04.jpg', q: '苹果 (píngguǒ)' },
        { id: '3', type: 'tf', img: '1-2/05.jpg', q: '出租车 (chūzūchē)' },
        { id: '4', type: 'tf', img: '1-2/06.jpg', q: '菜 (cài)' },
        { id: '5', type: 'tf', img: '1-2/07.jpg', q: '商店 (shāngdiàn)' } ] },
    { title: '6–10. Gapga mos rasmni tanlang · 选择正确的答案', pts: 5,
      bank: [['A', null, '1-2/08.jpg'], ['B', null, '1-2/09.jpg'], ['C', null, '1-2/10.jpg'], ['D', null, '1-2/13.jpg'], ['E', null, '1-2/12.jpg'], ['F', null, '1-2/11.jpg']],
      example: { text: '我很喜欢这本书。(Wǒ hěn xǐhuan zhè běn shū.)', ans: 'F' },
      items: [
        { id: '6', type: 'pick', q: '今天太热了。(Jīntiān tài rè le.)' },
        { id: '7', type: 'pick', q: '他们在学校上课呢。(Tāmen zài xuéxiào shàngkè ne.)' },
        { id: '8', type: 'pick', q: '我想去商店买两个杯子。(Wǒ xiǎng qù shāngdiàn mǎi liǎng gè bēizi.)' },
        { id: '9', type: 'pick', q: '他喝了一点儿水。(Tā hēle yìdiǎnr shuǐ.)' },
        { id: '10', type: 'pick', q: '小狗在椅子下面。(Xiǎogǒu zài yǐzi xiàmiàn.)' } ] },
    { title: '11–15. Savolga mos javobni tanlang · 选择正确答案', pts: 5,
      bank: [['A', '下午五点。(Xiàwǔ wǔ diǎn.)'], ['B', '四口人。(Sì kǒu rén.)'], ['C', '他八岁。(Tā bā suì.)'], ['D', '我爸爸在医院工作。(Wǒ bàba zài yīyuàn gōngzuò.)'], ['E', '桌子上有一本书。(Zhuōzi shang yǒu yì běn shū.)'], ['F', '好的，谢谢。(Hǎo de, xièxie.)']],
      example: { text: '你喝水吗？(Nǐ hē shuǐ ma?)', ans: 'F' },
      items: [
        { id: '11', type: 'pick', q: '你爸爸在哪儿工作？(Nǐ bàba zài nǎr gōngzuò?)' },
        { id: '12', type: 'pick', q: '你家有几口人？(Nǐ jiā yǒu jǐ kǒu rén?)' },
        { id: '13', type: 'pick', q: '桌子上有什么？(Zhuōzi shang yǒu shénme?)' },
        { id: '14', type: 'pick', q: '他几岁？(Tā jǐ suì?)' },
        { id: '15', type: 'pick', q: '爸爸什么时候回家？(Bàba shénme shíhou huí jiā?)' } ] },
    { title: "16–20. Bo'sh joyga mos so'zni tanlang · 选词填空", pts: 5,
      bank: [['A', '哪 (nǎ)'], ['B', '星期 (xīngqī)'], ['C', '怎么样 (zěnmeyàng)'], ['D', '名字 (míngzi)'], ['E', '电影 (diànyǐng)'], ['F', '喝茶 (hē chá)']],
      example: { text: '你叫什么（ ）？', ans: 'D' },
      items: [
        { id: '16', type: 'pick', q: '我们下午5点去看（ ）。Wǒmen xiàwǔ 5 diǎn qù kàn ( ).' },
        { id: '17', type: 'pick', q: '他是（ ）国人？Tā shì ( ) guó rén?' },
        { id: '18', type: 'pick', q: '您好，请（ ）。Nín hǎo, qǐng ( ).' },
        { id: '19', type: 'pick', q: '昨天是（ ）三。Zuótiān shì ( ) sān.' },
        { id: '20', type: 'pick', q: '北京的天气（ ）？Běijīng de tiānqì ( )?' } ] }
  ]
},
{
  id: '2-3', title: 'HSK 2 → HSK 3', mins: 20,
  sections: [
    { title: '1–5. Gapga mos rasmni tanlang · 选择正确答案', pts: 5, img: '2-3/01.jpg',
      bank: [['A'], ['B'], ['C'], ['D'], ['E'], ['F']],
      example: { text: '每个星期六，我都去打篮球。', ans: 'D' },
      items: [
        { id: '1', type: 'pick', q: '我有点儿累，休息一下。Wǒ yǒudiǎnr lèi, xiūxi yíxiàr.' },
        { id: '2', type: 'pick', q: '别找了，手机在桌子上呢。Bié zhǎo le, shǒujī zài zhuōzi shang ne.' },
        { id: '3', type: 'pick', q: '这是一个星期的药，每天早上吃。Zhè shì yí gè xīngqī de yào, měi tiān zǎoshang chī.' },
        { id: '4', type: 'pick', q: '妈妈现在不能回来，她在工作呢。Māma xiànzài bù néng huílai, tā zài gōngzuò ne.' },
        { id: '5', type: 'pick', q: '公司离我家很远，我每天坐出租车去公司。Gōngsī lí wǒ jiā hěn yuǎn, wǒ měi tiān zuò chūzūchē qù gōngsī.' } ] },
    { title: "6–10. Bo'sh joyga mos so'zni tanlang · 选词填空", pts: 5,
      bank: [['A', '让 ràng'], ['B', '正 zhèng'], ['C', '可能 kěnéng'], ['D', '穿 chuān'], ['E', '贵 guì'], ['F', '从 cóng']],
      example: { text: '这儿的羊肉很好吃，但是也很（ ）。', ans: 'E' },
      items: [
        { id: '6', type: 'pick', q: '天气不太好，我觉得（ ）要下雨了。' },
        { id: '7', type: 'pick', q: '大卫生病了，他（ ）我告诉王老师。' },
        { id: '8', type: 'pick', q: '我每天（ ）八点到十二点都在公司工作。' },
        { id: '9', type: 'pick', q: '哥哥（ ）玩儿电脑呢，没时间帮助我。' },
        { id: '10', type: 'pick', q: '明天有一个新年晚会，我想（ ）得漂亮一点儿。' } ] },
    { title: '11–15. Mos javobni tanlang · 选择正确的答案', pts: 5,
      bank: [['A', '很近，坐出租车六七分钟就到了。'], ['B', '已经快八点了，你还出去做什么？'], ['C', '我生病了，不想吃东西。'], ['D', '这是我第二次来北京。'], ['E', '他在哪儿？你看见他了吗？']],
      items: [
        { id: '11', type: 'pick', q: '我出去跑步，马上回来。' },
        { id: '12', type: 'pick', q: '火车站离这里远吗？' },
        { id: '13', type: 'pick', q: '你怎么了？为什么不吃东西？' },
        { id: '14', type: 'pick', q: '他还在教室里学习。' },
        { id: '15', type: 'pick', q: '希望这次你能在这儿多住几天。' } ] },
    { title: "16–20. ★ gap to'g'rimi? · 判断对错", pts: 5,
      items: [
        { id: '16', type: 'tf', q: '我很喜欢跳舞，但跳得不怎么样。', claim: '我跳舞跳得非常好。' },
        { id: '17', type: 'tf', q: '我女儿已经十二岁了，她很喜欢看书，但是我儿子不喜欢，他喜欢打篮球。', claim: '我有两个孩子。' },
        { id: '18', type: 'tf', q: '今天是七月一号，明天是我的生日。', claim: '我生日是七月三号。' },
        { id: '19', type: 'tf', q: '这个手机很便宜，才八百多块钱。', claim: '这个手机不到一千元。' },
        { id: '20', type: 'tf', q: '火车站前面有个“一元店”，在那儿一块钱就可以买一件东西。我都去过很多次了。', claim: '一元店的东西很便宜。' } ] }
  ]
},
{
  id: '3-4a', title: 'HSK 3 → HSK 4 (上)', mins: 23,
  sections: [
    { title: '1–4. Mos javobni tanlang · 选择正确答案', pts: 5,
      bank: [['A', '你怎么一直看着我，怎么了？'], ['B', '这次是我叔叔病了，我要去医院照顾他。'], ['C', '坐船或者坐火车都可以，你想怎么去？'], ['D', '经过高中三年的认真学习，弟弟终于考上了大学。'], ['E', '当然。我们先坐公共汽车，然后换地铁。']],
      example: { text: '你知道怎么去那儿吗？', ans: 'E' },
      items: [
        { id: '1', type: 'pick', q: '坐船去吧，我还没坐过呢。' },
        { id: '2', type: 'pick', q: '你刚才吃什么了，嘴上有一个东西。' },
        { id: '3', type: 'pick', q: '听说你又去跟经理请假了？' },
        { id: '4', type: 'pick', q: '太好了，我真为他高兴。' } ] },
    { title: "5–8. To'g'ri javobni tanlang · 选择正确答案", pts: 5,
      items: [
        { id: '5', type: 'mc', q: '“见怪不怪”，这里的第二个“怪”意思是什么？', opts: ['奇怪的人', '奇怪的事物', '感到奇怪', '非常奇怪'] },
        { id: '6', type: 'mc', q: '下面哪一个礼物是中国人不能送的？', opts: ['鞋', '茶', '钱包', '手表'] },
        { id: '7', type: 'mc', q: '“贵人多忘事”中的“贵人”是什么意思？', opts: ['做老师的人', '很贵的人', '做大官的人', '做班长的人'] },
        { id: '8', type: 'mc', q: '下列哪项属于中国传统服饰？', opts: ['婚纱', '旗袍', '牛仔裤', '韩服'] } ] },
    { title: "9–13. Pinyinga mos ieroglifni yozing · 写出正确的汉字", pts: 5,
      example: { text: '没（guān → 关）系，别难过，高兴点儿。' },
      items: [
        { id: '9', type: 'hanzi', py: 'bān', q: '我们明天就要（ ）家了。' },
        { id: '10', type: 'hanzi', py: 'liàng', q: '看，那不是有一（ ）出租车吗？我们快过去。' },
        { id: '11', type: 'hanzi', py: 'xīn', q: '水很热，喝的时候小（ ）点儿。' },
        { id: '12', type: 'hanzi', py: 'kè', q: '小明，快回家吧！你家来（ ）人了。' },
        { id: '13', type: 'hanzi', py: 'jì', q: '你觉得哪个（ ）节去南方最好？' } ] },
    { title: "14–16. So'zlardan gap tuzing · 连词成句", pts: 10,
      example: { text: '小船 上 一 河 条 有 → 河上有一条小船。' },
      items: [
        { id: '14', type: 'order', words: ['左右', '上地铁', '我每天', '七点'] },
        { id: '15', type: 'order', words: ['护照', '桌子上', '放到', '请把'] },
        { id: '16', type: 'order', words: ['跑出去', '谁', '刚才', '了'] } ] }
  ]
},
{
  id: '4a-4b', title: 'HSK 4 (上) → HSK 4 (下)', mins: 30,
  sections: [
    { title: "1–4. Gaplarni to'g'ri tartibga qo'ying · 排列顺序", pts: 5,
      example: { text: 'A 可是今天起晚了 · B 平时我骑自行车上下班 · C 所以就打车来公司 → B A C' },
      items: [
        { id: '1', type: 'seq', parts: [['A', '有十几个国家的公司都会参加'], ['B', '今年的互联网大会影响力很大'], ['C', '参会的同事一定要重视，多跟他们交流']] },
        { id: '2', type: 'seq', parts: [['A', '他们也会感到很幸福'], ['B', '即使只是陪他们吃吃饭、聊聊天'], ['C', '有空你应该多回家看看爸妈的']] },
        { id: '3', type: 'seq', parts: [['A', '甚至有人说那只是一种感觉，没有标准'], ['B', '成熟的标准到底是什么'], ['C', '不同人给出的答案各不相同']] },
        { id: '4', type: 'seq', parts: [['A', '人的体温在一百多年的时间里普遍降低了'], ['B', '因为体温每降低1℃，人体的保护能力至少下降30%'], ['C', '这可不是什么好事']] } ] },
    { title: "5–9. So'zlardan gap tuzing · 连词成句", pts: 5,
      example: { text: '那座桥 800年的 历史 有 了 → 那座桥有800年的历史了。' },
      items: [
        { id: '5', type: 'order', words: ['他是', '京剧演员', '20世纪', '最有名的'] },
        { id: '6', type: 'order', words: ['最好', '你应聘时', '一下', '打扮'] },
        { id: '7', type: 'order', words: ['表扬', '优秀的', '值得', '人', '被'] },
        { id: '8', type: 'order', words: ['好处', '抽烟对你', '没有', '一点儿'] },
        { id: '9', type: 'order', words: ['完全', '国家的', '这么做', '符合', '法律规定'] } ] },
    { title: "10–14. Rasmga qarab, so'z bilan gap tuzing · 看图，用词造句 (laoshi baholaydi)", pts: 5,
      example: { img: '4a-4b/01.jpg', text: '乒乓球 → 她很喜欢打乒乓球。' },
      items: [
        { id: '10', type: 'write', img: '4a-4b/03.jpg', word: '窗户' },
        { id: '11', type: 'write', img: '4a-4b/02.jpg', word: '举' },
        { id: '12', type: 'write', img: '4a-4b/05.jpg', word: '伤心' },
        { id: '13', type: 'write', img: '4a-4b/04.jpg', word: '俩' },
        { id: '14', type: 'write', img: '4a-4b/06.jpg', word: '理发' } ] },
    { title: "15–20. To'g'ri javobni tanlang · 选择正确答案", pts: 5,
      items: [
        { id: '15', type: 'mc', q: '在当代国际服装界，下列哪件服装是“东方女装”的代表？', opts: ['中山装', '汉服', '西服', '旗袍'] },
        { id: '16', type: 'mc', q: '“授人以鱼不如授人以渔”中的“渔”是什么意思？', opts: ['鱼肉', '鱼儿', '钓鱼', '游泳'] },
        { id: '17', type: 'mc', q: '下面哪一个是绿色食品的优点？', opts: ['没有污染', '价格便宜', '颜色好看', '好吃'] },
        { id: '18', type: 'mc', q: '太极拳的特点是什么？', opts: ['适合小孩学习', '动作速度慢', '对眼睛有好处', '很难学'] },
        { id: '19', type: 'mc', q: '中国有什么传统运动？', opts: ['跑步', '打太极', '去健身房', '走路'] },
        { id: '20', type: 'mc', q: '如果别人的家里正在办“红事儿”，意思是？', opts: ['有人去世了', '有人准备考试', '有人结婚了', '有人生病了'] } ] }
  ]
},
{
  id: '4b-5a', title: 'HSK 4 (下) → HSK 5 (上)', mins: 30,
  sections: [
    { title: "1–4. Matnni o'qing va javob bering · 阅读理解", pts: 5,
      text: '陈淑青是广州长隆野生动物世界的一位饲养员，她曾亲自喂过大熊猫三胞胎，那是全球唯一一例成功存活的大熊猫三胞胎，被称为“世界大熊猫史上的一个奇迹”。给大熊猫三胞胎当“奶妈”，是陈淑青迄今为止最为自豪的成就。\n\n上大学时，陈淑青除了认真学习专业课程，还经常利用业余时间去野外观察动物、爬高山、钻丛林。尽管条件十分艰苦，但是陈淑青感到真实且开心。工作后，因为动物园在节假日游客更多，陈淑青的假期更少了，不过她没有丝毫抱怨。她说动物们最让自己着迷的，是它们的“单纯”。对动物的热爱，是陈淑青工作的巨大动力。\n\n当一名饲养员，绝不仅仅是给动物们喂喂食、扫扫地这么简单，还需要时刻观察动物细微的表情变化，和它们建立感情。因为饲养员的一个小小失误，很可能会造成严重的后果。工作以来，陈淑青将自己的全部精力投入到可爱的动物们身上，陈淑青的丈夫也是同行，特别懂得当一名饲养员的难处，因此他们十分理解对方并包容彼此。',
      items: [
        { id: '1', type: 'mc', q: '根据第一段，可以知道大熊猫三胞胎：', opts: ['很常见', '会抢吃的', '体重很轻', '不易存活'] },
        { id: '2', type: 'mc', q: '陈淑青对工作的动力来自：', opts: ['对动物的热爱', '动物园的奖励', '为游客带来快乐', '高档的工作场所'] },
        { id: '3', type: 'mc', q: '关于陈淑青，下列哪项正确？', opts: ['假期很少', '父母不理解她', '曾被熊猫抓伤过', '仅负责给熊猫喂食'] },
        { id: '4', type: 'mc', q: '上文主要谈的是什么？', opts: ['动物饲养员', '三胞胎大熊猫', '动物园的职责', '野生动物的现状'] } ] },
    { title: "5–7. So'zlardan gap tuzing · 连词成句", pts: 5,
      example: { text: '发表 这篇论文 什么时候 是 的 → 这篇论文是什么时候发表的？' },
      items: [
        { id: '5', type: 'order', words: ['舍不得', '父母总是', '受委屈', '让孩子'] },
        { id: '6', type: 'order', words: ['别', '把粮食', '环境中', '存放在', '潮湿的'] },
        { id: '7', type: 'order', words: ['我希望', '遵守游戏规则', '大家', '能'] } ] },
    { title: "8–13. To'g'ri javobni tanlang · 选择正确答案", pts: 5,
      items: [
        { id: '8', type: 'mc', img: '4b-5a/01.jpg', q: '图中讲了什么故事？', opts: ['朝三暮四', '盲人摸象', '子路背米', '金石为开'] },
        { id: '9', type: 'mc', img: '4b-5a/02.jpg', q: '图中画的是除夕的哪种风俗？', opts: ['守岁', '放鞭炮', '发红包', '吃年夜饭'] },
        { id: '10', type: 'mc', q: '《彷徨》和《呐喊》是哪位作家的作品？', opts: ['孔子', '老舍', '鲁迅', '李广'] },
        { id: '11', type: 'mc', q: '下列哪项是中国常用的移动通信应用？', imgOpts: ['4b-5a/03.jpg', '4b-5a/04.jpg', '4b-5a/05.jpg', '4b-5a/06.jpg'] },
        { id: '12', type: 'mc', q: '在中国，哪个地方的四合院比较具有代表性？', opts: ['北京', '上海', '西安', '南京'] },
        { id: '13', type: 'mc', q: '“纸上谈兵”的故事主角是谁？', opts: ['赵奢', '赵括', '廉颇', '赵王'] } ] },
    { title: "14. Og'zaki: so'zlar bilan bir parcha gapiring · 请结合下列词语，说一段话", pts: 35,
      items: [ { id: '14', type: 'speak', words: ['产品', '广告', '优点', '优惠', '夸张'] } ] }
  ]
}
];
