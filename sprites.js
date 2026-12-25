'use strict';
// Original chunky pixel sprites (drawn on canvas, no external assets)
const SPR={};
function mkSpr(rows,pal){const h=rows.length,w=rows[0].length,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const ch=rows[j][i];if(ch!=='.'&&pal[ch]){x.fillStyle=pal[ch];x.fillRect(i,j,1,1)}}return c}
const CARN_A=["........GGGGG...",".......GGGGGGGG.",".......GGWKGGGG.",".......GGGGGGGG.",".......GGGGTTTT.",".......GGGGGGG..","G.....GGGGGG....","GG...GGGGGGGLL..","GGG.GGGGGGGG..L.",".GGGGGGGBBGG....","..GGGGGGBBBG....","...GGGGGBBGG....","....GGGGGGG.....","....GG...GG.....","....GG...GG.....","...DDD..DDD....."];
const CARN_B=CARN_A.slice(0,13).concat(["....GG..GG......","...GG....GG.....","..DDD....DDD...."]);
const HERB_A=["...........GGG..","..........GGWKG.","..........GGGGG.","..........GGG...",".........GGG....",".........GG.....","........GGG.....","..GGGGGGGGG.....",".GGGGGGGGGG.....","GGGGBBBBGGGG....","G.GGBBBBGGGG....","..GGGGGGGGGG....","...GG....GG.....","...GG....GG.....","..DDD...DDD.....","................"];
const HERB_B=HERB_A.slice(0,12).concat(["...GG.....GG....","..GG.......GG...",".DDD.......DDD..","................"]);
const PERSON=[".HHHHH..","HHHHHHH.","HHSSSSH.",".HSKSK..","..SSSS..","...SS...",".CCCCS..","SCCWCCS.",".CCCCC..",".CWCCW..","..S..S..",".SS..SS."];
const PERSON_B=PERSON.slice(0,10).concat([".S....S.","SS....SS"]);
const RANGER=[".HHHHHH.","HHHHHHHH","HHSSSSHH","H.SKSK.H","..HHHH..",".HHHHHH.","SYYYWYYS","S.YYYY.S","..YWYY..","..YYYY..","..S..S..",".SS..SS."];
const PTERO=["......KK............",".....PPPP...........","....PPWKPPPPYYYY....","PP..PPPPPP..........",".PPPPPPPPPPPPPP...PP","..PPPPPPPPPPPPPPPPP.","....PPPPPPPPPPPPP...","......PPPPPPP.......",".......D...D........"];
const PTERO_B=["......KK............",".....PPPP...........","....PPWKPPPPYYYY....","....PPPPPP..........","...PPPPPPPPPP.......","..PPPPPPPPPPPPP.....",".PPPPPPPPPPPPPPPP...","PPP...PPPPPP..PPP...",".......D...D........"];
const BOULDER=["..KKKK..",".KGGGGK.","KGGWGGGK","KGGGGGGK","KGGGGLGK","KGGGLLGK",".KGGGGK.","..KKKK.."];
const GEM=["..CCC..",".CWCCC.","CWCCCCC","CCCCCCB",".CCCCB.","..CCB..","...B..."];
const HEART=[".RR.RR.","RRRRRRR","RRRRRRR",".RRRRR.","..RRR..","...R..."];
const PELLET=["..Y..",".YWY.","YWWWY",".YWY.","..Y.."];
const CHUTE=["..RRRWW..",".RRRWWWR.","RRWWWRRRR","K...K...K",".K..K..K.","..K.K.K.."];
const METEOR=["....OOO.","...OYYYO","..OYYWYO",".OOYYYYO","OOOOYYO.","OO.OOO..","O..O....",".O......"];
const STAR=["...Y...","..YYY..","YYYYYYY",".YYYYY.","..Y.Y..",".Y...Y."];
const FLAME=["..Y.....",".YOY..Y.","YOROY.YO",".ORRROOR","..ORRRR.","...OOO.."];
const PORTAL=["..PPPP..",".PMMMMP.","PMKKKKMP","PMKWWKMP","PMKWWKMP","PMKKKKMP",".PMMMMP.","..PPPP.."];
const BASE={W:'#ffffff',K:'#000000',T:'#ffffff',D:'#3b2a1a'};
const DINO_PAL=[{G:'#3cb043',B:'#b6f28b',L:'#2e8b3a'},{G:'#3a7bd5',B:'#a8d8ff',L:'#285ca8'},{G:'#e75ca6',B:'#ffc4e1',L:'#b8437f'},{G:'#2fa58f',B:'#aef0dc',L:'#1f7b69'},{G:'#e8b923',B:'#fff1a6',L:'#b38b10'},{G:'#8e5ad6',B:'#d9c2ff',L:'#6a3fb0'}];
const PPL_PAL=[{H:'#5a3a1a',S:'#f6c89f',C:'#e08a2e',W:'#5a3a1a'},{H:'#f2c94c',S:'#ffd9b8',C:'#a0522d',W:'#f5deb3'},{H:'#111111',S:'#c68642',C:'#d2a35b',W:'#6b4423'},{H:'#b5651d',S:'#f1c27d',C:'#8b5a2b',W:'#e3c08d'},{H:'#9e9e9e',S:'#ffdbac',C:'#c97b2e',W:'#3e2723'},{H:'#d84315',S:'#ffe0bd',C:'#b8860b',W:'#fff3e0'}];
const BABY_A=["..GGG.......",".GGWKG......","GGGGGGG.....","..T.GGGG...G",".....GGGGGGG","....GBBGGGG.","....GBBGG...","....GGGG....","....D..D....","...DD.DD...."];
const BABY_B=BABY_A.slice(0,8).concat([".....DD.D...","....DD...DD."]);
const BABY_PAL=[{G:'#4caf50',B:'#c5e1a5'},{G:'#ff8f00',B:'#ffe0b2'},{G:'#7e57c2',B:'#d1c4e9'},{G:'#0097a7',B:'#b2ebf2'}];
// 20 boss species, each its own pixel drawing (2 frames), all facing right
const BOSS_ART=[{"f":[["...............................OGGOOOO.","..............................OGGGGWKGO",".............................OGGGGGGGGO","............................OGGGGGGGGGO","...........................OGGGGGOOOOO.","..........................OGGGGGGO.....",".........................OGGGGGGO......","...............OOOOOOOO.OGGGGGGO.......","............OOOGGGGGGGGOOGGGGGGO.......","...........OGGLLLLLLLLLLLGGGGGO........",".........OOGGGGGGGGGGGGGGGGGGGO........","........OGGGGGGGGGGGGGGGGGGGGO.........",".......OGGGGGGGGGGGGGGGGGGGGGO.........","......OGGGGGGGGGGGGGGGGGGGGGGO.........","......OGGGGGGGGGGGGGGGGGGGGGGO.........",".....OGGGGGGGBBBBBBBBBBBBGGGGO.........","....OGGGGGGGBBBBBBBBBBBBBBGGGO.........","...OGGGGGGGGBBBBBBBBBBBBBBGGGO.........","..OGGGGGGGGGGBBBBBBBBBBBBGGGGO.........",".OGGGGGGGGGGGOOGGGGGGGGGOOGGGGO........",".OGGGGGGGGGGGOOGGGGOGGGGOOGGGGO........","OGGGGOOOOGGGGOOGGGGOGGGGOOGGGGO........","OGOOO...OGGGGOOGGGGOGGGGOOGGGGO........",".O......OGGGGOOGGGGOGGGGOOGGGGO........","........ODDDDO.ODDDDDDDDO.ODDDDO.......","........OGGGO..OGGGOGGGO..OGGGO........"],["...............................OGGOOOO.","..............................OGGGGWKGO",".............................OGGGGGGGGO","............................OGGGGGGGGGO","...........................OGGGGGOOOOO.","..........................OGGGGGGO.....",".........................OGGGGGGO......","...............OOOOOOOO.OGGGGGGO.......","............OOOGGGGGGGGOOGGGGGGO.......","...........OGGLLLLLLLLLLLGGGGGO........",".........OOGGGGGGGGGGGGGGGGGGGO........","........OGGGGGGGGGGGGGGGGGGGGO.........",".......OGGGGGGGGGGGGGGGGGGGGGO.........","......OGGGGGGGGGGGGGGGGGGGGGGO.........","......OGGGGGGGGGGGGGGGGGGGGGGO.........",".....OGGGGGGGBBBBBBBBBBBBGGGGO.........","....OGGGGGGGBBBBBBBBBBBBBBGGGO.........","...OGGGGGGGGBBBBBBBBBBBBBBGGGO.........","..OGGGGGGGGGGBBBBBBBBBBBBGGGGO.........",".OGGGGGGGGGGGGGGGGGGGGGGGGGGO..........",".OGGGGGGGOOGGGGGGOOOOOGGGGGGO..........","OGGGGOOOO.OGGGGGGO...OGGGGGGO..........","OGOOO.....OGGGGGGO...OGGGGGGO..........",".O........OGGGGGGO...OGGGGGGO..........","...........ODDDDDO....ODDDDDO..........","...........OGGGGO.....OGGGGO..........."]],"p":{"G":"#6d8fa8","B":"#c9dbe8","L":"#4d6b80","Y":"#b0c4d4","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[[".O..................................O.","OGOO..............................OOGO",".OGGOO...............O...........OGGO.",".OGGGGOO............OLOO.......OOGGGO.","..OGGGGGOO...........OLLOOOO.OOGGGGO..","...OGGGGGGOO..........OLLGGGOGGGGGO...","...OGGGGGGGGOO........OGGGWKYYGGGGO...","....OGGGGGGGGGOO.OOOOOOGGGGGYYYYYYYO..",".....OGGGGGGGGGGOGGGGGGOGGGGYYYYYOO...","......OGGGGGGGGGGGGGGGGGGGGGGGGOO.....",".......OOGGGGGGGGGGGGGGGGGGGGOO.......",".........OOGGGGGGBBBBBBGGGGOO.........","...........OGGOOGBBBBBBGGGO...........","............OO..OGGGGGGOOO............",".................ODOOODO..............",".................ODO.ODO..............",".................ODO.ODO..............","..................O...O..............."],["......................................","...................O..................","..................OLOO................","...................OLLOOOO............","....................OLLGGGOO..........","....................OGGGWKYYOOOOO.....","...............OOOOOOGGGGGYYYYYYYO....","..............OGGGGGGOGGGGYYYYYOO.....",".............OGGGGGGGGOOOOOOOOO.......","............OGGGGGGGGGGO..............","............OGGBBBBBBGGO..............",".....OOOOO...OGBBBBBBGGO.OOOO.........","....OGGGGGO...OGGGGGGOO.OGGGGO........","...OGGGGOO.....ODOOODO...OOGGGO.......","..OGGGOO.......ODO.ODO.....OOGGO......",".OGGOO.........ODO.ODO.......OOGO.....","OGOO............O...O..........OGO....",".O..............................O....."]],"p":{"G":"#8d6e63","B":"#d7ccc8","L":"#5d4037","Y":"#ffb300","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[["........................OOOOOOOO.....","......................OOGGGGGGGGOO...",".....................OGGGGGGGGGGGGO..","....................OGGGGGGGGWKGGGGO.","OOOOOOO.......OOOOOOOGGGGGGGGGGGGGGO.","GGGGGGGOOOOOOOGGGGGGOGGGGGGGGGGGGGGO.","OGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO.",".OGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTO","..OGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO","...OGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO","....OOGGGGGGGGBBBBBBGGGGGOOOOOOOOOOO.","......OGGGGGGBBBBBBBBGGGGO...........",".......OGGGGBBBBBBBBBBGGGO...........","........OOGGBBBBBBBBBBGGGGO..........","..........OGGBBBBBBBBGGOOOGO.........","...........OGGBBBBBBGGGO.ODO.........","...........OGGGGGGGGGGGO..O..........","...........OGGGGGOGGGGGO.............","...........OGGGGO.OGGGGO.............","...........OGGGGO.OGGGGO.............","...........OGGGGO.OGGGGO.............","..........OGGGGGO.OGGGGGO............","..........OGDDDDO.OGDDDDO............","...........OGGGO...OGGGO............."],["........................OOOOOOOO.....","......................OOGGGGGGGGOO...",".....................OGGGGGGGGGGGGO..","....................OGGGGGGGGWKGGGGO.","OOOOOOO.......OOOOOOOGGGGGGGGGGGGGGO.","GGGGGGGOOOOOOOGGGGGGOGGGGGGGGGGGGGGO.","OGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO.",".OGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTO","..OGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO","...OGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO","....OOGGGGGGGGBBBBBBGGGGGOOOOOOOOOOO.","......OGGGGGGBBBBBBBBGGGGO...........",".......OGGGGBBBBBBBBBBGGGO...........","........OOGGBBBBBBBBBBGGGGO..........","..........OGGBBBBBBBBGGOOOGO.........","...........OGGBBBBBBGGO..ODO.........","............OGGGGGGGGGO...O..........","............OGGGGGGGGGO..............",".............OGGGGGGGO...............",".............OGGGGGGGO...............",".............OGGGGGGGO...............",".............OGGGGGGGO...............",".............OGDGDDDDO...............","..............OGGGGGO................"]],"p":{"G":"#c62828","B":"#ffab91","L":"#8e1c1c","Y":"#ffcc80","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[["...........................OO..........","..........................OYYO....O....",".........................OYYYYO..OTO...","........................OYYLLYYOOTO..O.","........................OYLLLLYOTO.OOTO",".......................OYYLLLLYTTOOTTO.",".............OOOOOOOO..OYYLLLLTTOOTTO..","..........OOOGGGGGGGGOOOYYLLLLTYTTOO...",".........OGGGGGGGGGGGGGGYYLLLTYTTO...O.","......OOOGGGGGGGGGGGGGGGYYLLTLTYOO..OTO",".....OGGGGGGGGGGGGGGGGGGYYLLGGGGGGOOTO.","....OGGGGGGGGGGGGGGGGGGGGYGGGGGWKGGTO..","...OGGGGGGGGGGGGGGGGGGGGGYGGGGGGGGYGOO.","..OGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYO",".OGGGGGGGGGGBBBBBBBBBBGGGGGGGGGGGGYYYO.","OGGGGGGGGGBBBBBBBBBBBBBBGGGOGGGGGGOOO..","OGOOOOOOGGBBBBBBBBBBBBBBGGGOOOOOOO.....",".O.....OGGGGBBBBBBBBBBGGGGGO...........","......OGGGGOOGGGGGGGGGOOGGGGO..........","......OGGGGOOGGGGOGGGGOOGGGGO..........","......OGGGGOOGGGGOGGGGOOGGGGO..........","......OGGGGOOGGGGOGGGGOOGGGGO..........","......OGGGGOOGGGGOGGGGOOGGGGO..........","......ODDDDO.ODDDDDDDDO.ODDDDO.........","......OGGGO..OGGGOGGGO..OGGGO.........."],["...........................OO..........","..........................OYYO....O....",".........................OYYYYO..OTO...","........................OYYLLYYOOTO..O.","........................OYLLLLYOTO.OOTO",".......................OYYLLLLYTTOOTTO.",".............OOOOOOOO..OYYLLLLTTOOTTO..","..........OOOGGGGGGGGOOOYYLLLLTYTTOO...",".........OGGGGGGGGGGGGGGYYLLLTYTTO...O.","......OOOGGGGGGGGGGGGGGGYYLLTLTYOO..OTO",".....OGGGGGGGGGGGGGGGGGGYYLLGGGGGGOOTO.","....OGGGGGGGGGGGGGGGGGGGGYGGGGGWKGGTO..","...OGGGGGGGGGGGGGGGGGGGGGYGGGGGGGGYGOO.","..OGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYO",".OGGGGGGGGGGBBBBBBBBBBGGGGGGGGGGGGYYYO.","OGGGGGGGGGBBBBBBBBBBBBBBGGGOGGGGGGOOO..","OGOOOOOOGGBBBBBBBBBBBBBBGGGOOOOOOO.....",".O.....OGGGGBBBBBBBBBBGGGGGO...........","........OGGGGGGGGGGGGGGGGGO............","........OGGGGGGOOOOOGGGGGGO............","........OGGGGGGO...OGGGGGGO............","........OGGGGGGO...OGGGGGGO............","........OGGGGGGO...OGGGGGGO............",".........ODDDDDO....ODDDDDO............",".........OGGGGO.....OGGGGO............."]],"p":{"G":"#2e7d32","B":"#c5e1a5","L":"#8d6e63","Y":"#ffb74d","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[["....................O...............",".................O.OYO.O............","..............O.OYOOYOOYO.O.........","...........O.OYOOYOOYOOYOOYO........","..........OYOOYOOYOOYOOYOOYO........","..........OYOOYOOYOOYOOYOOYO........","..........OYOYYYYYYYYYYYYYYYO.......","OOOO.....OYYGGGGGGGGGGGGYYYYO.......","TTTTOOOOOOGGGGGGGGGGGGGGGGOO........","TTTTGGGGGGGGGGGGGGGGGGGGGGGO........","GGGGGGGGGGGGGGGGGGGGGGGGGGGGOO......","OOGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOO.","..OOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO","....OGGGGGGGGBBBBBBBBBBGGGGGGGGGGWKO",".....OOGGGGBBBBBBBBBBBBBBGGOOGGGGGGO",".......OOGGBBBBBBBBBBBBBBGGO.OOGGGGO","........OGGGGBBBBBBBBBBGGGGO...OOOO.",".......OGGGGOOGGGGGGGGOOGGGGO.......",".......OGGGGOOGGGGGGGGOOGGGGO.......",".......OGGGGOOGGGGGGGGOOGGGGO.......",".......OGGGGOOGGGGGGGGOOGGGGO.......",".......ODDDDO.ODDDDDDDO.ODDDDO......",".......OGGGO..OGGGGGGO..OGGGO......."],["....................O...............",".................O.OYO.O............","..............O.OYOOYOOYO.O.........","...........O.OYOOYOOYOOYOOYO........","..........OYOOYOOYOOYOOYOOYO........","..........OYOOYOOYOOYOOYOOYO........","..........OYOYYYYYYYYYYYYYYYO.......","OOOO.....OYYGGGGGGGGGGGGYYYYO.......","TTTTOOOOOOGGGGGGGGGGGGGGGGOO........","TTTTGGGGGGGGGGGGGGGGGGGGGGGO........","GGGGGGGGGGGGGGGGGGGGGGGGGGGGOO......","OOGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOO.","..OOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO","....OGGGGGGGGBBBBBBBBBBGGGGGGGGGGWKO",".....OOGGGGBBBBBBBBBBBBBBGGOOGGGGGGO",".......OOGGBBBBBBBBBBBBBBGGO.OOGGGGO","........OGGGGBBBBBBBBBBGGGGO...OOOO.",".........OGGGGGGOOOOGGGGGGO.........",".........OGGGGGGO..OGGGGGGO.........",".........OGGGGGGO..OGGGGGGO.........",".........OGGGGGGO..OGGGGGGO.........","..........ODDDDDO...ODDDDDO.........","..........OGGGGO....OGGGGO.........."]],"p":{"G":"#558b2f","B":"#dcedc8","L":"#33691e","Y":"#e65100","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[[".........OO..OOOOOOOOOOO.OO..OO......","........OYYOOYYGGYYGGYYGOYYOOYYO.....",".........OGGGGGGGGGGGGGGGGGGOOO......","OOO.....OLGGLGGLGGLGGLGGLGGLGO.......","LLLO...OGGGGGGGGGGGGGGGGGGGGGTOOOOOO.","LLLLOOOGGGLGGLGGLGGLGGLGGLGGLGGGGGGTO","LLLLGGOGGGGGGGGGGGGGGGGGGGGGGGGGGWKO.","LLLGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO.","OOOOOOGGGGGBBBBBBBBBBBBBBBBGGGGGGGGO.","......OOOGGBBBBBBBBBBBBBBBBGGOOOOOO..",".......OGGGGGGGGGGGGGGGGGGGGGGO......",".......OGGGGOOGGGGOOGGGGOOGGGGO......",".......OGGGGOOGGGGOOGGGGOOGGGGO......",".......OGGGGOOGGGGOOGGGGOOGGGGO......",".......ODDDDO.ODDDDODDDDO.ODDDDO.....",".......OGGGO..OGGGOOGGGO..OGGGO......"],[".........OO..OOOOOOOOOOO.OO..OO......","........OYYOOYYGGYYGGYYGOYYOOYYO.....",".........OGGGGGGGGGGGGGGGGGGOOO......","OOO.....OLGGLGGLGGLGGLGGLGGLGO.......","LLLO...OGGGGGGGGGGGGGGGGGGGGGTOOOOOO.","LLLLOOOGGGLGGLGGLGGLGGLGGLGGLGGGGGGTO","LLLLGGOGGGGGGGGGGGGGGGGGGGGGGGGGGWKO.","LLLGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO.","OOOOOOGGGGGBBBBBBBBBBBBBBBBGGGGGGGGO.","......OOOGGBBBBBBBBBBBBBBBBGGOOOOOO..","........OGGGGGGGGGGGGGGGGGGGGO.......",".........OGGGGGGOOOOOOGGGGGGO........",".........OGGGGGGO....OGGGGGGO........",".........OGGGGGGO....OGGGGGGO........","..........ODDDDDO.....ODDDDDO........","..........OGGGGO......OGGGGO........."]],"p":{"G":"#795548","B":"#d7ccc8","L":"#4e342e","Y":"#bcaaa4","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[["..............OOYYOOO...................",".............OYYYYYYYO..................","............OYYYYYYYYYO.................","............OLYYYLYYYLO.................","...........OYLYYYLYYYLYO................","...........OYLYYYLYYYLYO.OOOO...........","...........OYLYYYLYYYLYOOGGGGO..........","..........OYYLYYYLYYYLYYGGGGGGO.........",".OOOOOOOOOOYYLYYYLYYYLYYGGGWKGOOOOOOOOOO","OGGGGGGGGGGYGGGGGGGGGGYYGGGGGGGGGGGGGGGG","GGGGGGGGGGYGGGGGGGGGGGGYGGGGGGGGGGGGGGGG","OGGGGGGGGGGGGGGGGGGGGGGGOGGGGGTTTTTTTTTG",".OOGGGGGGGGGGGGGGGGGGGGGGOOOOOOOOOOOOOOO","...OOGGGGGGGGGGGGGGGGGGGGO..............",".....OGGGGGGGBBBBBBBBGGGGO..............","......OOGGGGBBBBBBBBBBGGGO..............","........OOGGBBBBBBBBBBGGOO..............","..........OGGBBBBBBBBGGOGGO.............","...........OGGGGGGGGGGGOOOGO............","...........OGGGGGOGGGGGO..O.............","...........OGGGGO.OGGGGO................","...........OGGGGO.OGGGGO................","...........OGGGGO.OGGGGO................","..........OGGGGGO.OGGGGGO...............","..........OGDDDDO.OGDDDDO...............","...........OGGGO...OGGGO................"],["..............OOYYOOO...................",".............OYYYYYYYO..................","............OYYYYYYYYYO.................","............OLYYYLYYYLO.................","...........OYLYYYLYYYLYO................","...........OYLYYYLYYYLYO.OOOO...........","...........OYLYYYLYYYLYOOGGGGO..........","..........OYYLYYYLYYYLYYGGGGGGO.........",".OOOOOOOOOOYYLYYYLYYYLYYGGGWKGOOOOOOOOOO","OGGGGGGGGGGYGGGGGGGGGGYYGGGGGGGGGGGGGGGG","GGGGGGGGGGYGGGGGGGGGGGGYGGGGGGGGGGGGGGGG","OGGGGGGGGGGGGGGGGGGGGGGGOGGGGGTTTTTTTTTG",".OOGGGGGGGGGGGGGGGGGGGGGGOOOOOOOOOOOOOOO","...OOGGGGGGGGGGGGGGGGGGGGO..............",".....OGGGGGGGBBBBBBBBGGGGO..............","......OOGGGGBBBBBBBBBBGGGO..............","........OOGGBBBBBBBBBBGGOO..............","..........OGGBBBBBBBBGGOGGO.............","...........OGGGGGGGGGGO.OOGO............","............OGGGGGGGGGO...O.............",".............OGGGGGGGO..................",".............OGGGGGGGO..................",".............OGGGGGGGO..................",".............OGGGGGGGO..................",".............OGDGDDDDO..................","..............OGGGGGO..................."]],"p":{"G":"#00838f","B":"#b2ebf2","L":"#006064","Y":"#ff7043","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[["................OYYYYYOO............",".................OOYYYYYOOO.........","...................OOOYYYYYOO.......","......................OOYYYYYOOO....","........................OOGYYGGGO...","........................OGGGGWKGO...","......................OOGGGGGGGGYOO.",".....................OGGGGGGGGGYYYYO","........OOOOOOOOOOOOOGGGGGGOOOOOOOO.","OOOOOOOOGGGGGGGGGGGGGGGGGOO.........","GGGGGGGGGGGGGGGGGGGGGGGGO...........","GGGGGGGGGGGGGGGGGGGGGGGGO...........","OOGGGGGGGGGGGGGGGGGGGGGGGO..........","..OOGGGGGGGGGGGGGGGGGGGGGO..........","....OOGGGGGGGBBBBBBBBGGGGO..........","......OOGGGGBBBBBBBBBBGGGO..........","........OOGGBBBBBBBBBBGGO...........","..........OGGBBBBBBBBGGGGO..........","...........OGGGGGGGGGGGOGGO.........","...........OGGGGGOGGGGGOOOGO........","...........OGGGGO.OGGGGO..O.........","...........OGGGGO.OGGGGO............","...........OGGGGO.OGGGGO............","..........OGGGGGO.OGGGGGO...........","..........OGDDDDO.OGDDDDO...........","...........OGGGO...OGGGO............"],["................OYYYYYOO............",".................OOYYYYYOOO.........","...................OOOYYYYYOO.......","......................OOYYYYYOOO....","........................OOGYYGGGO...","........................OGGGGWKGO...","......................OOGGGGGGGGYOO.",".....................OGGGGGGGGGYYYYO","........OOOOOOOOOOOOOGGGGGGOOOOOOOO.","OOOOOOOOGGGGGGGGGGGGGGGGGOO.........","GGGGGGGGGGGGGGGGGGGGGGGGO...........","GGGGGGGGGGGGGGGGGGGGGGGGO...........","OOGGGGGGGGGGGGGGGGGGGGGGGO..........","..OOGGGGGGGGGGGGGGGGGGGGGO..........","....OOGGGGGGGBBBBBBBBGGGGO..........","......OOGGGGBBBBBBBBBBGGGO..........","........OOGGBBBBBBBBBBGGO...........","..........OGGBBBBBBBBGGGGO..........","...........OGGGGGGGGGGOOGGO.........","............OGGGGGGGGGO.OOGO........",".............OGGGGGGGO....O.........",".............OGGGGGGGO..............",".............OGGGGGGGO..............",".............OGGGGGGGO..............",".............OGDGDDDDO..............","..............OGGGGGO..............."]],"p":{"G":"#7cb342","B":"#f0f4c3","L":"#33691e","Y":"#ef6c00","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[[".........................OOOO.....","........................OGGGGO....",".......................OGGGWKGO...","......................OOGGGGGGOOO.",".....................OGGGGGGGGGGGO",".........OOOO.......OGGGGOOOGGTGGO","OOOOOOOOOGGGGOOOOOOOGGGGO...OOOOO.","GYYYYYYYYYYGGGGGGGYYYYYO..........","GGYGGYGGYGGGGYYYYYGGGGO...........","OOGGGGGGGGGGGGGGGGGGGGGO..........","..OOGGGGGGGGGGBBBBBBGGGO..........","....OOGGGGGGGBBBBBBBBGGO..........","......OOGGGGGBBBBBBBBGGO..........","........OOOGGGBBBBBBGGGGO.........","...........OOGGGGGGGGOOGGOO.......","............OGGGOOGGGO.OOGTO......","............OGGGOOGGGO...OO.......","............OGGGOOGGGO............","............OGGGOOGGGO............","............OGGO..OGGO............","...........OGGGO..OGGGO...........","...........OGGGO..OGGGO...........","...........ODTDDO.ODDDTO..........","............OOOO...OOOO..........."],[".........................OOOO.....","........................OGGGGO....",".......................OGGGWKGO...","......................OOGGGGGGOOO.",".....................OGGGGGGGGGGGO",".........OOOO.......OGGGGOOOGGTGGO","OOOOOOOOOGGGGOOOOOOOGGGGO...OOOOO.","GYYYYYYYYYYGGGGGGGYYYYYO..........","GGYGGYGGYGGGGYYYYYGGGGO...........","OOGGGGGGGGGGGGGGGGGGGGGO..........","..OOGGGGGGGGGGBBBBBBGGGO..........","....OOGGGGGGGBBBBBBBBGGO..........","......OOGGGGGBBBBBBBBGGO..........","........OOOGGGBBBBBBGGGGO.........","...........OOOGGGGGGOOOGGOO.......",".............OGGGGGGO..OOGTO......",".............OGGGGGGO....OO.......",".............OGGGGGGO.............",".............OGGGGGGO.............","..............OGGGGO..............","..............OGGGGO..............",".............OOGGGGO..O...........","............OTODDDDDOOTO..........",".............O.OOOOO..O..........."]],"p":{"G":"#5e35b1","B":"#d1c4e9","L":"#311b92","Y":"#26c6da","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[["............................O.....","........................OOOOLO.O..",".......................OYLYYYYOLO.","......................OYYYYYYYYO..","......................OLYYYYYYYOO.","......................OYYYYYYYYOLO","......................OYYGGGGGGOO.","..OOOOOOOOOOO.OOOOOO.OGYYGGGGWKO..",".OGGGGGGGGGGGOGGGGGGOGGYYGGGGGGOO.","OGGGGGGGGGGGGGGGGGGGGGGGYGGGGGGGGO",".OGGGGGGGGGGGGGGGGGGGGGGOOOOOOOOO.","..OOGGGGGGGGGGGGGGGGGGGGO.........","....OOGGGGGGGGGGGGGGGGGGO.........","......OGGGGGGGBBBBBBGGGGO.........",".......OOGGGGBBBBBBBBGGGO.........",".........OOGGBBBBBBBBGGO..........","...........OGGBBBBBBGGGGO.........","...........OGGGGGGGGGGGOGO........","...........OGGGGGOGGGGGOO.........","...........OGGGGO.OGGGGO..........","...........OGGGGO.OGGGGO..........","..........OGGGGGO.OGGGGGO.........","..........OGDDDDO.OGDDDDO.........","...........OGGGO...OGGGO.........."],["............................O.....","........................OOOOLO.O..",".......................OYLYYYYOLO.","......................OYYYYYYYYO..","......................OLYYYYYYYOO.","......................OYYYYYYYYOLO","......................OYYGGGGGGOO.","..OOOOOOOOOOO.OOOOOO.OGYYGGGGWKO..",".OGGGGGGGGGGGOGGGGGGOGGYYGGGGGGOO.","OGGGGGGGGGGGGGGGGGGGGGGGYGGGGGGGGO",".OGGGGGGGGGGGGGGGGGGGGGGOOOOOOOOO.","..OOGGGGGGGGGGGGGGGGGGGGO.........","....OOGGGGGGGGGGGGGGGGGGO.........","......OGGGGGGGBBBBBBGGGGO.........",".......OOGGGGBBBBBBBBGGGO.........",".........OOGGBBBBBBBBGGO..........","...........OGGBBBBBBGGGGO.........","............OGGGGGGGGGOOGO........","............OGGGGGGGGGO.O.........",".............OGGGGGGGO............",".............OGGGGGGGO............",".............OGGGGGGGO............",".............OGDGDDDDO............","..............OGGGGGO............."]],"p":{"G":"#6d4c41","B":"#ffe0b2","L":"#3e2723","Y":"#ffca28","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[["...........................O..........","..........................OYO.........","........................OOYYYO........","......................OOGGGGGGOO......",".....................OGGGGGGGGGGO.....",".....................OGGGGGGWKGGO.....",".OOOOOOOOOOO..OOOOOOOOGGGGGGGGGGOOOOO.","OGGGGGGGGGGGOOGLLLLLLOGGGGGGGGGGGGGGGO","GGGGGGGGGGLLLLLLGGGGGGOOGGGGGGGGGGGGGO","OGGGGGGGGGGGGGGGGGGGGGGOOOOGGTTTTTTTGO",".OOGGGGGGGGGGGGGGGGGGGGGO..OOOOOOOOOO.","...OOGGGGGGGGGGGGGGGGGGGO.............",".....OGGGGGGGGBBBBBBGGGGO.............","......OOGGGGGBBBBBBBBGGGGO............","........OOGGGBBBBBBBBGGOGGOO..........","..........OOGGBBBBBBGGO.OGGGO.........","...........OGGGGGGGGGGGO.OGGTO........","...........OGGGGGOGGGGGO..OOO.........","...........OGGGGGOGGGGGO..............","...........OGGGGO.OGGGGO..............","...........OGGGGO.OGGGGO..............","...........OGGGGO.OGGGGO..............","..........OGGGGGO.OGGGGGO.............","..........OGDDDDO.OGDDDDO.............","...........OGGGO...OGGGO.............."],["...........................O..........","..........................OYO.........","........................OOYYYO........","......................OOGGGGGGOO......",".....................OGGGGGGGGGGO.....",".....................OGGGGGGWKGGO.....",".OOOOOOOOOOO..OOOOOOOOGGGGGGGGGGOOOOO.","OGGGGGGGGGGGOOGLLLLLLOGGGGGGGGGGGGGGGO","GGGGGGGGGGLLLLLLGGGGGGOOGGGGGGGGGGGGGO","OGGGGGGGGGGGGGGGGGGGGGGOOOOGGTTTTTTTGO",".OOGGGGGGGGGGGGGGGGGGGGGO..OOOOOOOOOO.","...OOGGGGGGGGGGGGGGGGGGGO.............",".....OGGGGGGGGBBBBBBGGGGO.............","......OOGGGGGBBBBBBBBGGGGO............","........OOGGGBBBBBBBBGGOGGOO..........","..........OOGGBBBBBBGGO.OGGGO.........","............OGGGGGGGGGO..OGGTO........","............OGGGGGGGGGO...OOO.........","............OGGGGGGGGGO...............",".............OGGGGGGGO................",".............OGGGGGGGO................",".............OGGGGGGGO................",".............OGGGGGGGO................",".............OGDGDDDDO................","..............OGGGGGO................."]],"p":{"G":"#ad1457","B":"#f8bbd0","L":"#6a0f3c","Y":"#ffd54f","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[["............................OO.OO....","...........................OLLOLLO...","..........................OLLLLLLO...","..........................OGGGGOLLO..","........................OOGGGWKGOOOO.",".......................OGGGGGGGGGGGGO","......................OGGGGGGGGGGGGGO",".....................OGGGGGOOOGGGGGGO",".OOOOOOOOOO..OOOOOO.OGGGGGO...OOOOOO.","OGGGGGGGGGGOOGGGGGGOGGGGGO...........","GGGGGGGGGGGGGGGGGGGGGGGGO............","OGGGGGGGGGGGGGGGGGGGGGGO.............",".OOGGGGGGGGGGGGGGGGGGGGO.............","...OGGGGGGGGGGGGGGGGGGGO.............","....OGGGGGGGGBBBBBBGGGGO.............",".....OOGGGGGBBBBBBBBGGGO.............",".......OOGGGBBBBBBBBGGOO.............",".........OOGGBBBBBBGGOGGO............","...........OGGGGGGGGGOOOGO...........","...........OGGGOOOGGGO..O............","...........OGGGO.OGGGO...............","..........OGGGGO.OGGGGO..............","..........OGGGO...OGGGO..............","..........OGGGO...OGGGO..............","..........ODDDDO..ODDDDO.............","...........OGOO....OGOO.............."],["......................OYYYYYYYYOO....",".....................OYYYYYYLLYLLO...","....................OYYYYYYLLLLLLO...","...................OYYYYYYYGGGGYLLO..","...................OYYYYYYGGGWKGYYOO.","...................OYYYYYYGGGGGGGGGGO","...................OYYYYYYYGGGGGGGGGO","...................OYYYYYYYYYYGGGGGGO",".OOOOOOOOOO..OOOOOOOYYYYYYYYYYYYYYOO.","OGGGGGGGGGGOOGGGGGGOGYYYYYYYYYYYYO...","GGGGGGGGGGGGGGGGGGGGGGYYYYYYYYYYO....","OGGGGGGGGGGGGGGGGGGGGGGYYYYYYYYO.....",".OOGGGGGGGGGGGGGGGGGGGGOYYYYYYO......","...OGGGGGGGGGGGGGGGGGGGOOOOOOO.......","....OGGGGGGGGBBBBBBGGGGO.............",".....OOGGGGGBBBBBBBBGGGO.............",".......OOGGGBBBBBBBBGGOO.............",".........OOGGBBBBBBGGOGGO............","...........OOGGGGGGGO.OOGO...........","............OGGGOGGGO...O............","............OGGGOGGGO................","............OGGGGGGGO................",".............OGGGGGO.................",".............OGGGGGO.................",".............ODDDDDDO................","..............OGOGOO................."]],"p":{"G":"#43a047","B":"#fff59d","L":"#1b5e20","Y":"#ff4081","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[["..............................O....","........................O....OYO...",".......................OYO...OYO...","........................OYOOOYO....",".......................OGGGGGYO....","......................OGGGGGGGGO...",".OOOOOOOOOOO..OOOOOO..OGGGGGWKGOOO.","OGGGGGGGGGGGOOGGGGGGOOOGGGGGGGGGGGO","GGGGGGGGGGGGGGGGGGGGGGOGGGGGGGGGGGO","OGGGGGGGGGGLGGLGGLGGLGGLGGGGGGGGGGO",".OOGGGGGGGGGGGGGGGGGGGGGOOOOGTTTTGO","...OOGGGGGGGGGGGGGGGGGGGO...OOOOOO.",".....OGGGGGGGGBBBBBBGGGGO..........","......OOGGGGGBBBBBBBBGGGO..........","........OOGGGBBBBBBBBGGO...........","..........OOGGBBBBBBGGOGO..........","............OGGGGGGGGGOO...........","............OGGGOOOGGGO............","............OGGGO.OGGGO............","...........OGGGGO.OGGGGO...........","...........OGGGGO.OGGGGO...........","...........OGGGGO.OGGGGO...........","...........OGGGGO.OGGGGO...........","...........OGGGO...OGGGO...........","...........ODDDDO..ODDDDO..........","............OGOO....OGOO..........."],["..............................O....","........................O....OYO...",".......................OYO...OYO...","........................OYOOOYO....",".......................OGGGGGYO....","......................OGGGGGGGGO...",".OOOOOOOOOOO..OOOOOO..OGGGGGWKGOOO.","OGGGGGGGGGGGOOGGGGGGOOOGGGGGGGGGGGO","GGGGGGGGGGGGGGGGGGGGGGOGGGGGGGGGGGO","OGGGGGGGGGGLGGLGGLGGLGGLGGGGGGGGGGO",".OOGGGGGGGGGGGGGGGGGGGGGOOOOGTTTTGO","...OOGGGGGGGGGGGGGGGGGGGO...OOOOOO.",".....OGGGGGGGGBBBBBBGGGGO..........","......OOGGGGGBBBBBBBBGGGO..........","........OOGGGBBBBBBBBGGO...........","..........OOGGBBBBBBGGOGO..........","............OGGGGGGGGGOO...........",".............OGGGOGGGO.............",".............OGGGOGGGO.............",".............OGGGGGGGO.............",".............OGGGGGGGO.............",".............OGGGGGGGO.............",".............OGGGGGGGO.............","..............OGGGGGO..............","..............ODDDDDDO.............","...............OGOGOO.............."]],"p":{"G":"#d84315","B":"#ffccbc","L":"#7f2a0a","Y":"#fff176","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[["...................OO...................","..................OLLO..................","..................OLLLO.....OOOOOO......","OOOOOOOOOOOO..OOOOLLLLLOOOOOGGGGGGOO....","LGGGGGGGGGGGOOGGGGGGGGGGGGGGGGGGGGGGO...","LGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGWKGGGOOOO","LLOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTG","LLLOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG","LLLOOOGGGGGGGGGBBBBBBBBBBGGGGGGGGGGGGGGG","LLO...OOGGGGBBBBBBBBBBBBBBBBGOOOGTTTTTTG","LO......OGGGBBBBBBBBBBBBBBBBO...OOOOOOOO","O........OOOOLLBBBBBBBBBLLLO............","...........OLLLOOOOOOOOLLLO.............","..........OLOOO.......OLLO..............","...........O..........OLO...............",".....................OLO................","......................O................."],["...................OO...................","..................OLLO..................","..................OLLLO.....OOOOOO......","..............OOOOLLLLLOOOOOGGGGGGOO....",".........OOOOOGGGGGGGGGGGGGGGGGGGGGGO...","O.....OOOGGGGGGGGGGGGGGGGGGGGGGWKGGGOOOO","LO.OOOGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTG","LLOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG","LLGGGGGGGGGGGGGBBBBBBBBBBGGGGGGGGGGGGGGG","LGGGGGGGGGGGBBBBBBBBBBBBBBBBGOOOGTTTTTTG","OOOOOGGGGGGGBBBBBBBBBBBBBBBBO...OOOOOOOO",".....OOOOOOOOOLBBBBBBBBBLLLO............","............OLLLOOOOOOOLLOO.............","...........OLLOO.....OLOO...............","..........OLLO........O.................",".........OLOO...........................","..........O............................."]],"p":{"G":"#1565c0","B":"#bbdefb","L":"#0d3c78","Y":"#90caf9","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[["..........................OOYYO.........",".........................OLYYYO.........","........................OLLLLLYO........","O.......................OLLLWKLO........","GO......................OLLLLLYOO.......","OGOO...................OGLLLLLYYYOO.....",".OGGOO.................OGGLLLYYYYYYOO...",".OGGGGO...............OGGGOOOOOGYYYYYOO.","..OGGGGOO............OGGGO..OOGGOOOOOYYO","...OGGGGGO..........OGGGO.OOGGGGO....OO.","....OGGGGGOO.......OGGGOOOGGGGGO........",".....OGGGGGGOO..OOOOGGGOGGGGGGO.........","......OGGGGGGGOOGGGGGGOGGGGGGO..........",".......OGGGGGGGGGGGGGGGGGGGGO...........","........OOGGGGGGGGGGGGGGGGOO............","..........OGGOGGBBBBGGOGGO..............","...........OO.OGBBBBGO.OO...............","...............OGGGGO...................","...............ODOOODO..................","...............ODO.ODO..................","...............ODO.ODO..................","................O...O..................."],[".........................OOYYO..........","........................OLYYYO..........",".......................OLLLLLYO.........",".......................OLLLWKLO.........",".......................OLLLLLYOO........","......................OGLLLLLYYYOO......","......................OGGLLLYYYYYYOO....",".....................OGGGOOOOOOYYYYYOO..","....................OGGGO......OOOOOYYO.","...................OGGGO............OO..","..................OGGGO.................","...............OOOOGGGO.................","..............OGGGGGGO..................",".............OGGGGGGO...................","............OGGGGGGGGO..................",".....OOOOO..OGGBBBBGGO.OOOO.............","....OGGGGGO..OGBBBBGO.OGGGGO............","...OGGGGOO....OGGGGO...OOGGGO...........","..OGGGOO......ODOOODO....OOGGO..........",".OGGOO........ODO.ODO......OOGO.........","OGOO..........ODO.ODO........OGO........",".O.............O...O..........O........."]],"p":{"G":"#ff8f00","B":"#ffe082","L":"#e65100","Y":"#d50000","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[["........................OOOO......",".......................OGGGGO.....","......................OGGGWKO.....",".....................OGGGGGGO.....","....................OGGGGGGGYO....","...................OGGGOOOOOO.....","..................OGGGO...........","............OOOOOOGGGO............","...........OGGGGGGGGO.............","........OOOGGGGGGGGO..............",".....OOOYYGGGGGGGGGGO.............","...OOYYYOGGGGGGGGGGGGOO...........","..OYYOOGGGGGGGGGGGGGGGGO..........","..OOGGGGGYYGGGBBBBGGGGGGOO........",".OGGGYYYYGGGBBBBBBBBGGGGGGO.......","OGGYYGGGGGGBBBBBBBBBBGOGGGGO......",".OOOGGGGGGGBBBBBBBBBBGOOOGTTOO....","....OOOGGGGBBBBBBBBBBGO..OOTTTOO..",".......OOGGBBBBBBBBBBO....OTTTTTO.",".........OGGBBBBBBBBGO.....OTTOTTO","..........OGGGBBBBGGGGO.....OTTOO.","..........OGGGGGGGGGGGO......OTTO.","..........OGGGGOOOGGGGO......OTTTO",".........OGGGGGO.OGGGGGO......OTO.",".........OGDDDDO.OGDDDDO.......OTO","..........OGGGO...OGGGO.........O."],["........................OOOO......",".......................OGGGGO.....","......................OGGGWKO.....",".....................OGGGGGGO.....","....................OGGGGGGGYO....","...................OGGGOOOOOO.....","..................OGGGO...........","............OOOOOOGGGO............","...........OGGGGGGGGO.............","........OOOGGGGGGGGO..............",".....OOOYYGGGGGGGGGGO.............","...OOYYYOGGGGGGGGGGGGOO...........","..OYYOOGGGGGGGGGGGGGGGGO..........","..OOGGGGGYYGGGBBBBGGGGGGOO........",".OGGGYYYYGGGBBBBBBBBGGGGGGO.......","OGGYYGGGGGGBBBBBBBBBBGOGGGGO......",".OOOGGGGGGGBBBBBBBBBBGOOOGTTOO....","....OOOGGGGBBBBBBBBBBGO..OOTTTOO..",".......OOGGBBBBBBBBBBO....OTTTTTO.",".........OGGBBBBBBBBGO.....OTTOTTO","..........OGGGBBBBGGGO......OTTOO.","...........OGGGGGGGGGO.......OTTO.","............OGGGGGGGO........OTTTO","............OGGGGGGGO.........OTO.","............OGDGDDDDO..........OTO",".............OGGGGGO............O."]],"p":{"G":"#9e9d24","B":"#f0f4c3","L":"#5f5e10","Y":"#fff9c4","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[[".............................OOOO.....","............................OGGGGO....","..........................OOGGGGGGO...","...........O..OOOOOOOO.O.OGGGGGWKGGOO.","..........OLOOLGGLGGLGOLOGGGGGGGGGYGGO","...........OGGGGGGGGGGGGGGGGGGGGGGYYGO",".........OOGGGGGGGGGGGGGGGGGGGGGGOOOO.",".......OOGGGGGGGGGGGGGGGGGGGOOOOO.....","......OGGGGGGGGGGGGGGGGGGGGO..........","....OOGGGGGGGGGGGGGGGGGGGGGO..........","...OGGGGGGGGGGGGGGGGGGGGGGGO..........",".OOGGGGGGGGGGBBBBBBBBBBGGGGOOO........","OGGGGGGGGGGGBBBBBBBBBBBBGGGOTTO.......","GGGGGGGGGGGGBBBBBBBBBBBBGGGGTTO.......","GGGGGGGGGGGGGBBBBBBBBBBGOOGGGO........","OOOOOOOOOOOGGGGGGGGGGGGGO.OGGO........","..........OGGGGGOOOGGGGGO..OO.........","..........OGGGGGO.OGGGGGO.............",".........OGGGGGO...OGGGGGO............",".........OGGGGGO...OGGGGGO............",".........OGDDDDO...OGDDDDO............","..........OGGGO.....OGGGO............."],[".............................OOOO.....","............................OGGGGO....","..........................OOGGGGGGO...","...........O..OOOOOOOO.O.OGGGGGWKGGOO.","..........OLOOLGGLGGLGOLOGGGGGGGGGYGGO","...........OGGGGGGGGGGGGGGGGGGGGGGYYGO",".........OOGGGGGGGGGGGGGGGGGGGGGGOOOO.",".......OOGGGGGGGGGGGGGGGGGGGOOOOO.....","......OGGGGGGGGGGGGGGGGGGGGO..........","....OOGGGGGGGGGGGGGGGGGGGGGO..........","...OGGGGGGGGGGGGGGGGGGGGGGGO..........",".OOGGGGGGGGGGBBBBBBBBBBGGGGOOO........","OGGGGGGGGGGGBBBBBBBBBBBBGGGOTTO.......","GGGGGGGGGGGGBBBBBBBBBBBBGGGGTTO.......","GGGGGGGGGGGOGBBBBBBBBBBGOOGGGO........","OOOOOOOOOOOOGGGGGGGGGGGO..OGGO........","...........OGGGGGOGGGGGO...OO.........","...........OGGGGGOGGGGGO..............","............OGGGGGGGGGO...............","............OGGGGGGGGGO...............","............OGDDDGDDDDO...............",".............OGGGOGGGO................"]],"p":{"G":"#00897b","B":"#b2dfdb","L":"#004d40","Y":"#ffab40","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[["......................OOOOOOOO..........",".....................OLLLLGGGGOO........","....................OGGGGLLLLLLLOOO.....","...................OGGGGGGGGGGGLLLLO....","........OO.OOOOOOOOOGGGGGGGGGWKGOOO.....",".OOOOOOOYYOYYGYYGYYOYYGYYGGGGGGGOOOOOOO.","OGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTGO","GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO","OGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO",".OOGGGGGGGGGGGGGGGGGGGGGOOGGTTTTTTTTTTGO","...OGGGGGGGGGBBBBBBGGGGGO.OOOOOOOOOOOOO.","....OGGGGGGGBBBBBBBBGGGGO...............",".....OOGGGGBBBBBBBBBBGGGO...............",".......OOGGBBBBBBBBBBGGOO...............",".........OGGBBBBBBBBGGOGGO..............","..........OGGBBBBBBGGGOOOGO.............","..........OGGGGGGGGGGGO..O..............","..........OGGGGGOGGGGGO.................","..........OGGGGGOGGGGGO.................","..........OGGGGO.OGGGGO.................",".........OGGGGGO.OGGGGGO................",".........OGGGGGO.OGGGGGO................",".........OGDDDDO.OGDDDDO................","..........OGGGO...OGGGO................."],["......................OOOOOOOO..........",".....................OLLLLGGGGOO........","....................OGGGGLLLLLLLOOO.....","...................OGGGGGGGGGGGLLLLO....","........OO.OOOOOOOOOGGGGGGGGGWKGOOO.....",".OOOOOOOYYOYYGYYGYYOYYGYYGGGGGGGOOOOOOO.","OGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTGO","GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO","OGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO",".OOGGGGGGGGGGGGGGGGGGGGGOOGGTTTTTTTTTTGO","...OGGGGGGGGGBBBBBBGGGGGO.OOOOOOOOOOOOO.","....OGGGGGGGBBBBBBBBGGGGO...............",".....OOGGGGBBBBBBBBBBGGGO...............",".......OOGGBBBBBBBBBBGGOO...............",".........OGGBBBBBBBBGGOGGO..............","..........OGGBBBBBBGGO.OOGO.............","...........OGGGGGGGGGO...O..............","...........OGGGGGGGGGO..................","...........OGGGGGGGGGO..................","............OGGGGGGGO...................","............OGGGGGGGO...................","............OGGGGGGGO...................","............OGDGDDDDO...................",".............OGGGGGO...................."]],"p":{"G":"#4e342e","B":"#ffab91","L":"#260f0a","Y":"#ff3d00","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[[".........................OOOOO..........",".......................OOGGGGGO.........","........OOOOO.OOOOOOOOOGGGGGWKGOOOOOOOOO","OOOOOOOOGGYGYOYGYGYGYGYGGGGGGGGGGGGGGGGG","GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG","GGGGGGGGGGGGGGGGGGGGGGGGGOOOOOOTTTTTTTOO","OOGGGGGGGGGGGGGGGGGGGGGGGO.....OOOOOOO..","..OOGGGGGGGGGGGGGGGGGGGGGO..............","....OOGGGGGGGBBBBBBBBGGGGO....O.........","......OOGGGGBBBBBBBBBGGGGO...OTO........","........OOGGBBBBBBBBBGGGGGOOOTO.........","..........OGGBBBBBBBBGGGGGGGTO..........","...........OOGGGGGGGGGOOOOGTO...........","...........OGGGGOOOGGGGO..OO............","...........OGGGGO.OGGGGO................","...........OGGGGO.OGGGGO................","...........OGGGGO.OGGGGO................","...........OGGGGO.OGGGGO................","...........ODDDDO..ODDDDO...............","...........OGGGO...OGGGO................"],[".........................OOOOO..........",".......................OOGGGGGO.........","........OOOOO.OOOOOOOOOGGGGGWKGOOOOOOOOO","OOOOOOOOGGYGYOYGYGYGYGYGGGGGGGGGGGGGGGGG","GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG","GGGGGGGGGGGGGGGGGGGGGGGGGOOOOOOTTTTTTTOO","OOGGGGGGGGGGGGGGGGGGGGGGGO.....OOOOOOO..","..OOGGGGGGGGGGGGGGGGGGGGGO..............","....OOGGGGGGGBBBBBBBBGGGGO....O.........","......OOGGGGBBBBBBBBBGGGGO...OTO........","........OOGGBBBBBBBBBGGGGGOOOTO.........","..........OGGBBBBBBBBGGGGGGGTO..........","...........OOGGGGGGGGGOOOOGTO...........",".............OGGGGGGGO....OO............",".............OGGGGGGGO..................",".............OGGGGGGGO..................",".............OGGGGGGGO..................",".............OGGGGGGGO..................","..............ODDDDDDO..................","..............OGGGGGO..................."]],"p":{"G":"#37474f","B":"#cfd8dc","L":"#1c262b","Y":"#66bb6a","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}},{"f":[[".......................O..OO..O.........","......................OYOOYYOOYO........",".....................OYYYYYLYYYYO.......",".....................OYYYYYYYYYYO.......","......................OYYYYYYYYYO.......","......................OYYYYYYYYYO.......",".....O..O..O..O..O..OOGLLGGGGGGGO.......","....OYOOYOOYOOYOOYOOYGGGLLLLLWKGGO......","....OYOOYOOYOOYOOYOOYGGGGLLLGGGGGO......","OOOOOYOOYOOYOGGGGGGOYGGGGGGGGGGGGOOOOOO.","GGGGYYYYYYYGGGGGGGGGGGGGGGGGGTTTTTTTTTGO","OGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO",".OGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO","..OGGGGGGGGGGGGGGGGGGGGGOOOGGTTTTTTTTTGO","...OOGGGGGGGGBBBBBBGGGGGO..OOOOOOOOOOOO.",".....OGGGGGGBBBBBBBBGGGGO...............","......OGGGGBBBBBBBBBBGGGO...............",".......OOGGBBBBBBBBBBGGOO...............",".........OGGBBBBBBBBGGOGGO..............","..........OGGBBBBBBGGGOOGGOO............","..........OGGGGGGGGGGGO.OOGTO...........",".........OGGGGGGOGGGGGGO..OO............",".........OGGGGGGOGGGGGGO................",".........OGGGGGO.OGGGGGO................",".........OGDDDDO.OGDDDDO................",".........OGGGGGO.OGGGGGO................"],[".......................O..OO..O.........","......................OYOOYYOOYO........",".....................OYYYYYLYYYYO.......",".....................OYYYYYYYYYYO.......","......................OYYYYYYYYYO.......","......................OYYYYYYYYYO.......",".....O..O..O..O..O..OOGLLGGGGGGGO.......","....OYOOYOOYOOYOOYOOYGGGLLLLLWKGGO......","....OYOOYOOYOOYOOYOOYGGGGLLLGGGGGO......","OOOOOYOOYOOYOGGGGGGOYGGGGGGGGGGGGOOOOOO.","GGGGYYYYYYYGGGGGGGGGGGGGGGGGGTTTTTTTTTGO","OGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO",".OGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGO","..OGGGGGGGGGGGGGGGGGGGGGOOOGGTTTTTTTTTGO","...OOGGGGGGGGBBBBBBGGGGGO..OOOOOOOOOOOO.",".....OGGGGGGBBBBBBBBGGGGO...............","......OGGGGBBBBBBBBBBGGGO...............",".......OOGGBBBBBBBBBBGGOO...............",".........OGGBBBBBBBBGGOGGO..............","..........OGGBBBBBBGGO.OGGOO............","...........OGGGGGGGGGO..OOGTO...........","...........OGGGGGGGGGO....OO............","...........OGGGGGGGGGO..................","............OGGGGGGGO...................","............OGDGDDDDO...................","............OGGGGGGGO..................."]],"p":{"G":"#212121","B":"#ff8a80","L":"#000000","Y":"#ffd600","O":"#1a1a1a","T":"#ffffff","D":"#3b2a1a"}}];
function buildSprites(){
 SPR.boss=BOSS_ART.map(a=>{const pal={...BASE,...a.p};return a.f.map(r=>mkSpr(r,pal))});
 SPR.dino=DINO_PAL.map((p,i)=>{const pal={...BASE,...p},carn=i<3;return [mkSpr(carn?CARN_A:HERB_A,pal),mkSpr(carn?CARN_B:HERB_B,pal)]});
 const rp={...BASE,G:'#ff7a1a',B:'#ffd0a1',L:'#c2560c'};SPR.rival=[mkSpr(CARN_A,rp),mkSpr(CARN_B,rp)];
 const bp={...BASE,G:'#7a8b3a',B:'#d7e3a0',L:'#556b2f'};SPR.bigDino=[mkSpr(CARN_A,bp),mkSpr(CARN_B,bp)];
 SPR.bossBronto=[mkSpr(HERB_A,{...BASE,G:'#6d8fa8',B:'#c9dbe8',L:'#4d6b80'}),mkSpr(HERB_B,{...BASE,G:'#6d8fa8',B:'#c9dbe8',L:'#4d6b80'})];
 SPR.bossRex=[mkSpr(CARN_A,{...BASE,G:'#c62828',B:'#ffab91',L:'#8e1c1c'}),mkSpr(CARN_B,{...BASE,G:'#c62828',B:'#ffab91',L:'#8e1c1c'})];
 const pp={...BASE,P:'#8d6e63',Y:'#ffb300',D:'#5d4037'};SPR.ptero=[mkSpr(PTERO,pp),mkSpr(PTERO_B,pp)];
 SPR.person=PPL_PAL.map(p=>[mkSpr(PERSON,{...BASE,...p}),mkSpr(PERSON_B,{...BASE,...p})]);
 // baby raptors / compies (replace the old mushroom walkers); 4 colors, 2 walk frames, facing left
 SPR.little=BABY_PAL.map(c=>{const pal={...BASE,...c};return [mkSpr(BABY_A,pal),mkSpr(BABY_B,pal)]});
 SPR.ranger=mkSpr(RANGER,{...BASE,H:'#3e2723',S:'#d7a26b',Y:'#7a5230',W:'#c9a46b'});
 SPR.boulder=mkSpr(BOULDER,{K:'#3e2723',G:'#8d8d8d',W:'#cfcfcf',L:'#5e5e5e'});
 SPR.gem=mkSpr(GEM,{C:'#4dd0e1',W:'#e0ffff',B:'#00838f'});SPR.heart=mkSpr(HEART,{R:'#e53935'});SPR.pellet=mkSpr(PELLET,{Y:'#ffeb3b',W:'#ffffff'});
 SPR.chute=mkSpr(CHUTE,{R:'#e53935',W:'#ffffff',K:'#333333'});SPR.meteor=mkSpr(METEOR,{O:'#e65100',Y:'#ffca28',W:'#fff8e1'});
 SPR.star=mkSpr(STAR,{Y:'#ffeb3b'});SPR.flame=mkSpr(FLAME,{Y:'#ffeb3b',O:'#ff9800',R:'#e53935'});SPR.portal=mkSpr(PORTAL,{P:'#7b1fa2',M:'#ba68c8',K:'#311b92',W:'#e1bee7'})}
const FERN=["....G.....G..","..G.G...G.G..","...GGG.GGG...","G..GG.G.GG..G",".GG.GGGGG.GG.","..GGGGGGGGG..","....GGGGG....","......D......"];
const CYCAD=["G....GG....G",".GG..GG..GG.","..GGGGGGGG..","GGG.GGGG.GGG","...GGDDGG...",".....DD.....",".....DB.....",".....BD.....",".....DB.....",".....BD.....","....DDDD...."];
const SHROOM=["....RRRRRR....","..RRWRRRRWRR..",".RRRRRRWRRRRR.","RRWRRRRRRRRWRR","RRRRRRRRRRRRRR","....SSSSSS....",".....SSSS.....",".....SSSS.....",".....SSSS.....","....SSSSSS...."];
const HUT=["......BB......",".....BYYB.....","....BYYYYB....","...BYYYYYYB...","..BYYYYYYYYB..",".BYYYYYYYYYYB.","BBBBBBBBBBBBBB","..WWWWWWWWWW..","..WWWKKKWWWW..","..WWWKKKWWWW..","..WWWKKKWWWW.."];
const FIRE=["...Y....","..YOY.Y.",".YORY.YO","..ORROR.",".WDWDWD.","DWDWDWDW"];
const BONE=["WW....WW","WWWWWWWW","WW....WW"];
const CAVE=["...SSSSSS...","..SSKKKKSS..",".SSKKKKKKSS.","SSKKKKKKKKSS","SKKKKKKKKKKS","SKKKKKKKKKKS"];
function buildDeco(){SPR.fern=mkSpr(FERN,{G:'#2e9d3a',D:'#5d4037'});SPR.cycad=mkSpr(CYCAD,{G:'#3fae49',D:'#6d4c2e',B:'#8d6e48'});SPR.shroom=mkSpr(SHROOM,{R:'#d84343',W:'#ffffff',S:'#f3e5c8'});SPR.hut=mkSpr(HUT,{B:'#6d4c2e',Y:'#d9b26a',W:'#a1887f',K:'#3e2723'});SPR.fire=mkSpr(FIRE,{Y:'#ffeb3b',O:'#ff9800',R:'#e53935',W:'#8d6e63',D:'#5d4037'});SPR.bone=mkSpr(BONE,{W:'#f5f0e1'});SPR.cave=mkSpr(CAVE,{S:'#6d6d6d',K:'#111111'})}
const LIZ=["..........GG..",".GG.....GGWKG.","GGGGGGGGGGGGG.","...GGGGGGGG...","...G.G..G.G..."];
const DODO=["..BBB...",".BBWKY..",".BBBBYY.","BBBBBB..","BBBBBBB.",".BBBBB..","..Y.Y...",".YY.YY.."];
const MAMMOTH=["...BBBBBBB..","..BBBBBBBBB.",".BBBBBBBWKBB","BBBBBBBBBBBB","BBBBBBBBBTBT","BBBBBBBB.B.T",".BB.BB...B..",".BB.BB......"];
const BUG=["K......K",".K.GG.K.","..GGGG..","WGGGGGGW","WGGLGGGW",".GGGGGG.","K.G..G.K"];
function buildCritters(){SPR.liz=mkSpr(LIZ,{G:'#7cb342',W:'#fff',K:'#000'});SPR.dodo=mkSpr(DODO,{B:'#8d99ae',W:'#fff',K:'#000',Y:'#fbc02d'});SPR.mammoth=mkSpr(MAMMOTH,{B:'#8d5a3b',W:'#fff',K:'#000',T:'#fff8e1'});SPR.bug=mkSpr(BUG,{G:'#43a047',L:'#a5d6a7',W:'#e1f5fe',K:'#1b1b1b'})}
buildSprites();buildDeco();buildCritters();
function spr(c,x,y,s,flip){ctx.save();ctx.imageSmoothingEnabled=false;if(flip){ctx.translate(x+c.width*s,y);ctx.scale(-1,1);ctx.drawImage(c,0,0,c.width*s,c.height*s)}else ctx.drawImage(c,x,y,c.width*s,c.height*s);ctx.restore()}

// ===================== Wave 2 (WO-DC-WAVE2-A): assets-v2 atlases =====================
// Static inline descriptors (pixel rects measured from the delivered PNGs). No manifest JSON is fetched at runtime,
// so dist/ bundles that omit review manifests never 404. Images load async; until decoded (or if one fails) every
// lookup returns null and callers keep the v30 procedural drawing, so frame 1 never throws.
const W2_SKIN_SHEET={file:'assets-v2/skins/dc_skins_20_sheet.webp',w:2100,h:2224};
// 20 earned cosmetic-only full-body skins, tiers 1-5 (skins_v2_manifest.json order). rect = [x,y,w,h] of the dino art.
const W2_SKINS=[
 {i:1,id:'skin.moss',n:'Jungle Moss Camo',tier:1,rect:[76,217,317,183]},
 {i:2,id:'skin.mudsplash',n:'Swamp Mud Splash',tier:1,rect:[483,217,317,183]},
 {i:3,id:'skin.sandstone',n:'Sandstone Stripes',tier:1,rect:[890,217,317,183]},
 {i:4,id:'skin.snowy',n:'Snowy Puff',tier:1,rect:[1300,219,311,181]},
 {i:5,id:'skin.beach',n:'Sunny Beach Shell',tier:1,rect:[1704,217,317,183]},
 {i:6,id:'skin.magma',n:'Volcanic Magma Rex',tier:2,rect:[76,627,317,183]},
 {i:7,id:'skin.glacial',n:'Glacial Crystal Spikes',tier:2,rect:[484,628,316,182]},
 {i:8,id:'skin.amber',n:'Amber Fossil Glow',tier:2,rect:[890,627,317,183]},
 {i:9,id:'skin.canopy',n:'Canopy Bloom',tier:2,rect:[1297,627,317,183]},
 {i:10,id:'skin.tidepool',n:'Tidepool Sparkle',tier:2,rect:[1704,627,317,183]},
 {i:11,id:'skin.raptor',n:'Rainbow Feathered Raptor',tier:3,rect:[273,1036,324,184]},
 {i:12,id:'skin.boneplate',n:'Apex Bone-Plate',tier:3,rect:[687,1037,317,183]},
 {i:13,id:'skin.silly',n:'Silly Spots',tier:3,rect:[1094,1037,317,183]},
 {i:14,id:'skin.night',n:'Starry Night Hide',tier:3,rect:[1501,1037,317,183]},
 {i:15,id:'skin.meteor',n:'Meteor-Scarred Titan',tier:4,rect:[280,1447,317,183]},
 {i:16,id:'skin.lavaking',n:'Lava Flow King',tier:4,rect:[687,1447,317,183]},
 {i:17,id:'skin.hardhide',n:'Hard-Mode Iron Hide',tier:4,rect:[1094,1447,317,183]},
 {i:18,id:'skin.champion',n:'Champion Gold Rex',tier:4,rect:[1501,1447,317,183]},
 {i:19,id:'skin.fossilking',n:'Ancient Fossil King',tier:5,rect:[613,1857,317,183]},
 {i:20,id:'skin.comet',n:'Comet Tail Legend',tier:5,rect:[1169,1857,317,183]}
];
// 6 starters = the 6 v30 playable dinos (their own default full-body look, drawn procedurally as in v30)
const W2_STARTERS=[{i:0,id:'starter.rexy',n:'Rexy'},{i:1,id:'starter.blue',n:'Blue'},{i:2,id:'starter.rosie',n:'Rosie'},{i:3,id:'starter.bronto',n:'Bronto'},{i:4,id:'starter.sunny',n:'Sunny'},{i:5,id:'starter.purps',n:'Purps'}];
const W2_HUMAN_SHEET={file:'assets-v2/chars/silly_human_prehistoric_sheet.webp',w:1400,h:800};
// strictly prehistoric cave people: row 1 regular cast (A-D), row 2 hidden Silly Cave-Person subtle tells T1-T4
const W2_HUMANS={regular:[[119,103,113,273],[469,105,113,271],[820,98,110,278],[1170,118,110,258]],silly:[[103,465,144,279],[449,473,151,271],[800,505,149,214],[1176,465,98,279]]};
const W2_BOSS_SHEET={file:'assets-v2/chars/dino_boss_multiframe_sheet.webp',w:1400,h:900};
const W2_BOSS={run:[[43,70,274,168],[396,73,269,165],[744,74,272,164],[1106,63,249,175]],react:[[104,290,274,253],[568,376,263,166],[1047,328,225,214]],boss:[[97,646,164,209],[429,686,202,169],[769,698,221,157],[1108,631,243,224]]};
const W2_ICON_SHEET={file:'assets-v2/ui/dc_ui_icons_atlas.webp',w:1152,h:640};
const W2_ICONS={heart:[41,48,111,104],egg:[247,37,82,110],star:[423,31,114,110],pause:[635,39,74,102],herbivore:[806,33,116,114],carnivore:[994,29,124,123],
 lock:[48,232,96,117],speed:[243,234,90,116],belly:[435,234,90,116],flame:[627,234,90,116],meteor:[819,234,90,116],tar:[1011,234,90,116],
 magnet:[147,434,90,116],tornado:[339,434,90,116],glide:[531,434,90,116],stink:[723,434,90,116],miniherd:[915,434,90,116]};
const W2={ready:{skins:false,humans:false,boss:false,icons:false},failed:{},img:{},skinC:{},humanC:{},bossC:{},iconC:{}};
function w2Canvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
function w2Load(key,file,done){try{const im=new Image();im.decoding='async';W2.img[key]=im;
 im.onload=()=>{try{done(im);W2.ready[key]=true}catch(e){W2.failed[key]=1}};
 im.onerror=()=>{W2.failed[key]=1};im.src=file}catch(e){W2.failed[key]=1}}
// trim a canvas to its opaque bounds
function w2Trim(c){const x=c.getContext('2d',{willReadFrequently:true}),d=x.getImageData(0,0,c.width,c.height),p=d.data;let x0=c.width,y0=c.height,x1=-1,y1=-1;
 for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){if(p[(j*c.width+i)*4+3]>24){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}}
 if(x1<0)return c;const o=w2Canvas(x1-x0+1,y1-y0+1);o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);return o}
function w2Cut(im,r){const c=w2Canvas(r[2],r[3]);c.getContext('2d').drawImage(im,r[0],r[1],r[2],r[3],0,0,r[2],r[3]);return w2Trim(c)}
// skin cards sit on an opaque slate panel: key the panel colour out with a soft edge (border median = local panel colour)
function w2KeySkin(im,r){const W=r[2],H=r[3],c=w2Canvas(W,H),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,r[0],r[1],W,H,0,0,W,H);
 const d=x.getImageData(0,0,W,H),p=d.data,bs=[[],[],[]];
 for(let i=0;i<W;i++)for(const j of [0,H-1]){const k=(j*W+i)*4;bs[0].push(p[k]);bs[1].push(p[k+1]);bs[2].push(p[k+2])}
 for(let j=0;j<H;j++)for(const i of [0,W-1]){const k=(j*W+i)*4;bs[0].push(p[k]);bs[1].push(p[k+1]);bs[2].push(p[k+2])}
 const med=a=>{a.sort((u,v)=>u-v);return a[a.length>>1]},B=[med(bs[0]),med(bs[1]),med(bs[2])];
 for(let k=0;k<p.length;k+=4){const dist=Math.abs(p[k]-B[0])+Math.abs(p[k+1]-B[1])+Math.abs(p[k+2]-B[2]);p[k+3]=dist<=20?0:dist>=56?255:Math.round((dist-20)/36*255)}
 x.putImageData(d,0,0);return w2Trim(c)}
