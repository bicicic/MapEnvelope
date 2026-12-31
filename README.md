# 地図の封筒

差出人と宛先の位置を載せた日本語の封筒を、ブラウザでA4片面PDFにします。車の経路は描画しません。

## 起動

プロジェクト直下で `python3 -m http.server 8000 --directory docs --bind 127.0.0.1` を実行し、http://localhost:8000/ を開きます。WebGL対応ブラウザとインターネット接続が必要です。ビルドは不要です。

GitHub Pages では Settings → Pages で main ブランチの /docs を公開元にします。[Geolonia の開発用キー](https://docs.geolonia.com/explanation/free-referers/)で試せる環境以外では、公開先を制限したブラウザ用キーを「地図の設定」で指定してください。キーはブラウザ内で参照可能です。秘密鍵は入力しないでください。

## 使い方

1. 宛先と差出人の郵便番号・氏名・住所を入力します。敬称を含めてください。
2. 「住所からピンを置く」を押します。緑が宛先、橙が差出人です。検索結果が不正確なときはピンを動かすか、指定ボタンを押して地図をクリックします。
3. 表面・裏面・印刷面を確認し、PDFを保存します。読み込みに失敗したときは接続を確認し再試行します。
4. A4縦、片面、100%で印刷します。破線に沿って山折りして開き、青い部分を貼り、中身を入れて赤い部分で封をします。郵便規格への適合は保証していません。

入力情報をアプリの永続ストレージには保存しません。住所の位置検索には [Community Geocoder](https://github.com/geolonia/community-geocoder)、地図表示には [Geolonia Maps](https://docs.geolonia.com/explanation/usage-rules/) の外部通信を使用します。保存したPDFには個人情報が含まれます。Gitに追加しないでください。

PDFにはブラウザの日本語フォントで描いた画像を使用します。pdf-lib のライセンスは docs/vendor/LICENSE.md にあります。検証方法は [設計メモ](design/verification.md) に記載しています。
