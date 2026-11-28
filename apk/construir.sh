#!/bin/sh
# Gera o APK. Uso pessoal: leva as imagens de outros autores e o conteúdo dos livros. Não distribuir.
set -e
cd "$(dirname "$0")"
VERSAO=${VERSAO:-1}
export JAVA_HOME="$HOME/Android/jdk-21"; PATH="$JAVA_HOME/bin:$PATH"
BT="$HOME/Android/Sdk/build-tools/36.0.0"; JAR="$HOME/Android/Sdk/platforms/android-36/android.jar"
rm -rf build; mkdir -p build/classes build/dex
python3 montar-site.py
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -o build/base.apk -I "$JAR" --manifest AndroidManifest.xml -A build/assets --min-sdk-version 30 --target-sdk-version 36 --version-code "$VERSAO" --version-name "1.$VERSAO" build/res.zip
javac -Xlint:-options -encoding utf-8 --release 11 -classpath "$JAR" -d build/classes src/br/escudo/mestre/*.java
"$BT/d8" --release --min-api 30 --lib "$JAR" --output build/dex $(find build/classes -name '*.class')
(cd build/dex && zip -q ../base.apk classes.dex)
"$BT/zipalign" -f 4 build/base.apk build/alinhado.apk
[ -f chave/escudo.jks ] || { head -c 18 /dev/urandom | base64 | tr -d '/+=' > chave/senha.txt; chmod 600 chave/senha.txt
  keytool -genkeypair -keystore chave/escudo.jks -storepass:file chave/senha.txt -keypass:file chave/senha.txt -alias escudo -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Escudo do Mestre"; chmod 600 chave/escudo.jks; }
"$BT/apksigner" sign --ks chave/escudo.jks --ks-pass file:chave/senha.txt --out "Escudo do Mestre.apk" build/alinhado.apk
rm -f "Escudo do Mestre.apk.idsig"
"$BT/apksigner" verify "Escudo do Mestre.apk" && echo "pronto: Escudo do Mestre.apk"
