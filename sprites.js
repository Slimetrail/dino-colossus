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
// vc8 skins are generated lazily from the current dinosaur art; no colour-keying or detached shadows.
SPR.w2SkinReady=()=>!!(SPR.dc8&&((SPR.v33AnimReady&&SPR.v33AnimReady())||(SPR.pbReady&&SPR.pbReady())));
w2Load('humans',W2_HUMAN_SHEET.file,im=>{W2.humanC.regular=W2_HUMANS.regular.map(r=>w2Cut(im,r));W2.humanC.silly=W2_HUMANS.silly.map(r=>w2Cut(im,r));
 if(SPR.person)SPR.person.forEach((pair,v)=>{if(!pair||!pair[0]||pair[0].__v33Bound)return;const base=W2.humanC.regular[v%4];if(base){w2AttachArt(pair[0],base,0.5,1,1.15,0);w2AttachArt(pair[1],base,0.5,1,1.15,1)}})});
w2Load('boss',W2_BOSS_SHEET.file,im=>{for(const k in W2_BOSS)W2.bossC[k]=W2_BOSS[k].map(r=>w2Cut(im,r));w2BindBossSprites()});
w2Load('icons',W2_ICON_SHEET.file,im=>{for(const k in W2_ICONS)W2.iconC[k]=w2Cut(im,W2_ICONS[k])});
SPR.w2=W2;
SPR.w2Skin=id=>{if(!SPR.dc8||!SPR.dc8.defs[id])return null;const i=typeof pick!=='undefined'?pick:0;const b=SPR.dc8.base(i,'walk_0');return b?SPR.dc8.render(b,id):null};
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
    if(SPR.dc9&&SPR.dc9.active&&liveB)SPR.dc9.paint(ctx,f,'boss'+(c.__w2BossIdx+1),-tw/2,-th,tw,th,liveB);
    else ctx.drawImage(f,-tw/2,-th,tw,th)}finally{ctx.restore()}return}}
 // High-res Wave-2 / v33-no8bit entity art anchored to the exact v30 logical footprint
 if(c.__w2Art&&c.__w2Art.width>0&&c.__w2Art.height>0){
  const art=c.__w2Art,lw=(c.__w2lw||c.width)*s,lh=(c.__w2lh||c.height)*s;
  const ax=c.__w2Ax==null?0.5:c.__w2Ax,ay=c.__w2Ay==null?1:c.__w2Ay,scMul=c.__w2Scale||1;
  const fit=Math.min(lw/art.width,lh/art.height)*scMul;
  const dw=art.width*fit,dh=art.height*fit,bobOff=c.__w2Bob?-Math.min(2,dh*0.04):0;
  const anchorX=x+lw*ax,anchorY=y+lh*ay+(SPR.dc9&&SPR.dc9.active&&SPR.dc9.identify(c)?0:bobOff);
  ctx.save();try{ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   ctx.translate(anchorX,anchorY);if(flip)ctx.scale(-1,1);
   const kind=SPR.dc8Human&&typeof V33E!=='undefined'&&V33E.ready?(art===V33E.spr.npc_person?'person':null):null;
   if(kind){const t=(typeof G!=='undefined'&&G&&G.el)||0,o=SPR.dc8HumanState;
    const seed=o?(o.__dc8Seed||(o.__dc8Seed=1+((Math.abs(Math.round((o.x||0)*7+(o.y||0)*3))%17)/3))):((Math.abs(Math.round(x/40))%5)*.7);
    let moving=true,mode='run';
    if(o){moving=Math.abs(o.vx||0)>.05;if(o.dance>0)mode='dance';else if(o.chute||o.__air)mode='air'}
    else if(c===SPR.person[0][0]||c===SPR.person[0][1]){}
    const speed=o&&moving?Math.min(15,9+Math.abs(o.vx||0)*2):11;
    SPR.dc8Human.draw(ctx,art,kind,-dw*ax,-dh*ay,dw,dh,t*speed+seed,moving,mode);
   }else if(SPR.dc9&&SPR.dc9.active&&SPR.dc9.identify(c)){
    const key=SPR.dc9.identify(c);
    const stable=key==='rival_trex_0'&&V33E.ready&&V33E.spr.rival_trex_0?V33E.spr.rival_trex_0:art;
    const sw=dh*stable.width/Math.max(1,stable.height);
    SPR.dc9.paint(ctx,stable,key,-sw*ax,-dh*ay,sw,dh);
   }else ctx.drawImage(art,-dw*ax,-dh*ay,dw,dh)}finally{ctx.restore()}return}
 if(SPR.dc9&&SPR.dc9.active&&SPR.dc9.identify(c)){
  const w=(c.__w2lw||c.width)*s,h=(c.__w2lh||c.height)*s;
  ctx.save();try{ctx.imageSmoothingEnabled=false;if(flip){ctx.translate(x+w,y);ctx.scale(-1,1);SPR.dc9.paint(ctx,c,SPR.dc9.identify(c),0,0,w,h)}else SPR.dc9.paint(ctx,c,SPR.dc9.identify(c),x,y,w,h)}finally{ctx.restore()}return}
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