// subtle light actor rim outline (CEO lock: readable against Desert Badlands / Ice Age / Beach)
function w2Rim(src,col,px){const pad=px+1,c=w2Canvas(src.width+pad*2,src.height+pad*2),x=c.getContext('2d');
 const m=w2Canvas(src.width,src.height),mx=m.getContext('2d');mx.drawImage(src,0,0);mx.globalCompositeOperation='source-in';mx.fillStyle=col;mx.fillRect(0,0,m.width,m.height);
 x.globalAlpha=.8;for(let a=0;a<12;a++){const t=a/12*Math.PI*2;x.drawImage(m,pad+Math.cos(t)*px,pad+Math.sin(t)*px)}x.globalAlpha=1;x.drawImage(src,pad,pad);return c}
// fit art into a canvas with the ORIGINAL sprite pixel size so game.js math that reads sprite size is unchanged
function w2Fit(src,w,h,bob){const c=w2Canvas(w,h),x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
 const s=Math.min(w/src.width,h/src.height),dw=src.width*s,dh=src.height*s;x.drawImage(src,(w-dw)/2,h-dh-(bob?Math.min(1,h*.05):0),dw,dh);return c}
w2Load('skins',W2_SKIN_SHEET.file,im=>{for(const s of W2_SKINS)W2.skinC[s.id]=w2Rim(w2KeySkin(im,s.rect),'#fff6dc',3)});
w2Load('humans',W2_HUMAN_SHEET.file,im=>{W2.humanC.regular=W2_HUMANS.regular.map(r=>w2Cut(im,r));W2.humanC.silly=W2_HUMANS.silly.map(r=>w2Cut(im,r));
 if(SPR.person)SPR.person.forEach((pair,v)=>{if(!pair||!pair[0]||pair[0].__v33Bound)return;const base=W2.humanC.regular[v%4];if(base){w2AttachArt(pair[0],base,0.5,1,1.15,0);w2AttachArt(pair[1],base,0.5,1,1.15,1)}})});
