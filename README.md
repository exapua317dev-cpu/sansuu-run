# さんすうラン

[ブラウザで遊ぶ](https://exapua317dev-cpu.github.io/sansuu-run/)

輪っかを集めながら、3つのゲートで足し算に挑戦する1ステージのゲームです。
式と3つの答えが近づいたら、ゲートの数字をタップするか、左右にスワイプして「くぐる！」を押します。ゲートを通過すると正解が表示されます。
出題中は時間制限がなく、間違えても正しい答えを見て先に進めます。

## リポジトリの構成

```text
sansuu-run/
├── README.md
├── .gitignore
├── dist/                   ゲーム本体と公開に必要なファイル
│   ├── index.html          画面の構造、問題カード、操作ボタン
│   ├── style.css           配色、レイアウト、スマホ向けの表示調整
│   ├── game.mjs            ゲーム進行、入力処理、描画
│   ├── engine.mjs          問題生成、正誤判定、輪っかの増減、難易度調整
│   └── vendor/
│       ├── three.module.min.js   Three.js の描画モジュール
│       ├── three.core.min.js     Three.js のコア機能
│       └── LICENSE               Three.js の MIT ライセンス
└── tests/
    └── engine.test.mjs     出題範囲、選択肢、採点、難易度の自動テスト
```

## 開発と公開

開発は `main` ブランチで行い、`dist/` 内のファイルを直接編集します。
ビルドは不要です。GitHub Pages は `gh-pages` ブランチのルートを配信します。
ゲームの変更を公開するには、`main` の `dist/` の中身を `gh-pages` のルートに反映します。
`main` へのプッシュだけでは公開版は更新されません。

### ローカルで遊ぶ

リポジトリのルートで次のコマンドを実行し、[ローカル版](http://localhost:3000/)を開きます。

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

### テスト

Node.js でゲームロジックのテストと構文チェックを実行します。

```sh
node tests/engine.test.mjs && node --check dist/game.mjs
```

## ゲームの仕様

- 答えの上限は5から始まり、3連続正解で1上がり、誤答で1下がります。上限は5〜10の範囲で、そのタブ内だけで管理します。
- WebGL 対応ブラウザでは Three.js 0.182 を使い、非対応の場合は Canvas で疑似3Dを描画します。どちらもゲームの進行は同じです。
- 描画素材はコードで作成したオリジナルです。ゲームに外部API、分析、広告、課金はなく、プレイデータを外部に送信しません。