// ---------- vc8: all 26 skins painted onto the current dinosaur artwork ----------
// Every skin reuses the exact silhouette, alpha, ink outlines and animation frames of the selected dinosaur.
(function(){
const LAND={"rexy":{"walk_0":[0.768,0.137,0.765,0.0,0.695,0.405,0.43,0.36],"walk_1":[0.805,0.157,0.802,0.0,0.742,0.46,0.43,0.36],"walk_2":[0.794,0.13,0.791,0.0,0.728,0.396,0.43,0.36],"walk_3":[0.773,0.12,0.77,0.0,0.702,0.354,0.43,0.36],"chomp":[0.759,0.148,0.756,0.0,0.686,0.437,0.43,0.36],"waddle":[0.736,0.146,0.732,0.0,0.652,0.425,0.43,0.36],"roll":[0.475,0.298,0.472,0.02,0.403,0.489,0.43,0.36]},"blue":{"walk_0":[0.812,0.098,0.835,0.0,0.755,0.365,0.43,0.37],"walk_1":[0.828,0.113,0.849,0.0,0.775,0.419,0.43,0.37],"walk_2":[0.84,0.1,0.859,0.0,0.791,0.374,0.43,0.37],"walk_3":[0.813,0.099,0.835,0.0,0.757,0.37,0.43,0.37],"chomp":[0.811,0.107,0.835,0.007,0.753,0.399,0.43,0.37],"waddle":[0.79,0.107,0.815,0.006,0.725,0.398,0.43,0.37],"roll":[0.748,0.4,0.772,0.595,0.69,0.586,0.43,0.37]},"rosie":{"walk_0":[0.837,0.232,0.858,0.166,0.785,0.455,0.43,0.39],"walk_1":[0.842,0.29,0.863,0.215,0.792,0.524,0.43,0.39],"walk_2":[0.826,0.188,0.848,0.118,0.772,0.411,0.43,0.39],"walk_3":[0.837,0.261,0.858,0.194,0.785,0.486,0.43,0.39],"chomp":[0.831,0.26,0.853,0.189,0.776,0.49,0.43,0.39],"waddle":[0.821,0.211,0.843,0.141,0.765,0.434,0.43,0.39],"roll":[0.484,0.334,0.505,0.007,0.431,0.476,0.43,0.39]},"bronto":{"walk_0":[0.878,0.098,0.895,0.0,0.825,0.305,0.43,0.515],"walk_1":[0.885,0.108,0.901,0.0,0.836,0.335,0.43,0.515],"walk_2":[0.892,0.101,0.907,0.0,0.845,0.313,0.43,0.515],"walk_3":[0.875,0.098,0.891,0.0,0.823,0.305,0.43,0.515],"chomp":[0.899,0.152,0.913,0.017,0.857,0.422,0.43,0.515],"waddle":[0.86,0.094,0.878,0.0,0.801,0.292,0.43,0.515],"roll":[0.593,0.787,0.61,0.014,0.538,0.967,0.43,0.515]},"sunny":{"walk_0":[0.823,0.472,0.825,0.193,0.745,0.625,0.4,0.34],"walk_1":[0.823,0.501,0.825,0.212,0.745,0.663,0.4,0.34],"walk_2":[0.819,0.463,0.821,0.186,0.741,0.61,0.4,0.34],"walk_3":[0.813,0.441,0.815,0.183,0.733,0.585,0.4,0.34],"chomp":[0.812,0.466,0.815,0.187,0.731,0.616,0.4,0.34],"waddle":[0.801,0.401,0.803,0.169,0.713,0.525,0.4,0.34],"roll":[0.707,0.452,0.71,0.068,0.596,0.579,0.4,0.34]},"purps":{"walk_0":[0.909,0.535,0.91,0.426,0.815,0.665,0.45,0.395],"walk_1":[0.915,0.574,0.916,0.454,0.826,0.708,0.45,0.395],"walk_2":[0.909,0.525,0.91,0.413,0.815,0.658,0.45,0.395],"walk_3":[0.91,0.482,0.911,0.376,0.818,0.609,0.45,0.395],"chomp":[0.89,0.529,0.891,0.431,0.803,0.646,0.45,0.395],"waddle":[0.894,0.338,0.896,0.233,0.786,0.46,0.45,0.395],"roll":[0.819,0.208,0.82,0.155,0.713,0.291,0.45,0.395]}};
const NAMES=['rexy','blue','rosie','bronto','sunny','purps'];
// Fix hat anchors relative to the eye; the first contour above the eye can belong to a sail or frill.
const HEAD_DY={rexy:.125,blue:.09,rosie:.075,bronto:.025,sunny:.205,purps:.105};
for(const d of NAMES)for(const k in LAND[d]){const p=LAND[d][k];
 if(d==='purps'&&k!=='roll')p[0]-=.035;
 if(d==='sunny'&&k!=='roll')p[0]-=.025;
 p[2]=p[0]-.005;p[3]=Math.max(0,p[1]-HEAD_DY[d]);}

const DEFS={
 'skin.moss':['#3f7d2c','#244f20','#8aa83c','camo'],
 'skin.mudsplash':['#8b7440','#50351f','#b39a5b','mud'],
 'skin.sandstone':['#d9a45c','#9b572d','#f0cc8c','stripes'],
 'skin.snowy':['#d5e8ef','#8fb4cf','#ffffff','snow'],
 'skin.beach':['#e8c77e','#d97855','#36a9a0','beach'],
 'skin.magma':['#63372d','#2e2526','#ff9b25','cracks'],
 'skin.glacial':['#70b9df','#397bb4','#d9f5ff','facets'],
 'skin.amber':['#df9826','#a95b16','#ffda78','amber'],
 'skin.canopy':['#3f9b55','#246b40','#f28bb0','flowers'],
 'skin.tidepool':['#219c96','#126b70','#a6e5d2','bubbles'],
 'skin.raptor':['#d85a8c','#6c4bb3','#ffd35c','rainbow'],
 'skin.boneplate':['#77716a','#45413e','#eee0bd','plates'],
 'skin.silly':['#9b59c4','#67369b','#ffd84d','silly'],
 'skin.night':['#354b9c','#202c68','#fff0ad','stars'],
 'skin.meteor':['#777d88','#454953','#f0a04b','craters'],
 'skin.lavaking':['#a83d25','#542820','#ffc13b','lava'],
 'skin.hardhide':['#8e9eaa','#52616e','#d5dee2','iron'],
 'skin.champion':['#f0bd32','#b77b16','#fff0a0','gold'],
 'skin.fossilking':['#a58b6b','#6d5642','#f3e6c8','fossil'],
 'skin.comet':['#5b45b5','#342b83','#62e6f2','comet'],
 color_lime:['#78c92d','#4c8a10','#a6df55','plain'],
 color_sky:['#29aee8','#147fb8','#75d0f5','plain'],
 color_orange:['#f28b20','#bd5d12','#ffb85c','plain'],
 color_pink:['#ed65ad','#b9367d','#ff9dcb','plain'],
 color_grape:['#9256df','#6235aa','#b98af0','plain'],
 color_red:['#df3d3d','#9e252b','#f47767','plain'],
 color_gold:['#f2bd20','#b98510','#ffe47b','gold'],
 color_mint:['#48cf9f','#279b75','#91e8c5','plain'],
 color_ocean:['#2368bd','#16458c','#5595dc','plain'],
 color_galaxy:['#6038b5','#30206f','#e6c8ff','stars'],
 color_rainbow:['#e85d5d','#8c4bc4','#ffd35c','rainbow']
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const PAL={};for(const k in DEFS){const d=DEFS[k];PAL[k]={a:rgb(d[0]),b:rgb(d[1]),c:rgb(d[2]),p:d[3]}}
function hsv(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;
 if(d>0){if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;if(h<0)h+=360}
 return[h,mx?d/mx:0,mx]}
function fromHue(h){h=((h%360)+360)%360;const f=n=>{const k=(n+h/60)%6;return 255*(.82-.82*.72*Math.max(0,Math.min(k,4-k,1)))};return[f(5),f(3),f(1)]}
function hash(x,y){const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
function noise(x,y){const ix=Math.floor(x),iy=Math.floor(y);let fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
 const a=hash(ix,iy),b=hash(ix+1,iy),c=hash(ix,iy+1),d=hash(ix+1,iy+1);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy}
function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}

function bodyWeight(d,h,s,v){
 if(v<.12)return 0;
 let ok=false;
 if(d==='rexy')ok=h>=57&&h<=165&&s>.25;
 else if(d==='blue')ok=h>=165&&h<=235&&s>.16;
 else if(d==='rosie')ok=(h>=335||h<=43)&&s>.30;
 else if(d==='bronto')ok=h>=140&&h<=207&&s>.22;
 else if(d==='sunny')ok=h>=32&&h<=68&&s>.48;
 else if(d==='purps')ok=(h>=235&&h<=325&&s>.18)||(h>=8&&h<=43&&s>.45);
 if(!ok)return 0;
 // Preserve the lighter, cream-coloured belly and claws.
 if((d==='rexy'||d==='rosie')&&h>25&&h<65&&s<.58)return 0;
 return smooth(.12,.25,v);
}

function pattern(P,u,v){
 const x=u*1.45,y=v;
 const n=noise(x*7+3.1,y*7+1.7),n2=noise(x*15+8.3,y*15+4.2);
 const gx=x*9,gy=y*9,ix=Math.floor(gx),iy=Math.floor(gy);
 const cx=.28+.44*hash(ix,iy),cy=.28+.44*hash(ix+7,iy+3);
 const dx=gx-ix-cx,dy=gy-iy-cy,dist=Math.sqrt(dx*dx+dy*dy),hh=hash(ix+11,iy+19);
 let c=P.a;
 switch(P.p){
 case 'camo':c=mix(c,P.b,smooth(.52,.57,n)*.9);c=mix(c,P.c,smooth(.62,.67,n2)*.8);break;
 case 'mud':c=mix(c,P.b,smooth(.48,.54,n+y*.18)*.92);if(dist<.16&&hh>.45)c=mix(c,P.c,.75);break;
 case 'stripes':{const q=Math.sin(x*30+Math.sin(y*8)*1.7+y*7);c=mix(c,P.b,smooth(.45,.65,q)*.85);c=mix(c,P.c,smooth(.65,.8,n2)*.45);break}
 case 'snow':c=mix(c,P.b,smooth(.45,.8,n)*.55);if(dist<.22)c=mix(c,P.c,.95);break;
 case 'beach':if(dist<.25&&hh>.35){c=hh>.7?P.b:P.c;if(Math.abs(Math.sin(Math.atan2(dy,dx)*3))<.22)c=mix(c,[255,240,205],.55)}break;
 case 'cracks':{const q=Math.abs(noise(x*8+2,y*8+5)-.5);c=mix(P.a,P.b,n*.8);c=mix(c,[255,112,25],1-smooth(.025,.075,q));c=mix(c,[255,211,83],1-smooth(.008,.028,q));break}
 case 'facets':{const q=Math.sin(x*15+y*10)+Math.sin(x*8-y*17);c=q>.7?P.c:q<-.7?P.b:P.a;c=mix(P.a,c,.72);break}
 case 'amber':c=mix(c,P.c,smooth(.45,.8,n)*.7);if(dist<.18&&hh>.5)c=mix(c,P.b,.8);else if(dist<.27&&hh>.5)c=mix(c,P.c,.65);break;
 case 'flowers':c=mix(c,P.b,smooth(.5,.7,n)*.7);if(hh>.38){const ang=Math.atan2(dy,dx),r=.17+.10*Math.cos(ang*5);if(dist<r)c=dist<.075?[255,222,105]:(hh>.78?[255,239,218]:P.c)}break;
 case 'bubbles':c=mix(c,P.b,smooth(.5,.8,n)*.65);if(hh>.3){if(dist>.17&&dist<.26)c=P.c;else if(dist<=.17)c=mix(c,P.c,.25)}break;
 case 'rainbow':c=fromHue(u*310+v*45);{const q=Math.sin(x*38-y*15);if(q>.75)c=mix(c,[255,244,215],.28)}break;
 case 'plates':{const row=Math.floor(y*5),xx=x*6+(row%2)*.5,fx=xx-Math.floor(xx),fy=y*5-row;
   c=mix(P.a,P.b,n*.5);if(fx>.12&&fx<.88&&fy>.12&&fy<.82&&y<.72){c=mix(P.c,[190,174,143],fy*.55);if(fx<.2||fy<.22)c=[255,246,220]}}break;
 case 'silly':if(dist<.29&&hh>.18)c=hh>.72?[255,222,75]:hh>.48?[83,211,215]:[255,145,177];break;
 case 'stars':c=mix(P.a,P.b,smooth(.35,.75,n));if(hh>.42){const ax=Math.abs(dx),ay=Math.abs(dy);if((ax<.07&&ay<.25)||(ay<.07&&ax<.25)||dist<.10)c=P.c}break;
 case 'craters':c=mix(c,P.b,n*.6);if(hh>.35&&dist<.30){c=dist>.21?(dx+dy<0?P.b:P.c):mix(P.b,[70,55,50],.3)}break;
 case 'lava':{const q=Math.sin(y*18+Math.sin(x*9)*2.2+x*5+n*3);c=mix(P.a,P.b,smooth(.4,.7,n));c=mix(c,[255,112,24],smooth(.55,.72,q));c=mix(c,P.c,smooth(.82,.94,q));break}
 case 'iron':{const row=Math.floor(y*4),xx=x*5+(row%2)*.5,fx=xx-Math.floor(xx),fy=y*4-row;
   c=mix(P.a,P.c,(1-fy)*.45);if(fx<.07||fy<.08)c=P.b;else if((fx<.18||fx>.86)&&(fy<.2||fy>.84))c=[235,239,235];break}
 case 'gold':c=mix(P.a,P.c,smooth(.48,.78,n)*.75);{const q=Math.sin(x*26+y*12);if(q>.88)c=mix(c,P.b,.55)}break;
 case 'fossil':{c=mix(c,P.b,n*.45);const spine=.43+.06*Math.sin(u*5);
   if(u>.12&&u<.72&&Math.abs(v-spine)<.025)c=P.c;
   else if(u>.30&&u<.66&&v>spine&&v<.68){const rib=Math.abs(((u*12+(v-spine)*2)%1)-.5);if(rib<.13)c=P.c}}break;
 case 'comet':{
   c=mix(P.a,P.b,smooth(.4,.8,n)*.8);
   if(hh>.65&&dist<.10)c=[235,225,255];
   // A continuous painted comet runs from the tail tip along the flank.
   const center=.53-.12*u+.035*Math.sin(u*6);
   const width=.018+.055*smooth(0,.57,u);
   if(u<.60){const q=Math.abs(v-center);c=mix(c,P.c,(1-smooth(width*.45,width,q))*.95);
     c=mix(c,[255,246,190],(1-smooth(0,width*.35,q))*.9)}
   const ex=(u-.60)*1.45,ey=v-(.53-.12*.60+.035*Math.sin(.60*6)),rr=Math.sqrt(ex*ex+ey*ey);
   if(rr<.105)c=mix(c,[255,211,92],1-smooth(.065,.105,rr));
   if(rr<.055)c=[255,250,215];
   break}
 }
 return c;
}

const dataCache=new WeakMap(),cache=new Map();
let cachePixels=0;
function sourceData(src){
 let d=dataCache.get(src);if(d)return d;
 const c=w2Canvas(src.width,src.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0);
 const im=x.getImageData(0,0,c.width,c.height),p=im.data,meta=src.__dc8;
 const w=new Float32Array(c.width*c.height),lum=new Float32Array(c.width*c.height),samples=[];
 const [ox,oy,bw,bh]=meta.box,L=LAND[meta.d][meta.k]||LAND[meta.d].walk_0;
 for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){
  const n=j*c.width+i,k=n*4;if(!p[k+3])continue;
  const H=hsv(p[k],p[k+1],p[k+2]);lum[n]=(.299*p[k]+.587*p[k+1]+.114*p[k+2])/255;
  let weight=bodyWeight(meta.d,H[0],H[1],H[2]);
  const u=(i-ox)/bw,v=(j-oy)/bh;
  // The tail's yellow-green underside and tip belong to the skin as well.
  if(meta.d==='rexy'&&u<.34&&H[0]>=30&&H[0]<=165&&H[1]>.18){
   const tailWeight=smooth(.12,.25,H[2])*(1-smooth(.27,.34,u));
   weight=Math.max(weight,tailWeight);
  }
  // Keep the original painted eye and the inside of the mouth.
  const ex=(u-L[0])*bw,ey=(v-L[1])*bh,er=Math.max(3,bh*.055);
  if(ex*ex+ey*ey<er*er)weight=0;
  if(u>L[0]-.035&&v>L[1]+.025&&v<L[1]+.29&&meta.d!=='sunny'){
   if((H[0]<18||H[0]>340)&&H[1]>.45&&meta.d!=='rosie')weight=0;
  }
  w[n]=weight;
  if(weight>.8&&p[k+3]>220&&(n%5===0))samples.push(lum[n]);
 }
 samples.sort((a,b)=>a-b);
 d={im,w,lum,med:samples.length?samples[samples.length>>1]:.5};dataCache.set(src,d);return d;
}
function tag(c,d,k,box){if(c)c.__dc8={d,k,box:box||[0,0,c.width,c.height]};return c}
function remember(key,c){cache.set(key,{c,id:key});cachePixels+=c.width*c.height;
 while(cache.size>90||cachePixels>14000000){const first=cache.keys().next().value;if(first===key)break;const old=cache.get(first).c;cachePixels-=old.width*old.height;cache.delete(first)}
 return c}
const ids=new WeakMap();let nextId=1;
function render(src,id){
 if(!src||!src.__dc8)return src;
 let sid=ids.get(src);if(!sid){sid=nextId++;ids.set(src,sid)}
 id=id||'starter';const key=sid+'|'+id;
 if(cache.has(key)){const e=cache.get(key);cache.delete(key);cache.set(key,e);return e.c}
 try{
  const D=sourceData(src),meta=src.__dc8,c=w2Canvas(src.width,src.height),x=c.getContext('2d');
  const out=x.createImageData(c.width,c.height),p=D.im.data,o=out.data;o.set(p);
  const P=PAL[id],[ox,oy,bw,bh]=meta.box;
  for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){
   const n=j*c.width+i,k=n*4;if(!p[k+3])continue;
   if(p[k+3]<8){o[k+3]=0;continue}
   const w=D.w[n];if(!w)continue;
   let col;
   if(P){
    const u=clamp((i-ox)/bw),v=clamp((j-oy)/bh);
    col=pattern(P,u,v);
    const sh=D.lum[n]/Math.max(.12,D.med);
    if(sh<1){const f=Math.pow(sh,1.08);col=[col[0]*f,col[1]*f,col[2]*f]}
    else col=mix(col,[255,250,232],clamp((sh-1)*.85,0,.65));
   }else{
    // Starter finish: slightly richer painted colour, with the original palette and shading.
    const l=D.lum[n]*255;
    col=[p[k],p[k+1],p[k+2]].map(v=>clamp(((l+(v-l)*1.10)-128)*1.04+128,0,255));
   }
   for(let q=0;q<3;q++)o[k+q]=Math.round(p[k+q]+(col[q]-p[k+q])*w);
  }
  x.putImageData(out,0,0);
  c.__dc8=meta;c.__pbAx=src.__pbAx;c.__pbAy=src.__pbAy;c.__dc8Skin=id;
  return remember(key,c);
 }catch(e){console.error('Dinosaur skin rendering failed',e);return src}
}
function base(i,k){
 i=((i|0)%6+6)%6;
 if(k!=='portrait'&&SPR.v33AnimReady&&SPR.v33AnimReady()){const f=SPR.v33PlayerFrame(i,k||'walk_0');if(f)return f}
 return SPR.pbStarter?SPR.pbStarter(i):null;
}
function dress(){try{return typeof VIS!=='undefined'&&VIS&&VIS.on?VIS.on:{}}catch(e){return{}}}
function activeId(){
 try{const s=typeof skinWorn==='function'?skinWorn():null;if(s)return s.id}catch(e){}
 const o=dress();return o.c&&o.c!=='orig'&&PAL['color_'+o.c]?'color_'+o.c:'starter';
}
function player(i,k){const b=base(i,k);return b?render(b,activeId()):null}

// Smooth, shaded accessories anchored to each dinosaur and each animation frame.
const INK='#302016';
function shape(x,path,fill,stroke=1.6){const p=new Path2D(path);x.fillStyle=fill;x.fill(p);if(stroke){x.strokeStyle=INK;x.lineWidth=stroke;x.lineJoin='round';x.lineCap='round';x.stroke(p)}}
function ell(x,cx,cy,rx,ry,fill,rot=0,stroke=1.5){x.beginPath();x.ellipse(cx,cy,Math.max(.1,rx),Math.max(.1,ry),rot,0,Math.PI*2);x.fillStyle=fill;x.fill();if(stroke){x.strokeStyle=INK;x.lineWidth=stroke;x.stroke()}}
function grad(x,y0,y1,a,b){const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function star(x,cx,cy,r,fill,inner=.45){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*inner:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath();x.fillStyle=fill;x.fill();x.strokeStyle=INK;x.lineWidth=1.3;x.stroke()}

function drawHat(x,h,t){
 switch(h){
 case 'party':
  shape(x,'M-13 2 Q-5 -15 1 -30 Q9 -13 14 2 Q0 7 -13 2Z',grad(x,-30,4,'#f58b62','#bd493c'));
  shape(x,'M-7 -12 Q0 -9 7 -13 L10 -6 Q0 -2 -10 -5Z','#f4d58a',0);ell(x,1,-30,4,4,'#f6df9e');break;
 case 'cap':
  shape(x,'M-15 2 Q-15 -17 0 -17 Q15 -17 15 2 Q0 6 -15 2Z',grad(x,-17,3,'#e66b4c','#a83e2e'));
  shape(x,'M5 -1 Q19 -3 24 2 Q15 6 4 3Z','#d9a34e');
  x.fillStyle=INK;x.fillRect(-1,-23,3,7);
  {const s=Math.cos(t*12);ell(x,-9*s,-23,10*Math.max(.25,Math.abs(s)),3,'#f0cf69',0);ell(x,9*s,-23,10*Math.max(.25,Math.abs(s)),3,'#5da6a0',0)}break;
 case 'flower':
  for(let i=0;i<6;i++){const a=i*Math.PI/3;ell(x,Math.cos(a)*7,-7+Math.sin(a)*7,6,4,'#ed8eaa',a,1.2)}
  ell(x,0,-7,4.5,4.5,'#f6d66e');shape(x,'M5 0 Q15 -4 18 1 Q11 6 5 0Z','#5e9c3d',1);break;
 case 'cowboy':
  shape(x,'M-12 0 L-10 -19 Q-5 -23 0 -17 Q6 -23 11 -18 L13 0Z',grad(x,-21,1,'#b9844e','#80532f'));
  shape(x,'M-12 -6 L12 -6 L13 0 L-12 0Z','#593925',0);
  shape(x,'M-25 -5 Q-22 5 -10 2 L12 1 Q22 3 25 -6 Q28 8 12 8 L-12 8 Q-27 7 -25 -5Z',grad(x,-4,8,'#c4935c','#80532f'));break;
 case 'top':
  shape(x,'M-11 1 L-12 -25 Q0 -29 12 -25 L11 1Z',grad(x,-27,2,'#51483f','#2d2928'));
  ell(x,0,-25,12,3,'#756858');shape(x,'M-11 -7 L11 -7 L11 -1 L-11 -1Z','#b78b3e',0);ell(x,0,2,21,4,'#3d342d');break;
 case 'crown':
  shape(x,'M-15 2 L-17 -17 L-8 -9 L0 -23 L8 -9 L17 -17 L15 2 Q0 6 -15 2Z',grad(x,-23,4,'#ffe17c','#c58b20'));
  ell(x,0,-6,3.5,4,'#c9433c',0,1);ell(x,-9,-4,2,2,'#3d8d91',0,1);ell(x,9,-4,2,2,'#3d8d91',0,1);break;
 case 'beanie':
  shape(x,'M-15 0 Q-15 -21 0 -21 Q15 -21 15 0Z',grad(x,-21,1,'#4eaaa0','#28766f'));
  shape(x,'M-16 -3 Q0 -6 16 -3 L16 4 Q0 7 -16 4Z','#d8c49a');ell(x,0,-23,5,5,'#eadbb8');break;
 case 'chef':
  shape(x,'M-11 3 L-12 -12 Q-23 -15 -18 -24 Q-13 -30 -6 -25 Q0 -35 8 -26 Q20 -29 21 -19 Q22 -12 12 -11 L11 3Z',grad(x,-30,3,'#fff9e9','#d9cdb3'));
  shape(x,'M-11 -4 L11 -4 L11 3 L-11 3Z','#e9dfc7',1);break;
 case 'bow':
  shape(x,'M0 -5 Q-18 -19 -19 -5 Q-18 8 0 -5Z','#d95778');shape(x,'M0 -5 Q18 -19 19 -5 Q18 8 0 -5Z','#e97891');ell(x,0,-5,4.5,4.5,'#b83e60');break;
 case 'wizard':
  shape(x,'M-14 1 Q-5 -17 5 -33 Q8 -22 15 1Z',grad(x,-33,2,'#7562b5','#44377f'));
  ell(x,0,2,23,4.5,'#55458f');star(x,1,-10,5,'#f4d77e');break;
 }
}
function drawGlasses(x,g){
 if(g==='none'||!g)return;
 x.strokeStyle=INK;x.lineWidth=2.2;x.beginPath();x.moveTo(-18,-2);x.lineTo(9,-1);x.stroke();
 if(g==='star'){star(x,0,0,10,'#f2c94c');star(x,15,0,6,'#e8b83e')}
 else if(g==='heart'){
  x.save();shape(x,'M0 8 C-15 -1 -8 -12 0 -5 C8 -12 15 -1 0 8Z','#e96d91');x.restore();
  ell(x,15,0,4.5,5,'#e96d91');
 }else if(g==='goggles'){
  ell(x,0,0,9,8,'#b58b50');ell(x,0,0,6,5.5,'#8ed0d2',0,1);ell(x,14,0,5,6,'#8ed0d2');
 }else if(g==='3d'){
  shape(x,'M-9 -6 H9 V6 H-9Z','#d8c9a5');shape(x,'M-7 -4 H6 V4 H-7Z','#c94f4b',.7);
  shape(x,'M10 -5 H20 V5 H10Z','#4d9da9');
 }else{
  shape(x,'M-9 -6 Q0 -8 9 -5 L8 4 Q5 8 -2 7 Q-8 6 -9 -6Z',grad(x,-6,7,'#4b4540','#211d1c'));
  shape(x,'M11 -5 H20 L19 4 Q15 7 11 4Z','#302a26');
  x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=1.5;x.beginPath();x.moveTo(-5,1);x.lineTo(0,-4);x.stroke();
 }
}
function drawBack(x,k,t){
 const w=Math.sin(t*7)*2;
 if(k==='cape'||k==='bluecape'){
  const a=k==='cape'?'#d95842':'#477fc0',b=k==='cape'?'#8f3029':'#294d89';
  shape(x,'M12 -5 Q-8 -3 -25 5 Q-43 '+(12+w)+' -57 '+(25+w)+' Q-39 '+(30+w)+' -29 '+(25+w)+' Q-17 '+(34+w)+' -5 25 Q10 17 16 5Z',grad(x,-5,32,a,b));
  x.strokeStyle='#e8c77e';x.lineWidth=1.5;x.beginPath();x.moveTo(-48,24+w);x.quadraticCurveTo(-20,27+w,8,10);x.stroke();
 }else if(k==='wings'){
  const f=Math.sin(t*10)*.12;
  x.save();x.rotate(f);
  shape(x,'M0 0 C-30 -48 -57 -30 -43 -5 C-55 15 -25 27 0 0Z',grad(x,-35,20,'#f0a0bd','#b85d91'));
  shape(x,'M0 0 C-5 -48 24 -45 23 -20 C39 -4 17 15 0 0Z',grad(x,-35,15,'#c3a0df','#8061b3'));
  ell(x,-29,-15,5,7,'#ffe0b0',-.5,1);ell(x,13,-20,4,6,'#ffe0b0',.4,1);x.restore();
 }else if(k==='backpack'){
  shape(x,'M-17 -15 Q-18 -25 -7 -25 L10 -23 Q16 -20 15 -10 L14 13 Q0 19 -17 12Z',grad(x,-25,15,'#b98b52','#79502e'));
  shape(x,'M-17 -14 Q0 -20 15 -13 L14 -3 Q-1 3 -17 -3Z','#d0a36a');
  shape(x,'M-12 2 H8 V12 H-12Z','#946438',1.2);ell(x,-1,-3,2.5,3.5,'#efd28c',0,1);
 }
}
function drawNeck(x,k,t){
 if(k==='scarf'){
  const w=Math.sin(t*8)*2;
  shape(x,'M-3 0 Q-18 '+(2+w)+' -29 '+(12+w)+' L-22 '+(20+w)+' Q-10 10 3 7Z','#b94335');
  shape(x,'M-10 -5 Q2 -1 12 -7 L14 3 Q2 10 -11 4Z',grad(x,-6,9,'#df6650','#a9362d'));
 }else if(k==='cape'||k==='bluecape'){ell(x,0,0,3.5,3.5,'#f0cf78')}
}
function hasAccessories(o){return !!o&&((o.h&&o.h!=='none')||(o.g&&o.g!=='none')||(o.k&&o.k!=='none'))}
function geometry(art,x,y,w,h){
 const m=art.__dc8,L=LAND[m.d][m.k]||LAND[m.d].walk_0,b=m.box;
 const sx=w/art.width,sy=h/art.height;
 const pt=j=>[x+(b[0]+L[j*2]*b[2])*sx,y+(b[1]+L[j*2+1]*b[3])*sy];
 return{eye:pt(0),head:pt(1),neck:pt(2),back:pt(3),unit:Math.max(b[3]*sy,b[2]*sx*.62)/100,roll:m.k==='roll'};
}
function accessories(g,art,x,y,w,h,layer,o,t){
 if(!art||!art.__dc8||!hasAccessories(o))return;
 const A=geometry(art,x,y,w,h);if(A.roll)return;
 const at=(p,s,fn)=>{g.save();g.translate(p[0],p[1]);g.scale(A.unit*s,A.unit*s);fn();g.restore()};
 if(layer==='back'){
  if(o.k==='cape'||o.k==='bluecape')at([A.neck[0]-A.unit*3,A.neck[1]-A.unit*12],1.05,()=>drawBack(g,o.k,t));
  else if(o.k==='wings')at([A.back[0]+A.unit*5,A.back[1]+A.unit*15],.85,()=>drawBack(g,o.k,t));
 }else{
  if(o.k==='backpack')at([A.back[0],A.back[1]+A.unit*15],.8,()=>drawBack(g,o.k,t));
  if(o.k&&o.k!=='none')at(A.neck,.8,()=>drawNeck(g,o.k,t));
  if(o.g&&o.g!=='none')at(A.eye,.72,()=>drawGlasses(g,o.g));
  if(o.h&&o.h!=='none')at([A.head[0],A.head[1]+A.unit*3],.72,()=>drawHat(g,o.h,t));
 }
}
function draw(g,art,x,y,w,h){
 if(!art)return;
 const o=dress(),t=(typeof G!=='undefined'&&G&&G.running)?(G.el||0):performance.now()/1000;
 g.save();try{g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  accessories(g,art,x,y,w,h,'back',o,t);g.drawImage(art,x,y,w,h);accessories(g,art,x,y,w,h,'front',o,t);
 }finally{g.restore()}
}
function icon(kind,it){
 if(it.id==='none')return null;
 const c=w2Canvas(96,96),x=c.getContext('2d');x.imageSmoothingEnabled=true;
 if(kind==='h'){x.translate(48,76);x.scale(1.65,1.65);drawHat(x,it.id,0)}
 else if(kind==='g'){x.translate(40,48);x.scale(2,2);drawGlasses(x,it.id)}
 else if(kind==='k'){
  if(it.id==='scarf'){x.translate(62,40);x.scale(1.8,1.8);drawNeck(x,it.id,0)}
  else if(it.id==='backpack'){x.translate(48,52);x.scale(1.7,1.7);drawBack(x,it.id,0)}
  else if(it.id==='wings'){x.translate(60,65);x.scale(.95,.95);drawBack(x,it.id,0)}
  else{x.translate(76,30);x.scale(1.05,1.05);drawBack(x,it.id,0)}
 }else return null;
 return c.toDataURL();
}
SPR.dc8={tag,render,base,player,activeId,draw,icon,defs:DEFS,landmarks:LAND};
})();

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
function pbBuild(im){const spr={};for(const k in PB.defs){spr[k]=pbCut(im,PB.defs[k]);if(PB_STARTERS.includes(k))SPR.dc8.tag(spr[k],k,'walk_0')}PB.spr=spr;PB.ready=true;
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
   x.drawImage(im,r[0],r[1],r[2],r[3],ox,r[1]-top,r[2],r[3]);map[k]=SPR.dc8.tag(c,d,k,[ox,r[1]-top,r[2],r[3]])}
  if(fd.roll){const r=fd.roll,c=w2Canvas(r[2],r[3]),x=c.getContext('2d');x.drawImage(im,r[0],r[1],r[2],r[3],0,0,r[2],r[3]);map.roll=SPR.dc8.tag(c,d,'roll')}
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