w2Load('boss',W2_BOSS_SHEET.file,im=>{for(const k in W2_BOSS)W2.bossC[k]=W2_BOSS[k].map(r=>w2Cut(im,r));w2BindBossSprites()});
w2Load('icons',W2_ICON_SHEET.file,im=>{for(const k in W2_ICONS)W2.iconC[k]=w2Cut(im,W2_ICONS[k])});
SPR.w2=W2;
SPR.w2Skin=id=>W2.skinC[id]||null;
SPR.w2Icon=id=>W2.iconC[id]||null;
SPR.w2Skins=()=>W2_STARTERS.map(s=>({id:s.id,n:s.n,tier:0,starter:true})).concat(W2_SKINS.map(s=>({id:s.id,n:s.n,tier:s.tier,starter:false})));
SPR.w2BossFrame=b=>{const F=W2.bossC;if(!F.boss||!b)return null;
 if(b.vuln||b.gone)return F.boss[3];
 if(b.tele)return F.boss[1];
 if(b.roar&&F.react)return F.react[0];
 if(b.mode==='charge'||b.mode==='dive')return F.boss[2];
 return F.boss[0]};
SPR.w2SillyFrame=()=>{const F=W2.humanC.silly;if(!F||!F.length)return null;const t=(typeof G!=='undefined'&&G.el)||0;return F[(t*2.2|0)%F.length]};
// Wave 2 / v33-no8bit: attach high-res art WITHOUT mutating c.width / c.height so game.js positioning math stays 100% exact
function w2AttachArt(stub,art,ax,ay,scale,bob,v33Tag){if(!stub||!art)return;stub.__w2Art=art;stub.__w2Ax=ax==null?0.5:ax;stub.__w2Ay=ay==null?1:ay;stub.__w2Scale=scale||1;stub.__w2Bob=bob||0;if(v33Tag)stub.__v33Bound=true}
if(Array.isArray(SPR.boss))SPR.boss.forEach((pair,idx)=>{if(pair&&pair[0])pair[0].__w2BossIdx=idx;if(pair&&pair[1])pair[1].__w2BossIdx=idx});
if(Array.isArray(SPR.dino))SPR.dino.forEach((pair,idx)=>{if(pair&&pair[0])pair[0].__w2DinoIdx=idx;if(pair&&pair[1])pair[1].__w2DinoIdx=idx});
function w2BindBossSprites(){if(!Array.isArray(SPR.boss))return;
 SPR.boss.forEach((pair,idx)=>{if(!pair||!pair[0])return;pair[0].__w2BossIdx=idx;if(pair[1])pair[1].__w2BossIdx=idx;
  const fam=W2_BOSS_FAMILY_BY_NUM[idx+1]||'F1';
  const spec=SPR.w2BossSpeciesFramesFor?SPR.w2BossSpeciesFramesFor(idx+1):null;
  const frames=spec||(SPR.w2BossFamilyFrames?SPR.w2BossFamilyFrames(fam):(W2.bossFamC&&W2.bossFamC[fam])||null);
  if(!frames||!frames.length){delete pair[0].__w2Art;if(pair[1])delete pair[1].__w2Art;return}
  w2AttachArt(pair[0],frames[0],0.5,1,1.22,0,true);
  if(pair[1])w2AttachArt(pair[1],frames[2]||frames[1]||frames[0],0.5,1,1.22,1,true)})}
