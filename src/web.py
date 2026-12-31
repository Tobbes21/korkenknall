# Baut docs/ (Web-App für GitHub Pages) aus ../index.html. Vorher build.sh ausführen.
import re,os,shutil
os.chdir(os.path.dirname(os.path.abspath(__file__)));O='../docs/'
h=open('../index.html').read()
U="unicode-range:U+0100-02BA,U+1E00-1E9F,U+1EF2-1EFF,U+2C60-2C7F,U+A720-A7FF;"
ff=''.join('@font-face{font-family:"%s";font-weight:%s;font-display:swap;src:url(%s) format("woff2");%s}\n'%x for x in [("Bagel Fat One","400","bagel-ext.woff2",U),("Bagel Fat One","400","bagel.woff2","unicode-range:U+0000-00FF,U+2000-206F;"),("Figtree","300 900","figtree-ext.woff2",U),("Figtree","300 900","figtree.woff2","unicode-range:U+0000-00FF,U+2000-206F;")])
h,n=re.subn(r'<link rel="stylesheet" href="https://fonts[^>]*>\n<style>\n',lambda m:'<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" href="icon-192.png">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="robots" content="noindex">\n<style>\n'+ff,h);assert n==1
h,n=re.subn(r'<meta name="claude:search"[^>]*>\n','',h);assert n==1
a="</script>\n</body>";assert h.count(a)==1
h=h.replace(a,"if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});\n"+a)
open(O+'index.html','w').write(h)
for f in('sw.js','manifest.webmanifest'):shutil.copy(f,O)
open(O+'.nojekyll','w').close()