// ---------- vc8: articulated cave people and spear hunters ----------
// Pre-rendered from the original painted characters, with clean limb joints.
(function(){
const META={"person":{"w":174,"h":210,"start":0,"pad":44,"fw":196,"fh":224,"scale":0.75},"spear":{"w":300,"h":332,"start":16,"pad":75,"fw":338,"fh":362,"scale":0.75}},CW=338,CH=362,COLS=8;
const atlas=new Image();let ready=false;
atlas.onload=()=>{ready=true};
atlas.onerror=()=>{console.error('Cave people animation could not be loaded')};
atlas.src='assets-v2/chars/dc_cavemen_anim_v8.webp';
function draw(g,src,kind,x,y,w,h,phase,moving,mode){
 const m=META[kind];
 if(!ready||!m){g.drawImage(src,x,y,w,h);return}
 const cycle=((phase/(Math.PI*2))%1+1)%1;
 let f;
 if(mode==='stun')f=12;
 else if(mode==='air'||moving||mode==='dance')f=Math.floor(cycle*12)%12;
 else f=12+Math.floor(cycle*4)%4;
 f+=m.start;
 const sx=w/m.w/m.scale,sy=h/m.h/m.scale;
 g.drawImage(atlas,(f%COLS)*CW,Math.floor(f/COLS)*CH,m.fw,m.fh,x-m.pad/m.w*w,y-m.pad/m.h*h,m.fw*sx,m.fh*sy);
}
SPR.dc8Human={draw,ready:()=>ready};
})();

