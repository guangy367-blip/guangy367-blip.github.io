(() => {
  "use strict";
  // Each subject points to the exhibition sheet where its visual evidence appears.
  const subjects = {
    "hearth-story": [
      [1,"琉璃兽黑牛烤肉","黑牛烧肉|琉璃兽黑牛烧肉|烤肉店|餐饮品牌|Fire at the Table"],
      [3,"角色造型三视图","角色IP|角色设定|IP设计|吉祥物"]
    ],
    "monkey-cold": [[1,"桌面潮玩 · 抽纸盒","抽纸|纸巾盒|纸巾|桌面潮玩|面巾纸|Monkey Has a Cold"]],
    "pause-face": [[2,"暂停脸 · 职场状态","暂停脸|打工人|职场|情绪|表情|角色IP|Pause Face"]],
    "fisherman": [
      [2,"陶瓷鱼身与金属钓竿","钓鱼|鱼竿|陶瓷|姜太公钓鱼|石质底座|The Fisherman Got Fished"],
      [3,"磁吸连接的垂钓人物","磁吸|磁铁|磁力连接|钓竿摆动"]
    ],
    "hold-on": [[2,"磁吸手掌与柔性尾骨","猴子|磁吸|磁铁|柔性骨架|缠绕|HOLD ON"]],
    "season-blocks": [[2,"二十四节气的触感块","节气|二十四节气|24节气|24小块|触觉|触感|Twenty Four Little Blocks"]],
    "gripping-system": [
      [1,"从猴抓树枝提取抓握动作","猴|猴子|手掌|抓握|连续纹样|Gripping System"],
      [3,"由手掌组成的连续图案","图案|纹样|重复构成"]
    ],
    "peeking": [[1,"孔洞里的眼睛","眼睛|视线|洞洞|孔洞|图案|纹样|Peeking"]],
    "ask-the-turtle": [[1,"从龟壳的答案窗获得回答","乌龟|龟壳|答案|决策|Ask the Little Turtle"]],
    "monkey-traffic": [[2,"猴群的磁吸连接点","猴子|猴群|磁吸|磁铁|拼接|抢位|Monkey Traffic"]],
    "black-sheep": [[2,"羊群图案中的异常个体","羊群|图案|纹样|异类|Black Sheep Project"]],
    "hidden-zodiac": [[1,"最小特征的生肖猜谜玩具","十二生肖|生肖玩具|极简动物|猜谜|隐藏特征|Hidden Zodiac"]],
    "guess-the-zodiac": [[1,"从最小特征猜出十二生肖","生肖|十二生肖|动物猜谜|生肖玩具|隐藏识别|Hidden Zodiac Toy System"]],
    "qi-switch": [[1,"二十四节气机械开关","24节气|节气开关|按键|立春|雨水|Qi Switch"]],
    "season-palette": [[2,"二十四节气的四季色片","节气|二十四节气|24节气|色谱|四季色彩|换片"]],
    "herd-motion": [
      [2,"羊群符号与连续图案","羊群|图案|纹样|Herd Motion"],
      [4,"撕页月历与收藏卡","台历|日历|桌历|月历|收藏卡|抽拉收纳盒"]
    ],
    "shanxingji": [
      [1,"山形与飞鸟的品牌标志","标志|品牌识别|品牌标识|山水|飞鸟|Shanxingji"],
      [2,"中英文字标与品牌标准字","字形|字体|字标|标准字|文字设计|品牌字体|视觉识别|VI"]
    ],
    "elephant": [[2,"蒙眼触摸后拼出大象","大象|蒙眼|触觉|成语玩具"],[3,"触感模块与内置磁吸","磁吸|磁铁|磁力拼合|模块"]],
    "qin-guardian": [[1,"秦岭猕猴 · 生态守护者","猴|猴子|猕猴|秦岭|生态保护|数字IP|角色|吉祥物|Qinling Monkey Guardian"]],
    "zodiac-buttons": [[2,"十二生肖的最小识别符号","十二生肖|动物符号|按键|Zodiac Buttons"]],
    "shichen": [[2,"十二时辰的时间符号","时辰|12时辰|子时|丑时|昼夜|时间积木|Twelve Shichen Blocks"]],
    "soft-types": [[1,"触觉生肖系列","生肖|十二生肖|生肖玩具|触感|12 Soft Types"],[4,"硅胶外层与磁吸连接","硅胶|磁吸|磁铁|回弹"]],
    "flower-spirits": [[1,"十二月令花神的物候玩具","十二花神|月份|月令|物候|花期|Flower Notflower"]],
    "playform": [[3,"形游体的角色与图形系统","Playform|平面IP|角色|图案|贴纸|海报"]],
    "three-rams": [[2,"三只羊的隐藏磁吸结构","羊年|磁吸|磁铁|拼合|祝福|生肖"]],
    "wool-not-set": [[1,"可反复编织的生肖玩具","羊年|织羊毛|织布|羊毛编织|毛线|生肖"]],
    "scroll-of-sheep": [[1,"羊游卷 · 掌上机械玩具","羊游卷|羊年|手卷|机械滚动|磁吸|磁铁|生肖"]],
    "yushu-ip": [
      [1,"唐三彩瓷灵牙刷","牙刷|陶瓷|瓷器|角色IP|IP设计"],
      [6,"冠灵 · 汉代服饰","汉服|传统服饰|冠饰|服饰"],
      [20,"白蛇与青蛇","白蛇传|戏曲人物"]
    ]
  };

  function fold(text) {
    return String(text || "").normalize("NFKC").toLocaleLowerCase().replace(/[\s\p{P}\p{S}]+/gu,"");
  }

  function record(item) {
    const fields = [];
    function add(value,weight,page=0,detail="",whole=false) {
      const text = fold(value);
      if (text) fields.push({text,weight,page,detail,whole});
    }
    add(item.title,120);
    if (item.category === "品牌与角色") {
      add(item.category,35,0,"",true);
      add("品牌",35);
    } else add(item.category,35);
    add(item.series,58,1,item.series);
    for (const [page,detail,terms] of subjects[item.id] || []) {
      if (!item.pages[page-1]) continue;
      add(detail,79,page,detail);
      for (const term of terms.split("|")) add(term,85,page,detail);
    }
    item.pages.forEach((page,index) => {
      // A numbered fallback label only repeats the project title.
      if (page.title && !/· 展板 \d+$/.test(page.title)) add(page.title,89,index+1,page.title);
      if (page.note) add(page.note,54,index+1,page.title);
    });
    return {item,fields};
  }

  window.makeBoardSearch = projects => {
    const records = projects.map(record);
    return query => {
      const words = [...new Set(String(query).normalize("NFKC").split(/[\s，,、；;]+/).map(fold).filter(Boolean))];
      if (!words.length) return records.map(({item}) => ({item}));
      const results = [];
      for (const {item,fields} of records) {
        let score = 0;
        let evidence = null;
        for (const word of words) {
          let best = null;
          let value = 0;
          for (const field of fields) {
            if (field.whole ? field.text !== word : !field.text.includes(word)) continue;
            const strength = field.weight + (field.text === word ? 12 : 0);
            if (strength > value) {best = field;value = strength;}
          }
          if (!best) {score = 0;break;}
          score += value;
          if (best.page && (!evidence || value > evidence.score)) evidence = {...best,score:value};
        }
        if (score) results.push({item,score,page:evidence?.page,detail:evidence?.detail});
      }
      return results.sort((a,b) => b.score-a.score);
    };
  };
})();