const w2sprV30=spr;
spr=function(c,x,y,s,flip){
 if(!c)return;
 // HUD LIVES mini dino icon (game.js:912 calls spr(SPR.dino[pick][0], lx+46+i*20-12, hy+31, 1.5, false) inside 18x18 clip)
 if(c.__w2DinoIdx!=null&&s===1.5&&typeof V33E!=='undefined'&&V33E.ready&&V33E.spr.hud_life_dino){
  const hi=V33E.spr.hud_life_dino,box=18,sc=Math.min(box/hi.width,box/hi.height),dw=hi.width*sc,dh=hi.height*sc;
  ctx.save();try{ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   ctx.drawImage(hi,x+12+(box-dw)/2,y-1+(box-dh)/2,dw,dh)}finally{ctx.restore()}return}
 // Boss live frame (t3012u fix: c.width/c.height stay at 1x logical size so game.js:832 x/y are grounded on the arena floor)
 if(c.__w2BossIdx!=null){
  const liveB=(typeof G!=='undefined'&&G.boss&&G.boss.T&&G.boss.T.i===c.__w2BossIdx)?G.boss:null;
  const f=(liveB&&SPR.w2BossFrame?SPR.w2BossFrame(liveB):null)||c.__w2Art;
  if(f&&f.width>0&&f.height>0){
   const lw=c.width*s,lh=c.height*s,cx=x+lw/2,by=y+lh;
   const th=Math.max(lh*1.24,liveB?Math.max(liveB.h*1.18,108):lh*1.2);
   const tw=th*(f.width/Math.max(1,f.height));
   ctx.save();try{ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.translate(cx,by+2);if(flip)ctx.scale(-1,1);
    ctx.drawImage(f,-tw/2,-th,tw,th)}finally{ctx.restore()}return}}
 // High-res Wave-2 / v33-no8bit entity art anchored to the exact v30 logical footprint
 if(c.__w2Art&&c.__w2Art.width>0&&c.__w2Art.height>0){
  const art=c.__w2Art,lw=(c.__w2lw||c.width)*s,lh=(c.__w2lh||c.height)*s;
  const ax=c.__w2Ax==null?0.5:c.__w2Ax,ay=c.__w2Ay==null?1:c.__w2Ay,scMul=c.__w2Scale||1;
  const fit=Math.min(lw/art.width,lh/art.height)*scMul;
  const dw=art.width*fit,dh=art.height*fit,bobOff=c.__w2Bob?-Math.min(2,dh*0.04):0;
  const anchorX=x+lw*ax,anchorY=y+lh*ay+bobOff;
  ctx.save();try{ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   ctx.translate(anchorX,anchorY);if(flip)ctx.scale(-1,1);
   ctx.drawImage(art,-dw*ax,-dh*ay,dw,dh)}finally{ctx.restore()}return}
 if(c.__w2lw){const w=c.__w2lw*s,h=c.__w2lh*s;ctx.save();try{ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  if(flip){ctx.translate(x+w,y);ctx.scale(-1,1);ctx.drawImage(c,0,0,w,h)}else ctx.drawImage(c,x,y,w,h)}finally{ctx.restore()}return}
 return w2sprV30(c,x,y,s,flip)};

