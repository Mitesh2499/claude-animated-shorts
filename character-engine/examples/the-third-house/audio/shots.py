"""word times -> shots.json, src/words.json, src/voice.json"""
import json,sys
D=sys.argv[1]; m=json.load(open(D+"/audio/marks_all.json")); W=json.load(open(D+"/audio/words.json",encoding="utf8"))
w=lambda k,s:next(x[0] for x in W if x[3]==k and x[2].lower().startswith(s.lower()))
no=lambda k:m[k+"_no"]
S=[("street",w("p1","Seven")-.08,"wide","The street in space: eight planet houses, the Sun as a lamp, the boy with a lantern","the whole idea in one picture",{}),
("seven",w("p1","Let's")-.1,"cutaway","Eight doors; seven turn red one after the other, number three stays lit","the threat, and the first clue",{"red":m["seven"]}),
("knock",m["mer"]-.1,"medium","The boy knocks at a big door, three times","we go with him",{"k":m["knock1"]}),
("merc",w("mer","degrees")-.06,"cutaway","Mercury's house races round the lamp","88 days a year, shown not said",{"hot":w("mer","Four")}),
("hot",w("mer","Minus")-.1,"close","Boy melting in orange light, 430 degrees","what day means there",{"day":w("mer","degrees")}),
("cold",m["ven"]-.1,"medium","Same boy, frozen blue, shaking, minus 180","what night means there",{"night":w("mer","hundred")+3.3 if False else w("mer","Minus")+.3,"no":no("mer")}),
("venus",w("ven","An")-.1,"wide","The golden, prettiest house; the boy is in love with it","the trap",{}),
("oven",m["ear"]-.1,"medium","The door swings open: fire light blasts him","the joke: an oven",{"blast":m["blast"],"no":no("ven")}),
("three",m["mar"]-.32,"wide","An ordinary blue house with a Moon as porch light slides past, he does not look","THE CLUE. Must be clearly seen",{"keep":w("ear","Keep")}),
("mars",w("mar","and")-.07,"wide","Rust red house, volcano, dry river","next door",{}),
("nobody",m["jup"]-.1,"medium","He knocks, dust falls, nobody comes","loneliness starts",{"k":m["mknock"],"no":no("mar")}),
("jupiter",w("jup","wider")-.08,"wide","A house as big as the sky, he is an ant","scale",{}),
("storm",m["sat"]-.1,"cutaway","The red storm with our whole world in front of it","comparison as a picture",{"earth":w("jup","our"),"no":no("jup")}),
("saturn",w("sat","no")-.06,"wide","Rings glitter like jewels","wonder",{}),
("floor",m["ura"]-.1,"medium","He falls through clouds: there is no floor","second joke",{"no":no("sat")}),
("uranus",w("ura","One")-.1,"wide","The house tips over on its side","the fact as slapstick",{"tip":m["tip"]}),
("night",m["nep"]-.1,"medium","He waits in the dark; the years count to 42 and he grows a beard","42 years felt",{"count":w("ura","lasts"),"end":w("ura","years")+.3,"no":no("ura")}),
("neptune",w("nep","hundred")-.08,"wide","Last house, howling wind","end of the street",{}),
("year",w("nep","No")-.1,"cutaway","Earth runs 165 rounds while Neptune crawls","one year = 165",{"n":w("nep","hundred")}),
("cake",no("nep")-.42,"medium","A birthday cake; the wind blows the candle out","the saddest fact",{"puff":m["puff"]}),
("tired",m["t1"]-.15,"close","Close on his tired face, NOT HOME a last time","lowest point",{"no":no("nep")}),
("end",47.15,"wide","The road ends. Only dark. The row at the top still has one question mark","no way on",{}),
("turn",m["d1"]-.55,"medium","Silence. Then he turns round","the turn",{"spin":w("t2","turn")}),
("dot",m["d2"]-.25,"wide","Black; one tiny pale blue dot, dead centre","the photo of 1990",{"dot":w("d1","pale")-.45}),
("past",m["k1"]-.18,"cutaway","The dot grows into the blue house we walked past","recognition",{"grow":w("d2","house")}),
("air",m["k2"]-.17,"medium","Water, wind, petals; he breathes","relief",{"water":w("k1","water"),"air":w("k1","air")}),
("kitchen",m["e1"]-.2,"close","A kitchen, a pot with steam, two plates","the heart of the story",{"pot":w("k2","kitchen")}),
("search",m["e2"]-.2,"wide","The whole street again, seven crosses, one light","what we did",{"x":w("e1","whole")}),
("stand",m["T"],"medium","He stands on the Earth, lantern set down","the last line as a picture",{"on":w("e2","standing"),"k":m["endknock"]})]
L=[]
for k in dict.fromkeys(x[3] for x in W):
    q=[x for x in W if x[3]==k]; L.append([round(q[0][0],2),round(q[-1][1],2),"narrator"," ".join(x[2] for x in q)])
fps=30; N=round(m["T"]*fps); json.dump({"title":"The Third House","idea":"Eight houses stand on one street and we need a home. We hurry past number three, and only see it from the far end of the road.","music_file":"audio/music.m4a","fps":fps,"frames":N,"lines":L,"shots":[dict(id=a,to=round(b,3),size=s,see=c,why=d,cues={k:round(v,3) for k,v in q.items()}) for a,b,s,c,d,q in S]},open(D+"/shots.json","w",encoding="utf8"),ensure_ascii=False,indent=1)
json.dump(W,open(D+"/src/words.json","w",encoding="utf8")); json.dump({"hz":60,"o":[0,0],"w":[0,0],"who":[]},open(D+"/src/voice.json","w"))