// ---------- vc9: articulated movement for every non-player creature ----------
(function(){
const TAU9=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
// hip height and horizontal positions of the legs, in normalized artwork coordinates.
const DEF={
 little_dino_1:{hip:.64,legs:[.41,.55],keep:[[.65,.60,1,1]],tail:[.32,.43,0],arms:[.69,.55,.86,.82]},
 little_dino_2:{hip:.65,legs:[.36,.50,.60,.70],tail:[.25,.43,0]},
 rival_trex_0:{hip:.62,legs:[.29,.54],tail:[.30,.47,0],arms:[.62,.48,.79,.73]},
 rival_trex_1:{hip:.62,legs:[.29,.54],tail:[.30,.47,0],arms:[.62,.48,.79,.73]},
 big_dino:{hip:.65,legs:[.31,.49],tail:[.26,.57,0],arms:[.62,.49,.77,.74]},
 critter_dodo:{hip:.77,legs:[.30,.56],arms:[.27,.40,.59,.75]},
 critter_lizard:{hip:.64,legs:[.21,.45,.57,.74],tail:[.20,.43,0]},
 critter_mammoth:{hip:.68,legs:[.13,.30,.46,.61],keep:[[.76,.60,1,1]]},
 critter_bug:{hip:.60,legs:[.20,.45,.70,.91],arms:[0,.40,.16,.72]},
 pet_babydino:{hip:.77,legs:[.28,.57],arms:[.65,.49,.94,.80]},
 pet_chick:{hip:.80,legs:[.37,.62],arms:[.20,.43,.55,.76]},
 pet_bug:{hip:.73,legs:[.22,.45,.72]},
 pet_bunny:{hip:.82,legs:[.32,.67]},
 npc_ranger:{hip:.64,legs:[.20,.59]},
 npc_person:{hip:.68,legs:[.39,.62]},
 silly:{hip:.65,legs:[.36,.61],arms:[.05,.20,.38,.55]},
 rexy:{hip:.65,legs:[.33,.50],tail:[.27,.55,0]},
 blue:{hip:.65,legs:[.39,.55],tail:[.34,.48,0]},
 rosie:{hip:.64,legs:[.36,.51],tail:[.30,.52,0]},
 bronto:{hip:.75,legs:[.37,.50,.62,.75],keep:[[0,.70,.28,1]]},
 sunny:{hip:.73,legs:[.32,.43,.55,.68],tail:[.24,.67,0]},
 purps:{hip:.72,legs:[.24,.36,.48,.62],tail:[.70,.48,1]},
 boss1:{hip:.82,legs:[.23,.38,.47,.60,.77],keep:[[.85,.78,1,1]]},
 boss2:{type:'fly'},
 boss3:{hip:.58,legs:[.28,.55],tail:[.30,.43,0]},
 boss4:{hip:.69,legs:[.23,.43,.61,.78],keep:[[.87,.65,1,1]]},
 boss5:{hip:.70,legs:[.22,.39,.49,.63],keep:[[.75,.60,1,1]]},
 boss6:{hip:.53,legs:[.21,.35,.49,.61],keep:[[.72,.45,1,1]]},
 boss7:{hip:.68,legs:[.47,.64],keep:[[0,.60,.38,1]],tail:[.78,.52,1],arms:[.20,.48,.40,.78]},
 boss8:{hip:.66,legs:[.45,.60],keep:[[0,.60,.39,1]],tail:[.73,.45,1],arms:[.18,.43,.40,.75]},
 boss9:{hip:.60,legs:[.34,.56],keep:[[0,.55,.29,1]],tail:[.67,.43,1],arms:[.08,.40,.28,.85]},
 boss10:{hip:.65,legs:[.33,.58],tail:[.72,.65,1]},
 boss11:{hip:.62,legs:[.41,.61],keep:[[0,.55,.34,1]],tail:[.70,.40,1],arms:[.12,.42,.35,.75]},
 boss12:{hip:.64,legs:[.45,.66],keep:[[0,.60,.36,1]],tail:[.78,.60,1]},
 boss13:{hip:.57,legs:[.43,.66],tail:[.73,.43,1]},
 boss14:{type:'swim'},
 boss15:{type:'fly'},
 boss16:{hip:.64,legs:[.35,.49,.67],keep:[[0,.60,.28,1]],tail:[.78,.55,1],arms:[0,.35,.29,.83]},
 boss17:{hip:.66,legs:[.23,.37,.51,.66],tail:[.77,.57,1]},
 boss18:{hip:.62,legs:[.55,.65,.77],keep:[[0,.55,.43,1]],tail:[.84,.40,1]},
 boss19:{hip:.62,legs:[.48,.65,.77],keep:[[0,.55,.44,1]],tail:[.84,.40,1]},
 boss20:{hip:.67,legs:[.44,.70],keep:[[0,.60,.34,1]],tail:[.84,.55,1],arms:[.15,.45,.36,.83]}
};

function canvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
function inside(poly,u,v){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>v)!==(b[1]>v)&&u<(b[0]-a[0])*(v-a[1])/(b[1]-a[1])+a[0])yes=!yes}return yes}
// WebGL renders smooth, continuous limb deformation; the main game remains a 2D canvas.
let GL=null,glFailed=false;
function glInit(){
 if(GL&&!GL.gl.isContextLost())return GL;
 if(glFailed)return null;
 try{
  const c=canvas(512,512),gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:true});
  if(!gl)throw new Error('WebGL unavailable');
  const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
  const vs=sh(gl.VERTEX_SHADER,'attribute vec2 pos;attribute vec2 uv;varying vec2 tuv;void main(){tuv=uv;gl_Position=vec4(pos,0.0,1.0);}');
  const fs=sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D tex;varying vec2 tuv;void main(){gl_FragColor=texture2D(tex,tuv);}');
  const pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  const ap=gl.getAttribLocation(pr,'pos'),au=gl.getAttribLocation(pr,'uv');
  gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,16,0);
  gl.enableVertexAttribArray(au);gl.vertexAttribPointer(au,2,gl.FLOAT,false,16,4*2);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0,0,0,0);
  GL={c,gl,pr,buf,generation:(GL?GL.generation+1:1)};
  c.addEventListener('webglcontextlost',e=>{e.preventDefault()});
  return GL;
 }catch(e){glFailed=true;return null}
}