// ---------- WO-DC-WAVE2-PARACHUTE-AND-BOSS-VIS (t2888u/t2889u): 8 Distinct Boss Families Atlas ----------
const W2_BOSS_FAM_SHEET = { file: "assets-v2/chars/dino_boss_families_sheet.webp", w: 1400, h: 1800, cols: 4, rows: 6 };
const W2_BOSS_FAM_ROWS = ["F3", "F4", "F5", "F6", "F7", "F8"];
// Canonical 20-boss family map (specs/dc-boss-variety.md Part 1, reconciled by Aphrodite)
const W2_BOSS_FAMILY_BY_NUM = {
  1: "F3", 2: "F4", 3: "F1", 4: "F2", 5: "F5",
  6: "F5", 7: "F6", 8: "F7", 9: "F1", 10: "F2",
  11: "F1", 12: "F7", 13: "F2", 14: "F6", 15: "F4",
  16: "F5", 17: "F3", 18: "F1", 19: "F6", 20: "F8"
};
W2.ready.bossFam = false;
W2.bossFamC = {};

w2Load("bossFam", W2_BOSS_FAM_SHEET.file, (im) => {
  const cw = Math.floor(W2_BOSS_FAM_SHEET.w / W2_BOSS_FAM_SHEET.cols);
  const ch = Math.floor(W2_BOSS_FAM_SHEET.h / W2_BOSS_FAM_SHEET.rows);
  for (let r = 0; r < W2_BOSS_FAM_ROWS.length; r++) {
    const fam = W2_BOSS_FAM_ROWS[r];
    const frames = [];
    for (let c = 0; c < W2_BOSS_FAM_SHEET.cols; c++) {
      frames.push(w2Rim(w2Cut(im, [c * cw, r * ch, cw, ch]), "#fff6dc", 2));
    }
    W2.bossFamC[fam] = frames;
  }
  w2BindBossSprites();
});

