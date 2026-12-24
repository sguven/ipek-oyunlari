# generates zeka/index.html: the jigsaw pictures and sound engine are taken from the Coloring Book (single source)
import re,os
D=os.path.dirname(os.path.abspath(__file__));B=open(os.path.join(D,'../boyama/index.html')).read().split('\n')
def block(a,b):
    i=next(k for k,l in enumerate(B) if l.startswith(a));j=next(k for k,l in enumerate(B) if k>i and l.startswith(b))
    return '\n'.join(B[i:j+1])
pics=block('const R=(x,y,w,h,rx,c)','const PMAP')
pics=re.sub(r'\bG\(','Gp(',pics).replace('const G=(points,c)','const Gp=(points,c)').replace('const Gp=(points,c)','const Gp=(points,c)')
audio=block('const VOICE={tr:null','const boop')
s=open(os.path.join(D,'src.html')).read().replace('@@PICS@@',pics).replace('@@AUDIO@@',audio)
# the "all games" button block (tools/oyunlar-dugmesi.js) is carried over from the current page
O=os.path.join(D,'index.html')
m=re.search(r'<!-- oyunlar-dugmesi:basla[\s\S]*?oyunlar-dugmesi:bitti -->\n?',open(O).read()) if os.path.exists(O) else None
if m and 'oyunlar-dugmesi:basla' not in s:s=s.replace('</body>',m.group(0)+'</body>')
open(O,'w').write(s)