const ARM={
 little_dino_1:{poly:[[.65,.52],[.75,.48],[.84,.55],[.86,.76],[.78,.82],[.70,.73],[.65,.65]],p:[.69,.55]},
 little_dino_2:null,
 rival_trex_0:{poly:[[.60,.49],[.68,.47],[.76,.57],[.77,.70],[.70,.72],[.63,.62]],p:[.63,.52]},
 rival_trex_1:{poly:[[.60,.49],[.68,.47],[.76,.57],[.77,.70],[.70,.72],[.63,.62]],p:[.63,.52]},
 big_dino:{poly:[[.61,.48],[.67,.47],[.75,.58],[.75,.73],[.68,.73],[.61,.61]],p:[.63,.51]},
 rexy:{poly:[[.61,.48],[.67,.47],[.76,.58],[.76,.73],[.68,.73],[.61,.61]],p:[.63,.51]},
 blue:{poly:[[.65,.40],[.73,.40],[.83,.57],[.82,.75],[.73,.75],[.65,.57]],p:[.69,.45]},
 rosie:{poly:[[.62,.48],[.69,.47],[.77,.59],[.77,.73],[.69,.73],[.62,.62]],p:[.65,.51]},
 critter_dodo:{poly:[[.25,.43],[.48,.40],[.61,.51],[.59,.68],[.43,.76],[.26,.69]],p:[.48,.46]},
 pet_babydino:{poly:[[.65,.50],[.75,.48],[.94,.61],[.94,.77],[.72,.77],[.64,.65]],p:[.69,.54]},
 pet_chick:{poly:[[.20,.48],[.43,.43],[.55,.53],[.51,.72],[.30,.75],[.19,.65]],p:[.46,.49]},
 silly:{poly:[[.43,.27],[.57,.27],[.77,.39],[.99,.43],[.99,.55],[.72,.53],[.48,.43]],p:[.50,.32]},
 boss3:{poly:[[.65,.40],[.72,.40],[.78,.49],[.77,.62],[.68,.62],[.63,.51]],p:[.68,.43]},
 boss7:{poly:[[.34,.47],[.43,.49],[.42,.65],[.34,.77],[.20,.77],[.21,.64]],p:[.39,.50]},
 boss8:{poly:[[.34,.43],[.42,.46],[.39,.62],[.34,.73],[.20,.73],[.20,.60],[.28,.51]],p:[.38,.47]},
 boss9:{poly:[[.25,.43],[.34,.48],[.29,.65],[.25,.83],[.06,.84],[.07,.65],[.17,.52]],p:[.29,.47]},
 boss11:{poly:[[.30,.42],[.39,.45],[.34,.60],[.25,.73],[.12,.73],[.14,.59],[.23,.49]],p:[.34,.46]},
 boss12:{poly:[[.30,.47],[.37,.48],[.35,.65],[.30,.76],[.18,.76],[.19,.62]],p:[.33,.50]},
 boss16:{poly:[[.29,.36],[.38,.39],[.30,.55],[.20,.80],[.02,.83],[.02,.65],[.15,.48]],p:[.32,.40]},
 boss18:{poly:[[.34,.43],[.42,.45],[.39,.61],[.34,.75],[.25,.75],[.28,.57]],p:[.38,.46]},
 boss19:{poly:[[.36,.42],[.44,.44],[.40,.59],[.36,.76],[.27,.79],[.28,.60]],p:[.40,.45]},
 boss20:{poly:[[.31,.44],[.39,.47],[.35,.65],[.28,.82],[.15,.82],[.17,.63]],p:[.34,.48]}
};