SPR.w2BossFamily = (b) => {
  if (typeof b === "number" && Number.isFinite(b)) return W2_BOSS_FAMILY_BY_NUM[b + 1] || "F1";
  if (!b) return "F1";
  if (typeof b === "string" && /^F[1-8]$/.test(b)) return b;
  const direct = b.family || (b.T && b.T.family);
  if (typeof direct === "string" && /^F[1-8]$/.test(direct)) return direct;
  const num = Number(b.n || (b.T && b.T.n) || ((b.T && Number.isFinite(b.T.i)) ? b.T.i + 1 : 0));
  return W2_BOSS_FAMILY_BY_NUM[num] || "F1";
};

SPR.w2BossFamilyFrames = (fam) => {
  if (W2.bossFamC && W2.bossFamC[fam] && W2.bossFamC[fam].length) return W2.bossFamC[fam];
  if (fam === "F1" && W2.bossC && W2.bossC.run && W2.bossC.run.length) return W2.bossC.run;
  if (fam === "F2" && W2.bossC && W2.bossC.boss && W2.bossC.boss.length) return W2.bossC.boss;
  /* F3-F8 resolve only to their own family row; if it is missing, return null so the boss keeps its own legacy sprite instead of the Triceratops frames */
  return null;
};

const w2BossFramePrev = SPR.w2BossFrame;
SPR.w2BossFrame = (b) => {
  if (!b) return null;
  const fam = SPR.w2BossFamily(b);
  const spec = SPR.w2BossSpeciesFrames ? SPR.w2BossSpeciesFrames(b) : null;
  const frames = spec || SPR.w2BossFamilyFrames(fam);
  if (frames && frames.length) {
    const enraged = Boolean(b.enraged || (b.phase >= 2) || (b.stage >= 3) || (b.hp > 0 && b.max > 0 && b.hp / b.max <= 0.5));
    if (b.vuln || b.gone || enraged) return frames[3] || frames[0];
    if (b.tele || b.roar) return frames[1] || frames[0];
    if (b.mode === "charge" || b.mode === "dive" || b.mode === "lunge" || b.mode === "spit" || b.mode === "slam") return frames[2] || frames[0];
    return frames[0];
  }
  if (fam !== "F2") return null;
  return typeof w2BossFramePrev === "function" ? w2BossFramePrev(b) : null;
};

