# パン屋のタスク管理ゲーム

締め切りに追われる人向けのタスク管理ゲームです。タスクに取り組む時間を、パンをこねる・発酵させる・焼く工程として表示します。タイマー画面には現在時刻、経過時間、工程の残り時間を表示します。

## 開発環境

- JavaScript、PixiJS、Vite
- Node.js LTS、Yarn

画面上の文字・ボタン・画像はPixiJSで描画します。テキスト入力には、キーボード入力とアクセシビリティのために非表示のHTML inputを使います。

## 起動と確認

```sh
yarn install
yarn dev
```

開発サーバーが表示するURLをブラウザーで開きます。テストと本番ビルドは次のコマンドで確認できます。

```sh
yarn test
yarn build
yarn preview
```

画像素材は`image/`で管理し、`src/assets/assetManifest.js`から読み込みます。

## Git Flow

- `main`と`develop`へ直接コミットせず、ブランチ操作は`git flow`コマンドで行います。
- 機能は`git flow feature start <name>`で開始し、`git flow feature finish <name> --no-ff`で`develop`に統合します。
- リリースは`git flow release start <version>`と`git flow release finish <version>`で行い、タグは`1.0.0`形式にします。
- push時はブランチとタグを送ります。例: `git push origin main develop --tags`