// Keep small forelimbs attached to the torso; only broad wings and fins are separated below.
for(const k of Object.keys(ARM))if(!['critter_dodo','pet_chick'].includes(k))delete ARM[k];

const rigs=new WeakMap();
const FRAMES=12;
let cachePixels=0;
const frameCache=new Map();
const MAX_CACHE=7*1024*1024;

function build(src,key){
 let byKey=rigs.get(src);if(!byKey){byKey={};rigs.set(src,byKey)}
 if(byKey[key])return byKey[key];
 const def=DEF[key]||{hip:.68,legs:[.35,.60]};
 const sw=src.width,sh=src.height,tiny=Math.max(sw,sh)<40;
 const sc=tiny?6:Math.min(1,240/Math.max(sw,sh));
 const w=Math.max(2,Math.round(sw*sc)),h=Math.max(2,Math.round(sh*sc));
 const base=canvas(w,h),bx=base.getContext('2d',{willReadFrequently:true});
 bx.imageSmoothingEnabled=!tiny;bx.drawImage(src,0,0,w,h);
 const p=bx.getImageData(0,0,w,h).data,N=w*h;
 // -1 transparent, -2 stationary body, >=0 movable part.
 const labels=new Int16Array(N).fill(-1);
 const parts=[];
 const add=(type,px,py,extra={})=>{parts.push(Object.assign({type,px,py},extra));return parts.length-1};
 for(let n=0;n<N;n++)if(p[n*4+3]>0)labels[n]=-2;

 if(def.type==='fly'){
  const left=[[0,0],[.60,0],[.60,.10],[.55,.22],[.49,.34],[.43,.43],[.36,.52],[.29,.59],[.25,.49],[.19,.32],[.10,.17],[0,.12]];
  const right=[[.60,0],[1,0],[1,.20],[.91,.25],[.82,.34],[.73,.43],[.66,.43],[.60,.32]];
  const a=add('wing',.43*w,.46*h,{side:-1}),b=add('wing',.65*w,.34*h,{side:1});
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=j*w+i;if(labels[n]!==-2)continue;const u=(i+.5)/w,v=(j+.5)/h;
   if(inside(left,u,v))labels[n]=a;else if(inside(right,u,v))labels[n]=b;}
 }else if(def.type==='swim'){
  const tail=add('swimTail',.72*w,.35*h);
  const front=add('fin',.43*w,.55*h,{side:1}),rear=add('fin',.65*w,.50*h,{side:-1});
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=j*w+i;if(labels[n]!==-2)continue;const u=(i+.5)/w,v=(j+.5)/h;
   if(u>.72)labels[n]=tail;
   else if(v>.55&&u>.30&&u<.535)labels[n]=front;
   else if(v>.50&&u>=.535&&u<=.72)labels[n]=rear;
  }
 }else{
  const hip=Math.round(h*def.hip),legs=def.legs;
  const ids=legs.map((u,k)=>{
   let phase;
   if(legs.length===4)phase=[0,Math.PI,Math.PI,0][k];
   else if(legs.length===2)phase=k*Math.PI;
   else phase=(k%2)*Math.PI;
   return add('leg',u*w,hip,{phase,bottom:h-1});
  });
  const arm=ARM[key];
  let armId=-1;
  if(arm)armId=add('arm',arm.p[0]*w,arm.p[1]*h);
  const kept=(u,v)=>{
   if((def.keep||[]).some(r=>u>=r[0]&&v>=r[1]&&u<=r[2]&&v<=r[3]))return true;
   if(def.tail){const [tx,ty,side]=def.tail;if((side===0&&u<tx*.65)||(side===1&&u>tx+(1-tx)*.35))return true}
   return false;
  };
  const allowed=(i,j)=>{
   if(i<0||j<hip||i>=w||j>=h)return false;
   const n=j*w+i;if(labels[n]===-1)return false;
   const u=(i+.5)/w,v=(j+.5)/h;
   if(kept(u,v))return false;
   if(arm&&inside(arm.poly,u,v))return false;
   return true;
  };
  const queue=new Int32Array(N);let qh=0,qt=0;
  legs.forEach((u,k)=>{
   for(const v of (def.seedRows||[.76,.80,.84,.88])){
    if(v<def.hip+.03)continue;
    let best=-1,bd=Infinity;const cx=u*w,cy=v*h;
    for(let j=Math.max(hip,Math.floor(cy-h*.04));j<Math.min(h,Math.ceil(cy+h*.04));j++)
     for(let i=Math.max(0,Math.floor(cx-w*.045));i<Math.min(w,Math.ceil(cx+w*.045));i++){
      if(!allowed(i,j)||p[(j*w+i)*4+3]<80)continue;
      const d=((i-cx)/w)**2+((j-cy)/h)**2;
      if(d<bd){bd=d;best=j*w+i}
     }
    if(best>=0&&labels[best]===-2){labels[best]=ids[k];queue[qt++]=best}
   }
  });
  while(qh<qt){const n=queue[qh++],i=n%w,j=(n/w)|0,l=labels[n];
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;
    const x=i+dx,y=j+dy;if(!allowed(x,y))continue;const m=y*w+x;
    if(labels[m]===-2){labels[m]=l;queue[qt++]=m}
   }
  }
  if(arm)for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=j*w+i;if(labels[n]!==-1&&inside(arm.poly,(i+.5)/w,(j+.5)/h))labels[n]=armId}
  ids.forEach(id=>{
   let sum=0,count=0,bottom=hip;
   for(let j=hip;j<h;j++)for(let i=0;i<w;i++)if(labels[j*w+i]===id){
    bottom=Math.max(bottom,j);
    if(j<hip+Math.max(2,(h-hip)*.22)){sum+=i;count++}
   }
   if(count)parts[id].px=sum/count;
   parts[id].bottom=Math.max(bottom,hip+h*.1);
  });
  if(def.tail){
   const [tx,ty,side]=def.tail;
   const tid=add('tail',tx*w,ty*h,{side});
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=j*w+i;if(labels[n]!==-2)continue;const u=(i+.5)/w;
    if(side===0?u<tx:u>tx)labels[n]=tid;
   }
  }
 }

 // Separate layers keep neighbouring legs crisp instead of stretching pixels between them.
 const P=parts.length;
 const layerImages=[];
 const bodyIm=bx.createImageData(w,h);bodyIm.data.set(p);
 for(let k=0;k<P;k++)layerImages.push(bx.createImageData(w,h));
 for(let n=0;n<N;n++){
  const l=labels[n];if(l<0)continue;
  for(let c=0;c<4;c++){layerImages[l].data[n*4+c]=p[n*4+c];bodyIm.data[n*4+c]=0}
 }
 // Add overlap beneath adjoining body pixels to close the joints.
 const overlap=Math.max(2,Math.round(h*.055));
 parts.forEach((pt,k)=>{
  const d=layerImages[k].data;
  if(pt.type==='leg'){
   const hip=Math.round(h*def.hip);
   for(let i=0;i<w;i++){
    let attached=false;
    for(let j=hip;j<Math.min(h,hip+3);j++)if(labels[j*w+i]===k)attached=true;
    if(attached){
     for(let j=hip-1;j>=Math.max(0,hip-overlap);j--){
      const n=j*w+i;if(labels[n]!==-2)break;
      for(let c=0;c<4;c++)d[n*4+c]=p[n*4+c];
     }
    }
   }
  }
 });
 // Include a narrow border of the body around arms, tails, wings and fins.
 parts.forEach((pt,k)=>{
  if(pt.type==='leg')return;
  const d=layerImages[k].data,rad=Math.max(1,Math.round(h*.025));
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const n=j*w+i;if(labels[n]!==-2)continue;
   let near=false;
   for(const [dx,dy] of [[rad,0],[-rad,0],[0,rad],[0,-rad]]){
    const x=i+dx,y=j+dy;
    if(x>=0&&y>=0&&x<w&&y<h&&labels[y*w+x]===k){near=true;break}
   }
   if(near)for(let c=0;c<4;c++)d[n*4+c]=p[n*4+c];
  }
 });

 const layers=[];
 const makeLayer=(im,k)=>{
  const d=im.data;let x0=w,y0=h,x1=-1,y1=-1;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]){
   if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j;
  }
  if(x1<0)return;
  x0=Math.max(0,x0-1);y0=Math.max(0,y0-1);x1=Math.min(w-1,x1+1);y1=Math.min(h-1,y1+1);
  const full=canvas(w,h);full.getContext('2d').putImageData(im,0,0);
  layers.push({full,k,x0,y0,x1:x1+1,y1:y1+1});
 };
 const order=[];
 parts.forEach((pt,k)=>{if(pt.type!=='arm')order.push(k)});
 order.push(-1);
 parts.forEach((pt,k)=>{if(pt.type==='arm')order.push(k)});
 for(const k of order)makeLayer(k<0?bodyIm:layerImages[k],k);

 // Pack layers into one texture.
 const atlasW=Math.max(w,256)+4;
 let ax=2,ay=2,rowH=0;
 for(const l of layers){
  const lw=l.x1-l.x0,lh=l.y1-l.y0;
  if(ax+lw+2>atlasW){ax=2;ay+=rowH+4;rowH=0}
  l.ax=ax;l.ay=ay;ax+=lw+4;rowH=Math.max(rowH,lh);
 }
 const atlas=canvas(atlasW,ay+rowH+2),at=atlas.getContext('2d');
 const verts=[],indices=[];
 for(const l of layers){
  const lw=l.x1-l.x0,lh=l.y1-l.y0;
  at.drawImage(l.full,l.x0,l.y0,lw,lh,l.ax,l.ay,lw,lh);
  l.full.width=0;l.full.height=0;
  const nx=l.k<0?1:Math.max(2,Math.ceil(lw/w*20));
  const ny=l.k<0?1:Math.max(2,Math.ceil(lh/h*24));
  const start=verts.length,pt=l.k<0?null:parts[l.k];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const X=l.x0+lw*i/nx,Y=l.y0+lh*j/ny,u=X/w,v=Y/h;
   const weights=new Float32Array(P);
   if(pt){
    let wt=1;
    if(pt.type==='leg')wt=smooth(def.hip,def.hip+.10,v);
    else if(pt.type==='arm')wt=smooth(.015,.15,Math.hypot((u-pt.px/w)*w/h,v-pt.py/h));
    else if(pt.type==='tail')wt=smooth(0,.20,pt.side===0?pt.px/w-u:u-pt.px/w);
    else if(pt.type==='wing')wt=smooth(.01,.22,Math.hypot(u-pt.px/w,v-pt.py/h));
    else if(pt.type==='fin')wt=smooth(pt.py/h,pt.py/h+.16,v);
    else if(pt.type==='swimTail')wt=smooth(.72,.98,u);
    weights[l.k]=wt;
   }
   verts.push({u,v,weights,tu:(l.ax+lw*i/nx)/atlas.width,tv:(l.ay+lh*j/ny)/atlas.height});
  }
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const a=start+j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;
   indices.push(a,c,b,b,c,d);
  }
 }
 const max=key.startsWith('boss')?240:180;
 const rs=Math.min(tiny?6:1,max/Math.max(sw,sh));
 const rw=Math.max(2,Math.round(sw*rs)),rh=Math.max(2,Math.round(sh*rs));
 const padX=Math.ceil(rw*.22),padY=Math.ceil(rh*.28);
 const rig={w,h,parts,def,key,base:atlas,verts,indices:new Uint16Array(indices),rw,rh,padX,padY,
   data:new Float32Array(verts.length*4),texture:null,generation:0};
 byKey[key]=rig;return rig;
}