// ---------- WO-DC-BOSS-SPECIES-WIRE: species sheet for 11 bosses, looked up by boss number BEFORE the family lookup ----------
// 11 rows x 4 cells of 350x300 (col 0 idle, 1 telegraph, 2 strike, 3 enrage/stagger), baseline y=279, facing left like the family atlas.
// Families still drive all behaviour; this only picks the picture. If the sheet fails or a cell is empty, that boss keeps its family art.
const W2_BOSS_SPECIES_SHEET = { file: "assets-v2/chars/dino_boss_species_sheet.webp", w: 1400, h: 3300, cellW: 350, cellH: 300, cols: 4 };
const W2_BOSS_SPECIES_ROW = { 6: 0, 8: 1, 9: 2, 10: 3, 11: 4, 13: 5, 14: 6, 16: 7, 17: 8, 18: 9, 19: 10 };
W2.ready.bossSpecies = false;
W2.bossSpeciesC = {};
function w2BossSpeciesCell(im, r, c) {
  const cw = W2_BOSS_SPECIES_SHEET.cellW, ch = W2_BOSS_SPECIES_SHEET.cellH;
  const raw = w2Canvas(cw, ch), rx = raw.getContext("2d", { willReadFrequently: true });
  rx.drawImage(im, c * cw, r * ch, cw, ch, 0, 0, cw, ch);
  const d = rx.getImageData(0, 0, cw, ch).data;
  let x0 = cw, y0 = ch, x1 = -1, y1 = -1;
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) if (d[(j * cw + i) * 4 + 3] > 24) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  if (x1 < 0) return null;
  const t = w2Canvas(x1 - x0 + 1, y1 - y0 + 1);
  t.getContext("2d").drawImage(raw, x0, y0, t.width, t.height, 0, 0, t.width, t.height);
  return w2Rim(t, "#fff6dc", 2);
}
w2Load("bossSpecies", W2_BOSS_SPECIES_SHEET.file, (im) => {
  if (im.naturalWidth !== W2_BOSS_SPECIES_SHEET.w || im.naturalHeight !== W2_BOSS_SPECIES_SHEET.h) { W2.failed.bossSpecies = 1; return; }
  for (const k in W2_BOSS_SPECIES_ROW) {
    const r = W2_BOSS_SPECIES_ROW[k], frames = [];
    for (let c = 0; c < W2_BOSS_SPECIES_SHEET.cols; c++) { const f = w2BossSpeciesCell(im, r, c); if (!f) { frames.length = 0; break; } frames.push(f); }
    if (frames.length === 4) W2.bossSpeciesC[k] = frames;
  }
  w2BindBossSprites();
});
function w2BossNumOf(b) {
  if (typeof b === "number" && Number.isFinite(b)) return (b | 0) + 1;
  if (!b || typeof b !== "object") return 0;
  return Number(b.n || (b.T && b.T.n) || ((b.T && Number.isFinite(b.T.i)) ? b.T.i + 1 : 0)) || 0;
}
SPR.w2BossSpeciesFramesFor = (num) => {
  const f = W2.bossSpeciesC && W2.bossSpeciesC[num];
  return f && f.length === 4 ? f : null;
};
SPR.w2BossSpeciesFrames = (b) => SPR.w2BossSpeciesFramesFor(w2BossNumOf(b));

// ---------- WO-DC-WAVE2-POLISH-B: painted starter dinos, little enemy dinos, world props & gold-star coin ----------
// Loads assets-v2/chars/dino_starters_and_props_sheet.webp and reads assets-v2/chars/starters_props_manifest.json
// (content_box + anchors). The inline table below is the same manifest data, used only if the JSON cannot be read,
// so the painted art still appears offline. Until decoded (or if the sheet fails) the older sprites stay as fallback.
const PB_SHEET='assets-v2/chars/dino_starters_and_props_sheet.webp',PB_MANIFEST='assets-v2/chars/starters_props_manifest.json';
const PB_FALLBACK={
 rexy:{cb:[92,96,443,312],ax:.5,ay:1,cat:'starter_dino'},blue:{cb:[683,97,469,311],ax:.5,ay:1,cat:'starter_dino'},
 rosie:{cb:[1278,96,488,312],ax:.5,ay:1,cat:'starter_dino'},bronto:{cb:[1938,76,376,332],ax:.5,ay:1,cat:'starter_dino'},
 sunny:{cb:[79,532,470,300],ax:.5,ay:1,cat:'starter_dino'},purps:{cb:[665,531,506,301],ax:.5,ay:1,cat:'starter_dino'},
 little_dino_1:{cb:[1301,611,442,221],ax:.5,ay:1,cat:'little_dino'},little_dino_2:{cb:[1857,590,538,242],ax:.5,ay:1,cat:'little_dino'},
 bush_fern:{cb:[158,994,312,262],ax:.5,ay:1,cat:'world_prop'},mushroom_giant:{cb:[779,976,277,280],ax:.5,ay:1,cat:'world_prop'},
 tree_cycad:{cb:[1377,934,290,322],ax:.5,ay:1,cat:'world_prop'},block_stone:{cb:[1998,995,256,261],ax:.5,ay:1,cat:'world_prop'},
 block_mystery:{cb:[190,1420,248,260],ax:.5,ay:1,cat:'world_prop'},star_coin:{cb:[799,1383,237,226],ax:.5,ay:.5,cat:'pickup'}};
const PB_STARTERS=['rexy','blue','rosie','bronto','sunny','purps'];
const PB={ready:false,manifest:false,manifestSource:'inline',defs:PB_FALLBACK,spr:{},img:null,failed:false,sheet:PB_SHEET};
function pbFromManifest(m){try{const out={};let n=0;for(const k in PB_FALLBACK){const s=m&&m.sprites&&m.sprites[k];if(!s)return null;
  const cb=s.content_box||{x:s.x,y:s.y,w:s.w,h:s.h};if(![cb.x,cb.y,cb.w,cb.h].every(Number.isFinite)||cb.w<2||cb.h<2)return null;
  out[k]={cb:[cb.x,cb.y,cb.w,cb.h],ax:Number.isFinite(s.anchor_x)?s.anchor_x:.5,ay:Number.isFinite(s.anchor_y)?s.anchor_y:1,cat:s.category||PB_FALLBACK[k].cat};n++}
 return n===14?out:null}catch(e){return null}}
function pbCut(im,d){const c=w2Canvas(d.cb[2],d.cb[3]),x=c.getContext('2d');x.drawImage(im,d.cb[0],d.cb[1],d.cb[2],d.cb[3],0,0,d.cb[2],d.cb[3]);c.__pbAx=d.ax;c.__pbAy=d.ay;return c}
function pbBuild(im){const spr={};for(const k in PB.defs)spr[k]=pbCut(im,PB.defs[k]);PB.spr=spr;PB.ready=true;
 if(Array.isArray(SPR.little))SPR.little.forEach((pair,idx)=>{const art=spr[(idx%2)?'little_dino_2':'little_dino_1'];if(pair&&art){w2AttachArt(pair[0],art,0.5,1,1.3,0,true);if(pair[1])w2AttachArt(pair[1],art,0.5,1,1.3,1,true)}});
 if(Array.isArray(SPR.dino))SPR.dino.forEach((pair,idx)=>{const art=spr[PB_STARTERS[idx%6]];if(pair&&art){w2AttachArt(pair[0],art,0.5,1,1.25,0,true);if(pair[1])w2AttachArt(pair[1],art,0.5,1,1.25,1,true)}});
 try{if(typeof renderPick==='function'&&document.getElementById('dinos'))renderPick()}catch(e){}}
function pbStart(){let mf=null;try{mf=fetch(PB_MANIFEST).then(r=>{if(!r.ok)throw new Error('manifest '+r.status);return r.json()}).then(m=>{const d=pbFromManifest(m);if(d){PB.defs=d;PB.manifest=true;PB.manifestSource='json'}}).catch(()=>{})}catch(e){mf=null}
 w2Load('startersProps',PB_SHEET,im=>{PB.img=im;if(mf)mf.then(()=>pbBuild(im));else pbBuild(im)})}
// Draw sprite `name` with its manifest anchor at (ax,ay). h = drawn height; width keeps the art's own aspect (never stretched).
// flip mirrors horizontally around the anchor (art faces right). sq=[sx,sy] subtle squash/stretch. alpha optional.
SPR.pbReady=()=>PB.ready;
SPR.pb=name=>PB.ready?(PB.spr[name]||null):null;
SPR.pbInfo=()=>({ready:PB.ready,manifest:PB.manifest,manifestSource:PB.manifestSource,keys:Object.keys(PB.spr)});
SPR.pbStarter=(i)=>PB.ready?(PB.spr[PB_STARTERS[((i%6)+6)%6]]||null):null;
SPR.pbDraw=function(name,ax,ay,h,flip,sq,alpha){const c=typeof name==='string'?SPR.pb(name):name;if(!c)return false;const w=h*c.width/c.height;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';if(alpha!=null)ctx.globalAlpha*=alpha;ctx.translate(ax,ay);
 if(flip)ctx.scale(-1,1);if(sq)ctx.scale(sq[0],sq[1]);ctx.drawImage(c,-w*(c.__pbAx==null?.5:c.__pbAx),-h*(c.__pbAy==null?1:c.__pbAy),w,h);ctx.restore();return true};
// Painted picker thumbnail (data URL) for the starter select screen
SPR.pbThumb=function(i){const c=SPR.pbStarter(i);if(!c)return null;const o=w2Canvas(80,80),x=o.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
 const s=Math.min(76/c.width,76/c.height),w=c.width*s,h=c.height*s;x.drawImage(c,(80-w)/2,78-h,w,h);return o.toDataURL()};
pbStart();

// ---------- WO-DC-3PROPS-WIRE: painted spear hunter, lashed-log wood platform & thatched hut ----------
// Loads assets-v2/chars/dino_extra_props_sheet.webp and reads assets-v2/chars/extra_props_manifest.json
// (content_box + anchors), same pattern as the POLISH-B starters & props loader above. The inline table is the same
// manifest data, used only if the JSON cannot be read, so the painted art still appears offline.
// Until decoded (or if the sheet fails) the older 8-bit sprites stay as the fallback.
const XP_SHEET='assets-v2/chars/dino_extra_props_sheet.webp',XP_MANIFEST='assets-v2/chars/extra_props_manifest.json';
const XP_FALLBACK={
 spear_hunter:{cb:[40,48,300,332],ax:.5,ay:1,face:'right'},
 wood_platform:{cb:[404,44,652,98],ax:.5,ay:0,face:'none'},
 thatched_hut:{cb:[1120,48,384,332],ax:.5,ay:1,face:'none'}};
const XP={ready:false,manifest:false,manifestSource:'inline',defs:XP_FALLBACK,spr:{},img:null,sheet:XP_SHEET};
function xpFromManifest(m){try{const out={};let n=0;for(const k in XP_FALLBACK){const s=m&&m.sprites&&m.sprites[k];if(!s)return null;
  const cb=s.content_box||{x:s.x,y:s.y,w:s.w,h:s.h};if(![cb.x,cb.y,cb.w,cb.h].every(Number.isFinite)||cb.w<2||cb.h<2)return null;
  out[k]={cb:[cb.x,cb.y,cb.w,cb.h],ax:Number.isFinite(s.anchor_x)?s.anchor_x:.5,ay:Number.isFinite(s.anchor_y)?s.anchor_y:XP_FALLBACK[k].ay,face:s.facing||XP_FALLBACK[k].face};n++}
 return n===3?out:null}catch(e){return null}}
function xpBuild(im){const spr={};for(const k in XP.defs){const d=XP.defs[k],c=w2Canvas(d.cb[2],d.cb[3]),x=c.getContext('2d');
  x.drawImage(im,d.cb[0],d.cb[1],d.cb[2],d.cb[3],0,0,d.cb[2],d.cb[3]);c.__xpAx=d.ax;c.__xpAy=d.ay;spr[k]=c}
 XP.spr=spr;XP.ready=true}
function xpStart(){let mf=null;try{mf=fetch(XP_MANIFEST).then(r=>{if(!r.ok)throw new Error('manifest '+r.status);return r.json()}).then(m=>{const d=xpFromManifest(m);if(d){XP.defs=d;XP.manifest=true;XP.manifestSource='json'}}).catch(()=>{})}catch(e){mf=null}
 w2Load('extraProps',XP_SHEET,im=>{XP.img=im;if(mf)mf.then(()=>xpBuild(im));else xpBuild(im)})}
SPR.xpReady=()=>XP.ready;
SPR.xp=name=>XP.ready?(XP.spr[name]||null):null;
SPR.xpInfo=()=>({ready:XP.ready,manifest:XP.manifest,manifestSource:XP.manifestSource,keys:Object.keys(XP.spr),defs:XP.defs});
// Draw spear_hunter / thatched_hut with the manifest anchor at (ax,ay); h = drawn height, width keeps aspect.
// flip mirrors around the anchor (spear_hunter art faces right, so flip when the ranger walks left).
SPR.xpDraw=function(name,ax,ay,h,flip,alpha){const c=SPR.xp(name);if(!c)return false;const w=h*c.width/c.height;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';if(alpha!=null)ctx.globalAlpha*=alpha;ctx.translate(ax,ay);
 if(flip)ctx.scale(-1,1);ctx.drawImage(c,-w*(c.__xpAx==null?.5:c.__xpAx),-h*(c.__xpAy==null?1:c.__xpAy),w,h);ctx.restore();return true};
// wood_platform: 3-slice. Left end + left rope lashing and right end + right rope lashing are drawn at their natural
// aspect (never stretched); only the plain log stretch between them is stretched to fill the platform width, so the
// lashings stay crisp on every platform width. The manifest anchor is top-center (0.5, 0.0) = the top walking surface,
// so (cx, top) is the centre of the platform's top edge.
const XP_PLAT_SLICE={left:112,right:540}; // content-box x of the cuts, just outside the two end lashings
SPR.xpPlatform=function(cx,top,w,h){const c=SPR.xp('wood_platform');if(!c||!(w>0)||!(h>0))return false;const W=c.width,H=c.height,s=h/H;
 const lw=Math.min(XP_PLAT_SLICE.left,W),rw=Math.min(W-XP_PLAT_SLICE.right,W-lw),dl=lw*s,dr=rw*s;
 const x0=cx-w*(c.__xpAx==null?.5:c.__xpAx),y0=top-h*(c.__xpAy==null?0:c.__xpAy);
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 if(dl+dr>=w){ // very narrow ledge: scale the whole log down to fit, no middle
  ctx.drawImage(c,x0,y0,w,h);
 }else{
  ctx.drawImage(c,0,0,lw,H,x0,y0,dl,h);
  ctx.drawImage(c,lw,0,W-lw-rw,H,x0+dl,y0,w-dl-dr,h);
  ctx.drawImage(c,W-rw,0,rw,H,x0+w-dr,y0,dr,h);
 }
 ctx.restore();return true};
