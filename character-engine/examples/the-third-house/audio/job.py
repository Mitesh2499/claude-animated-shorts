import json,sys
D=sys.argv[1]
T=dict(p1="There are eight houses on our street. Seven of them would kill you. Let's knock.",
mer="Mercury. Four hundred and thirty degrees by day. Minus a hundred and eighty by night. Not home.",
ven="Venus. Pretty outside. An oven inside. Not home.",
ear="Number three? You see it every day. Keep walking.",
mar="Mars. Dry riverbeds, and no one answers. Not home.",
jup="Jupiter. A storm, wider than our whole world. Not home.",
sat="Saturn. All jewels, no floor. Not home.",
ura="Uranus. Fell on its side. One night at the pole lasts forty-two years. Not home.",
nep="Neptune. One year is a hundred and sixty-five of ours. No one would ever see a first birthday. Not home.",
t1="No more doors.",t2="So, we turn around.",
d1="And there, in all that black, is one pale blue dot.",d2="The house we walked past.",
k1="It has water. It has air.",k2="Your mother's kitchen is in that dot.",
e1="We searched the whole street for a home.",e2="We were standing on it.")
json.dump(dict(voice="af_heart",lang="a",speed=.92,whisperLang="en",whisper="small",items=[dict(text=t,out=f"{D}/audio/voice/{k}.wav") for k,t in T.items()]),open(D+"/audio/job.json","w"),indent=1)
