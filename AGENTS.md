# パン屋のタスク管理ゲーム
## 技術要件
- 言語はJavaScriptを使う
- 表示はすべてPixiJSで描く。他の表示ライブラリは使わない
- 現在時刻は毎回Dateから取得する
- Viteの開発サーバーで動くこと
## Gitの進め方
- ブランチの操作はgit flowコマンドで行う
- mainとdevelopに直接コミットしない
- 機能はfeature start/finishで作る。finishには--no-ffを付ける
- リリースはrelease start/finishで行う。タグは1.0.0の形にする
- pushするときは、タグも送る

## 開発ルール
- 単一責任の原則を守ってください
- viteを使用してください
- .gitignoreファイルを作成しnode_modulesとdistを指定してコミットしないでください
- パッケージ管理はyarnを使ってnpmは使わないでください