function deform(r,phase){
 const W=r.w,H=r.h,s=Math.sin(phase),co=Math.cos(phase);
 const fw=r.rw+2*r.padX,fh=r.rh+2*r.padY;
 const transforms=r.parts.map(pt=>{
  if(pt.type==='leg'){
   const ph=phase+pt.phase,sn=Math.sin(ph),cs=Math.cos(ph);
   const len=Math.max(H*.12,pt.bottom-pt.py);
   const stride=Math.min(W*.12,len*.48);
   return {dx:sn*stride,dy:-Math.max(0,cs)*Math.min(H*.075,len*.23)};
  }
  let angle=0;
  if(pt.type==='arm')angle=s*.32;
  else if(pt.type==='tail')angle=s*.13;
  else if(pt.type==='wing')angle=pt.side*s*.36;
  else if(pt.type==='fin')angle=pt.side*s*.48;
  else if(pt.type==='swimTail')angle=s*.32;
  return {angle,c:Math.cos(angle),s:Math.sin(angle)};
 });
 for(let i=0;i<r.verts.length;i++){
  const vt=r.verts[i],X=vt.u*W,Y=vt.v*H;
  let dx=0,dy=0;
  for(let k=0;k<r.parts.length;k++){
   const wt=vt.weights[k];if(!wt)continue;
   const pt=r.parts[k],t=transforms[k];
   if(pt.type==='leg'){dx+=t.dx*wt;dy+=t.dy*wt}
   else{
    // Weighted rotation avoids collapsing the limb between two poses.
    const a=t.angle*wt,c=Math.cos(a),sn=Math.sin(a),rx=X-pt.px,ry=Y-pt.py;
    dx+=c*rx-sn*ry-rx;dy+=sn*rx+c*ry-ry;
   }
  }
  const px=r.padX+(X+dx)/W*r.rw,py=r.padY+(Y+dy)/H*r.rh;
  r.data[i*4]=px/fw*2-1;
  r.data[i*4+1]=1-py/fh*2;
  r.data[i*4+2]=vt.tu;r.data[i*4+3]=vt.tv;
 }
}

