# 빌드할 때마다 (cap add android 직후) 아이콘·버전을 맞춰요
import os,re
from PIL import Image
RUN=int(os.environ.get("RUN_NUMBER","1"))
root="android/app/src/main/res"
src=Image.open("../icon-512.png").convert("RGBA")
dens={"mdpi":1,"hdpi":1.5,"xhdpi":2,"xxhdpi":3,"xxxhdpi":4}
n=0
for d,sc in dens.items():
    folder=f"{root}/mipmap-{d}"
    if not os.path.isdir(folder):continue
    full=int(48*sc);fg=int(108*sc)
    for name in os.listdir(folder):
        if not name.endswith(".png"):continue
        path=f"{folder}/{name}"
        if "foreground" in name:
            can=Image.new("RGBA",(fg,fg),(0,0,0,0));s=int(fg*0.62)
            ic=src.resize((s,s),Image.LANCZOS);can.paste(ic,((fg-s)//2,(fg-s)//2),ic);can.save(path)
        else:
            src.resize((full,full),Image.LANCZOS).save(path)
        n+=1
print("icons patched:",n)
p=f"{root}/values/ic_launcher_background.xml"
if os.path.exists(p):
    open(p,"w").write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#FF7A45</color>\n</resources>\n');print("bg color set")
g="android/app/build.gradle"
s=open(g).read()
s2=re.sub(r"versionCode\s+\d+",f"versionCode {RUN}",s)
s2=re.sub(r'versionName\s+"[^"]*"',f'versionName "1.0.{RUN}"',s2)
assert s2!=s,"build.gradle patch failed"
open(g,"w").write(s2);print("versionCode",RUN)

# 고정 서명 키 직접 지정 (빌드 때마다 같은 키로 서명해야 덮어 설치가 돼요)
s=open(g).read()
blk='''
    signingConfigs {
        debug {
            storeFile file("../../debug.keystore")
            storePassword "android"
            keyAlias "androiddebugkey"
            keyPassword "android"
        }
    }
'''
assert "android {" in s
s=s.replace("android {","android {"+blk,1)
open(g,"w").write(s);print("signingConfig injected")