xpStart();

// ---------- WO-DC-V33-WIRE-NO8BIT-AND-BOSS-FIX: 28-entity v33-no8bit atlas + 42-frame player-anim atlas ----------
const V33E_SHEET='assets-v2/v33-no8bit/entities/dc_v33_entities_sheet.webp',V33E_MANIFEST='assets-v2/v33-no8bit/entities/dc_v33_entities_manifest.json';
const V33E_FALLBACK={"rival_trex_0":{"cb":[16,51,280,179],"ax":0.5,"ay":1},"rival_trex_1":{"cb":[328,59,280,171],"ax":0.5,"ay":1},"big_dino":{"cb":[640,16,280,214],"ax":0.5,"ay":1},"critter_dodo":{"cb":[952,49,200,181],"ax":0.5,"ay":1},"critter_lizard":{"cb":[1184,109,200,121],"ax":0.5,"ay":1},"critter_mammoth":{"cb":[1416,80,220,150],"ax":0.5,"ay":1},"critter_bug":{"cb":[1668,113,190,117],"ax":0.5,"ay":1},"pet_babydino":{"cb":[16,267,157,170],"ax":0.5,"ay":1},"pet_chick":{"cb":[205,267,137,170],"ax":0.5,"ay":1},"pet_bug":{"cb":[374,274,170,163],"ax":0.5,"ay":1},"pet_bunny":{"cb":[576,262,148,175],"ax":0.5,"ay":1},"pickup_bone":{"cb":[756,282,129,155],"ax":0.5,"ay":0.5},"pickup_gem":{"cb":[917,282,106,155],"ax":0.5,"ay":0.5},"pickup_heart":{"cb":[1055,290,155,147],"ax":0.5,"ay":0.5},"pickup_star_sparkle":{"cb":[1242,285,155,152],"ax":0.5,"ay":0.5},"pickup_pellet":{"cb":[1429,287,139,150],"ax":0.5,"ay":0.5},"hud_life_dino":{"cb":[1600,294,155,143],"ax":0.5,"ay":0.5},"belly_power_badge":{"cb":[1787,277,143,160],"ax":0.5,"ay":0.5},"hazard_boulder":{"cb":[16,507,210,202],"ax":0.5,"ay":0.5},"hazard_meteor":{"cb":[258,469,229,240],"ax":0.5,"ay":0.5},"hazard_lava_pool":{"cb":[519,570,240,139],"ax":0.5,"ay":1},"prop_flame":{"cb":[791,590,190,119],"ax":0,"ay":0.5},"prop_cave":{"cb":[1013,506,260,203],"ax":0.5,"ay":1},"prop_chute":{"cb":[1305,509,196,200],"ax":0.5,"ay":1},"prop_campfire":{"cb":[1533,520,200,189],"ax":0.5,"ay":1},"prop_volcano_goal":{"cb":[16,741,360,299],"ax":0.5,"ay":1},"npc_person":{"cb":[408,830,174,210],"ax":0.5,"ay":1},"npc_ranger":{"cb":[614,831,220,209],"ax":0.5,"ay":1}};
const V33E={ready:false,manifest:false,manifestSource:'inline',defs:V33E_FALLBACK,spr:{},img:null,sheet:V33E_SHEET};
function v33eFromManifest(m){try{const out={};let n=0;for(const k in V33E_FALLBACK){const s=m&&m.sprites&&m.sprites[k];if(!s)return null;
  const cb=s.content_box||{x:s.x,y:s.y,w:s.w,h:s.h};if(![cb.x,cb.y,cb.w,cb.h].every(Number.isFinite)||cb.w<2||cb.h<2)return null;
  out[k]={cb:[cb.x,cb.y,cb.w,cb.h],ax:Number.isFinite(s.anchor_x)?s.anchor_x:V33E_FALLBACK[k].ax,ay:Number.isFinite(s.anchor_y)?s.anchor_y:V33E_FALLBACK[k].ay};n++}
 return n===28?out:null}catch(e){return null}}
function v33eBuild(im){const map={};for(const k in V33E.defs){const d=V33E.defs[k],c=w2Canvas(d.cb[2],d.cb[3]),x=c.getContext('2d');
  x.drawImage(im,d.cb[0],d.cb[1],d.cb[2],d.cb[3],0,0,d.cb[2],d.cb[3]);c.__v33Ax=d.ax;c.__v33Ay=d.ay;map[k]=c}
 V33E.spr=map;V33E.ready=true;
 // Bind all 28 Wave-2 v33-no8bit sprites onto SPR.* while preserving logical v30 dimensions
 if(SPR.rival){w2AttachArt(SPR.rival[0],map.rival_trex_0,0.5,1,1.28,0,true);if(SPR.rival[1])w2AttachArt(SPR.rival[1],map.rival_trex_1,0.5,1,1.28,0,true)}
 if(SPR.bigDino){w2AttachArt(SPR.bigDino[0],map.big_dino,0.5,1,1.22,0,true);if(SPR.bigDino[1])w2AttachArt(SPR.bigDino[1],map.big_dino,0.5,1,1.22,1,true)}
 w2AttachArt(SPR.dodo,map.critter_dodo,0.5,1,1.28,0,true);
 w2AttachArt(SPR.liz,map.critter_lizard,0.5,1,1.35,0,true);
 w2AttachArt(SPR.mammoth,map.critter_mammoth,0.5,1,1.3,0,true);
 w2AttachArt(SPR.bug,map.critter_bug,0.5,1,1.28,0,true);
 w2AttachArt(SPR.bone,map.pickup_bone,0.5,0.5,1.45,0,true);
 w2AttachArt(SPR.gem,map.pickup_gem,0.5,0.5,1.3,0,true);
 w2AttachArt(SPR.heart,map.pickup_heart,0.5,0.5,1.3,0,true);
 w2AttachArt(SPR.star,map.pickup_star_sparkle,0.5,0.5,1.35,0,true);
 w2AttachArt(SPR.pellet,map.pickup_pellet,0.5,0.5,1.45,0,true);
 w2AttachArt(SPR.boulder,map.hazard_boulder,0.5,0.5,1.18,0,true);
 w2AttachArt(SPR.meteor,map.hazard_meteor,0.5,0.5,1.22,0,true);
 w2AttachArt(SPR.flame,map.prop_flame,0,0.5,1.4,0,true);
 w2AttachArt(SPR.cave,map.prop_cave,0.5,1,1.28,0,true);
 w2AttachArt(SPR.chute,map.prop_chute,0.5,1,1.3,0,true);
 w2AttachArt(SPR.fire,map.prop_campfire,0.5,1,1.3,0,true);
 w2AttachArt(SPR.ranger,map.npc_ranger,0.5,1,1.22,0,true);
 if(Array.isArray(SPR.person))SPR.person.forEach((pair)=>{if(!pair)return;w2AttachArt(pair[0],map.npc_person,0.5,1,1.22,0,true);if(pair[1])w2AttachArt(pair[1],map.npc_person,0.5,1,1.22,1,true)});
 SPR.hudLifeDino=map.hud_life_dino;
 SPR.bellyBadge=map.belly_power_badge}
function v33eStart(){let mf=null;try{mf=fetch(V33E_MANIFEST).then(r=>{if(!r.ok)throw new Error('manifest '+r.status);return r.json()}).then(m=>{const d=v33eFromManifest(m);if(d){V33E.defs=d;V33E.manifest=true;V33E.manifestSource='json'}}).catch(()=>{})}catch(e){mf=null}
 w2Load('v33Entities',V33E_SHEET,im=>{V33E.img=im;if(mf)mf.then(()=>v33eBuild(im));else v33eBuild(im)})}
SPR.v33Ready=()=>V33E.ready;
SPR.v33=name=>V33E.ready?(V33E.spr[name]||null):null;
SPR.v33Info=()=>({ready:V33E.ready,manifest:V33E.manifest,manifestSource:V33E.manifestSource,count:Object.keys(V33E.spr).length,keys:Object.keys(V33E.spr)});
SPR.v33Draw=function(name,ax,ay,h,flip,alpha){const c=typeof name==='string'?SPR.v33(name):name;if(!c||!(h>0))return false;const w=h*c.width/Math.max(1,c.height);
 ctx.save();try{ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';if(alpha!=null)ctx.globalAlpha*=alpha;ctx.translate(ax,ay);
  if(flip)ctx.scale(-1,1);ctx.drawImage(c,-w*(c.__v33Ax==null?.5:c.__v33Ax),-h*(c.__v33Ay==null?1:c.__v33Ay),w,h)}finally{ctx.restore()}return true};
v33eStart();

const V33A_SHEET='assets-v2/v33-no8bit/player-anim/dc_v33_player_anim_sheet.webp',V33A_MANIFEST='assets-v2/v33-no8bit/player-anim/dc_v33_player_anim_manifest.json';
const V33A_FALLBACK={"rexy":{"walk_0":[28,109,232,162],"walk_1":[300,149,232,122],"walk_2":[572,124,232,147],"walk_3":[844,90,232,181],"chomp":[1116,121,232,150],"waddle":[1388,92,232,179],"roll":[1700,123,153,148]},"blue":{"walk_0":[28,384,232,159],"walk_1":[300,415,232,128],"walk_2":[572,411,232,132],"walk_3":[844,390,232,153],"chomp":[1116,394,232,149],"waddle":[1388,379,232,164],"roll":[1702,395,148,148]},"rosie":{"walk_0":[28,670,232,145],"walk_1":[300,680,232,135],"walk_2":[572,663,232,152],"walk_3":[844,671,232,144],"chomp":[1116,667,232,148],"waddle":[1388,659,232,156],"roll":[1702,667,148,148]},"bronto":{"walk_0":[28,890,232,197],"walk_1":[300,921,232,166],"walk_2":[572,919,232,168],"walk_3":[844,895,232,192],"chomp":[1116,966,232,121],"waddle":[1395,871,219,216],"roll":[1704,939,145,148]},"sunny":{"walk_0":[28,1219,232,140],"walk_1":[300,1227,232,132],"walk_2":[572,1214,232,145],"walk_3":[844,1206,232,153],"chomp":[1116,1209,232,150],"waddle":[1388,1164,232,195],"roll":[1705,1211,143,148]},"purps":{"walk_0":[28,1490,232,141],"walk_1":[300,1501,232,130],"walk_2":[572,1493,232,138],"walk_3":[844,1490,232,141],"chomp":[1116,1487,232,144],"waddle":[1388,1459,232,172],"roll":[1707,1483,139,148]}};
const V33A={ready:false,manifest:false,manifestSource:'inline',defs:V33A_FALLBACK,frames:{},img:null,sheet:V33A_SHEET};
function v33aFromManifest(m){try{if(!m||!Array.isArray(m.frames)||m.frames.length!==42)return null;const out={};
  for(const f of m.frames){const cb=f.content_box||{x:f.x,y:f.y,w:f.w,h:f.h};if(![cb.x,cb.y,cb.w,cb.h].every(Number.isFinite)||cb.w<2||cb.h<2)return null;
   const key=f.anim==='walk'?'walk_'+f.frame_index:f.anim;(out[f.dino_id]||(out[f.dino_id]={}))[key]=[cb.x,cb.y,cb.w,cb.h]}
  return PB_STARTERS.every(d=>out[d]&&Object.keys(out[d]).length===7)?out:null}catch(e){return null}}
function v33aBuild(im){const out={};
 for(const d of PB_STARTERS){const fd=V33A.defs[d];if(!fd)continue;const map={};
  // Normalize walk_0..3, chomp, waddle to one uniform bottom-aligned box per dino so game.js fixed-height scaling has zero size pop
  const standKeys=['walk_0','walk_1','walk_2','walk_3','chomp','waddle'];
  let top=Infinity,bot=0,maxW=0;
  for(const k of standKeys){const r=fd[k];if(!r)continue;if(r[1]<top)top=r[1];if(r[1]+r[3]>bot)bot=r[1]+r[3];if(r[2]>maxW)maxW=r[2]}
  const uniH=Math.max(1,bot-top);
  for(const k of standKeys){const r=fd[k];if(!r)continue;const c=w2Canvas(maxW,uniH),x=c.getContext('2d');
   const ox=Math.round((maxW-r[2])/2),oy=Math.round((bot-(r[1]+r[3]))+(r[1]-top));
   x.drawImage(im,r[0],r[1],r[2],r[3],ox,r[1]-top,r[2],r[3]);map[k]=c}
  if(fd.roll){const r=fd.roll,c=w2Canvas(r[2],r[3]),x=c.getContext('2d');x.drawImage(im,r[0],r[1],r[2],r[3],0,0,r[2],r[3]);map.roll=c}
  out[d]=map}
 V33A.frames=out;V33A.ready=true}
function v33aStart(){let mf=null;try{mf=fetch(V33A_MANIFEST).then(r=>{if(!r.ok)throw new Error('manifest '+r.status);return r.json()}).then(m=>{const d=v33aFromManifest(m);if(d){V33A.defs=d;V33A.manifest=true;V33A.manifestSource='json'}}).catch(()=>{})}catch(e){mf=null}
 w2Load('v33PlayerAnim',V33A_SHEET,im=>{V33A.img=im;if(mf)mf.then(()=>v33aBuild(im));else v33aBuild(im)})}
SPR.v33AnimReady=()=>V33A.ready;
SPR.v33PlayerFrame=function(dinoOrPick,frameKey){if(!V33A.ready)return null;
 const id=typeof dinoOrPick==='number'?PB_STARTERS[((dinoOrPick|0)%6+6)%6]:String(dinoOrPick||'rexy');
 const d=V33A.frames[id];return d?(d[frameKey]||d.walk_0||null):null};
SPR.v33AnimInfo=()=>({ready:V33A.ready,manifest:V33A.manifest,manifestSource:V33A.manifestSource,dinos:Object.keys(V33A.frames),totalFrames:Object.values(V33A.frames).reduce((n,o)=>n+Object.keys(o).length,0)});
v33aStart();