function renderFrame(r,src,f){
 const g=glInit();if(!g)return null;
 const gl=g.gl,fw=r.rw+2*r.padX,fh=r.rh+2*r.padY;
 if(g.c.width<fw||g.c.height<fh){g.c.width=Math.max(g.c.width,fw);g.c.height=Math.max(g.c.height,fh)}
 gl.viewport(0,0,g.c.width,g.c.height);
 // Keep the rendered frame in the upper-left corner by adjusting clip coordinates.
 deform(r,f/FRAMES*TAU9);
 const data=r.data;
 for(let i=0;i<data.length;i+=4){
  const px=(data[i]+1)*.5*fw,py=(1-data[i+1])*.5*fh;
  data[i]=px/g.c.width*2-1;
  data[i+1]=1-py/g.c.height*2;
 }
 if(!r.texture||r.generation!==g.generation){
  r.texture=gl.createTexture();r.generation=g.generation;
  gl.bindTexture(gl.TEXTURE_2D,r.texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,r.base);
 }else gl.bindTexture(gl.TEXTURE_2D,r.texture);
 gl.clear(gl.COLOR_BUFFER_BIT);
 gl.bindBuffer(gl.ARRAY_BUFFER,g.buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
 if(!r.indexBuffer||r.indexGeneration!==g.generation){
  r.indexBuffer=gl.createBuffer();r.indexGeneration=g.generation;
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,r.indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,r.indices,gl.STATIC_DRAW);
 }else gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,r.indexBuffer);
 gl.drawElements(gl.TRIANGLES,r.indices.length,gl.UNSIGNED_SHORT,0);
 const out=canvas(fw,fh),x=out.getContext('2d');
 x.drawImage(g.c,0,0,fw,fh,0,0,fw,fh);
 return out;
}

// CPU fallback for devices without WebGL. It uses the same limb deformation.
function fallbackFrame(r,f){
 const fw=r.rw+2*r.padX,fh=r.rh+2*r.padY;
 const out=canvas(fw,fh),x=out.getContext('2d');
 deform(r,f/FRAMES*TAU9);
 const pts=[];
 for(let i=0;i<r.verts.length;i++)pts.push([(r.data[i*4]+1)*.5*fw,(1-r.data[i*4+1])*.5*fh]);
 for(let j=0;j<r.indices.length;j+=3){
  const ia=r.indices[j],ib=r.indices[j+1],ic=r.indices[j+2];
  const a=r.verts[ia],b=r.verts[ib],c=r.verts[ic];
  const A=pts[ia],B=pts[ib],C=pts[ic];
  const ax=a.tu*r.base.width,ay=a.tv*r.base.height,bx=b.tu*r.base.width,by=b.tv*r.base.height,cx=c.tu*r.base.width,cy=c.tv*r.base.height;
  const den=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
  const m11=((B[0]-A[0])*(cy-ay)-(C[0]-A[0])*(by-ay))/den;
  const m12=((B[1]-A[1])*(cy-ay)-(C[1]-A[1])*(by-ay))/den;
  const m21=((bx-ax)*(C[0]-A[0])-(cx-ax)*(B[0]-A[0]))/den;
  const m22=((bx-ax)*(C[1]-A[1])-(cx-ax)*(B[1]-A[1]))/den;
  const mx=(A[0]+B[0]+C[0])/3,my=(A[1]+B[1]+C[1])/3;
  x.save();x.beginPath();
  [A,B,C].forEach((p,k)=>{const dx=p[0]-mx,dy=p[1]-my,l=Math.hypot(dx,dy)||1;const X=p[0]+dx/l*.6,Y=p[1]+dy/l*.6;if(k)x.lineTo(X,Y);else x.moveTo(X,Y)});
  x.closePath();x.clip();
  x.transform(m11,m12,m21,m22,A[0]-m11*ax-m21*ay,A[1]-m12*ax-m22*ay);
  x.drawImage(r.base,0,0);x.restore();
 }
 return out;
}

function frame(r,src,f){
 let entry=frameCache.get(r);
 if(!entry){entry=new Array(FRAMES);frameCache.set(r,entry)}
 else{frameCache.delete(r);frameCache.set(r,entry)}
 if(entry[f])return entry[f];
 let c=null;
 try{c=renderFrame(r,src,f)}catch(e){glFailed=true;GL=null}
 if(!c)c=fallbackFrame(r,f);
 entry[f]=c;cachePixels+=c.width*c.height;
 while(cachePixels>MAX_CACHE&&frameCache.size>1){
  const first=frameCache.keys().next().value,old=frameCache.get(first);
  for(const im of old)if(im){cachePixels-=im.width*im.height;im.width=0;im.height=0}
  frameCache.delete(first);
 }
 return c;
}

function draw(g,src,key,x,y,w,h,phase,moving=true){
 if(!src)return false;
 if(!moving){g.drawImage(src,x,y,w,h);return false}
 let r,c;
 try{
  r=build(src,key);
  const f=((Math.floor((((phase/TAU9)%1)+1)%1*FRAMES)%FRAMES)+FRAMES)%FRAMES;
  c=frame(r,src,f);
 }catch(e){g.drawImage(src,x,y,w,h);return false}
 g.drawImage(c,x-r.padX/r.rw*w,y-r.padY/r.rh*h,c.width/r.rw*w,c.height/r.rh*h);
 return true;
}
SPR.dc9={draw,build,DEF,active:false,state:null};
})();


// Gameplay-only routing; menus and HUD icons retain their original artwork.
(function(){
const A=SPR.dc9,motions=new WeakMap();
const now=()=>typeof G!=='undefined'&&G?(G.el||0):0;
function motion(o){
 if(!o)return {moving:true,seed:0};
 const t=now(),x=Number.isFinite(o.x)?o.x:(o.hx||0);
 let m=motions.get(o);
 if(!m){m={x,t,last:-10,seed:Math.abs(Math.round(x*7))%17*.37};motions.set(o,m)}
 if(t!==m.t){
  if(Math.abs(x-m.x)>.015)m.last=t;
  m.x=x;m.t=t;
 }
 const moving=Math.abs(o.vx||0)>.025||(t-m.last<.12)||!!o.air;
 return {moving,seed:m.seed};
}
function identify(c){
 if(!c)return null;
 if(c.__w2BossIdx!=null)return 'boss'+(c.__w2BossIdx+1);
 if(SPR.dodo===c)return 'critter_dodo';
 if(SPR.liz===c)return 'critter_lizard';
 if(SPR.mammoth===c)return 'critter_mammoth';
 if(SPR.bug===c)return 'critter_bug';
 if(SPR.ranger===c)return 'npc_ranger';
 if(Array.isArray(SPR.rival)&&SPR.rival.includes(c))return 'rival_trex_0';
 if(Array.isArray(SPR.bigDino)&&SPR.bigDino.includes(c))return 'big_dino';
 if(Array.isArray(SPR.little))for(let i=0;i<SPR.little.length;i++)if(SPR.little[i]&&SPR.little[i].includes(c))return 'little_dino_'+(i%2+1);
 if(Array.isArray(SPR.dino))for(let i=0;i<SPR.dino.length;i++)if(SPR.dino[i]&&SPR.dino[i].includes(c))return PB_STARTERS[i%6];
 if(Array.isArray(SPR.person))for(const p of SPR.person)if(p&&p.includes(c))return 'npc_person';
 return null;
}
function phase(o,boss){
 const m=motion(o),speed=Math.abs(o&&o.vx||0);
 const rate=boss?8:Math.min(16,10+speed*1.5);
 return now()*rate+m.seed;
}
function paint(g,src,key,x,y,w,h,o,force){
 if(!src||!key)return false;
 if(o===undefined)o=A.state;
 const def=A.DEF[key]||{};
 let moving=force!=null?force:(o?motion(o).moving:true);
 if(def.type==='fly'||def.type==='swim')moving=!(o&&o.gone&&false);
 if(!moving){g.drawImage(src,x,y,w,h);return true}
 const ok=A.draw(g,src,key,x,y,w,h,phase(o,key.startsWith('boss')),true);
 if(ok&&A.stats){A.stats[key]=(A.stats[key]||0)+1}
 return true;
}
function at(o,fn){
 const prev=A.state,pa=A.active;
 A.state=o||null;A.active=true;
 try{return fn()}finally{A.state=prev;A.active=pa}
}
Object.assign(A,{motion,identify,phase,paint,at});
})();
